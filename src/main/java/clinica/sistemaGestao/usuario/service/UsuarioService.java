package clinica.sistemaGestao.usuario.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.domain.entity.*;

import clinica.sistemaGestao.usuario.dto.*;
import clinica.sistemaGestao.usuario.factory.UsuarioFactory;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.perfil.repository.PerfilRepository;

import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.setor.repository.SetorRepository;

import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;

import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;

import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {

	static final String ENTIDADE = "USUARIO";

	private final UsuarioRepository repository;
	private final PerfilRepository perfilRepository;
	private final ClinicaRepository clinicaRepository;
	private final SetorRepository setorRepository;

	private final UsuarioFactory usuarioFactory;
	private final PasswordEncoder passwordEncoder;
	private final LogAdministrativoService logService;
	private final UsuarioAutenticadoService usuarioAutenticadoService;
	private final EscalaTrabalhoService escalaTrabalhoService;

	// BUSCAR PELO CPF
	public Usuario buscarViaCPF(String cpf) {

		return repository.findByCpfUsuario(cpf)
				.orElseThrow(() -> new UsernameNotFoundException("USUÁRIO NÃO ENCONTRADO"));
	}

	// CADASTRAR USUÁRIO
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public UsuarioResponse cadastrar(UsuarioRequest dto) {

		String cpf = dto.cpfUsuario().trim();

		if (repository.findByCpfUsuario(cpf).isPresent()) {
			throw new IllegalArgumentException("CPF JÁ CADASTRADO");
		}

		if (repository.existsByEmailUsuarioIgnoreCase(dto.emailUsuario().trim())) {
			throw new IllegalArgumentException("EMAIL JÁ CADASTRADO");
		}

		boolean isColaborador = dto.perfis().contains(PerfilNome.COLABORADOR);

		if (isColaborador && dto.colaborador() == null) {
			throw new IllegalArgumentException("DADOS DO COLABORADOR SÃO OBRIGATÓRIOS");
		}

		if (!isColaborador && dto.colaborador() != null) {
			throw new IllegalArgumentException("USUÁRIO NÃO POSSUI PERFIL COLABORADOR");
		}

		Set<Perfil> perfis = buscarPerfis(dto.perfis());
		Clinica clinica = buscarClinicaAtiva(dto.idClinica());
		Setor setor = buscarSetorDaClinica(dto.idSetor(), clinica);

		Usuario usuario = usuarioFactory.criar(dto, perfis, setor, clinica, passwordEncoder.encode(dto.senha()));

		usuario = repository.save(usuario);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, usuario.getIdUsuario(),
				"Usuário cadastrado: " + usuario.getNomeUsuario());

		return UsuarioResponse.from(usuario);
	}

	// LISTAR USUÁRIOS (COM FILTROS OPCIONAIS)
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@org.springframework.transaction.annotation.Transactional(readOnly = true)
	public List<UsuarioResponse> listar(UsuarioFiltro filtro) {

		return repository.findAll(especificacao(filtro), Sort.by("nomeUsuario")).stream()
				.map(UsuarioResponse::from).toList();
	}

	// BUSCAR USUÁRIO POR ID
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@org.springframework.transaction.annotation.Transactional(readOnly = true)
	public UsuarioResponse buscarPorId(Long id) {

		return UsuarioResponse.from(buscarId(id));
	}

	// ATUALIZAR USUÁRIO
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public UsuarioResponse atualizar(Long id, UsuarioAtualizacaoRequest dto) {

		Usuario usuario = buscarId(id);
		String email = dto.emailUsuario().trim();

		if (repository.existsByEmailUsuarioIgnoreCaseAndIdUsuarioNot(email, id)) {
			throw new IllegalArgumentException("EMAIL JÁ CADASTRADO");
		}

		// Colaborador é outra tabela (herança JOINED), então o tipo do usuário não muda depois de criado
		boolean eraColaborador = usuario instanceof Colaborador;
		boolean seraColaborador = dto.perfis().contains(PerfilNome.COLABORADOR);

		if (eraColaborador != seraColaborador) {
			throw new IllegalArgumentException("NÃO É POSSÍVEL ADICIONAR OU REMOVER O PERFIL COLABORADOR. CADASTRE UM NOVO USUÁRIO");
		}

		if (!seraColaborador && dto.colaborador() != null) {
			throw new IllegalArgumentException("USUÁRIO NÃO POSSUI PERFIL COLABORADOR");
		}

		if (ehUsuarioLogado(usuario) && !dto.perfis().contains(PerfilNome.ADMINISTRADOR)) {
			throw new IllegalArgumentException("VOCÊ NÃO PODE REMOVER SEU PRÓPRIO PERFIL DE ADMINISTRADOR");
		}

		Clinica clinica = buscarClinicaAtiva(dto.idClinica());

		usuario.setNomeUsuario(dto.nomeUsuario().trim());
		usuario.setEmailUsuario(email);
		usuario.setTelefoneUsuario(dto.telefoneUsuario());
		usuario.setFuncaoUsuario(dto.funcaoUsuario());
		usuario.setPerfis(buscarPerfis(dto.perfis()));
		usuario.setClinica(clinica);
		usuario.setSetor(buscarSetorDaClinica(dto.idSetor(), clinica));

		if (usuario instanceof Colaborador colaborador && dto.colaborador() != null) {
			colaborador.setNumeroConselho(dto.colaborador().numeroConselho());
			colaborador.setEspecialidade(dto.colaborador().especialidade());
			colaborador.setTipoConselho(dto.colaborador().tipoConselho());

			if (dto.colaborador().cargaHorariaSemanal() != null) {
				escalaTrabalhoService.validarCargaHoraria(colaborador, dto.colaborador().cargaHorariaSemanal());
				colaborador.setCargaHorariaSemanal(dto.colaborador().cargaHorariaSemanal());
			}
		}

		usuario = repository.save(usuario);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id,
				"Usuário atualizado: " + usuario.getNomeUsuario());

		return UsuarioResponse.from(usuario);
	}

	// INATIVAR USUÁRIO (EXCLUSÃO LÓGICA) - usuário inativo não consegue fazer login
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public UsuarioResponse inativar(Long id) {

		return alterarStatus(id, false);
	}

	// REATIVAR USUÁRIO
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public UsuarioResponse reativar(Long id) {

		return alterarStatus(id, true);
	}

	// REDEFINIR SENHA DE OUTRO USUÁRIO
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public void redefinirSenha(Long id, RedefinirSenhaRequest dto) {

		Usuario usuario = buscarId(id);

		usuario.setSenhaArmazenada(passwordEncoder.encode(dto.novaSenha()));
		repository.save(usuario);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id,
				"Senha redefinida pelo administrador: " + usuario.getNomeUsuario());
	}

	public Usuario buscarId(Long id) {
		return repository.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("USUÁRIO NÃO ENCONTRADO"));

	}

	// ALTERAR STATUS
	private UsuarioResponse alterarStatus(Long id, boolean ativo) {

		Usuario usuario = buscarId(id);

		if (Boolean.valueOf(ativo).equals(usuario.getStatusUsuario())) {
			throw new IllegalArgumentException(ativo ? "USUÁRIO JÁ ESTÁ ATIVO" : "USUÁRIO JÁ ESTÁ INATIVO");
		}

		if (!ativo && ehUsuarioLogado(usuario)) {
			throw new IllegalArgumentException("VOCÊ NÃO PODE INATIVAR O PRÓPRIO USUÁRIO");
		}

		usuario.setStatusUsuario(ativo);
		usuario = repository.save(usuario);

		logService.registrar(ativo ? AcaoAdministrativa.REATIVACAO : AcaoAdministrativa.INATIVACAO, ENTIDADE, id,
				(ativo ? "Usuário reativado: " : "Usuário inativado: ") + usuario.getNomeUsuario());

		return UsuarioResponse.from(usuario);
	}

	private boolean ehUsuarioLogado(Usuario usuario) {
		return usuario.getIdUsuario().equals(usuarioAutenticadoService.obterUsuario().getIdUsuario());
	}

	private Set<Perfil> buscarPerfis(Set<PerfilNome> nomes) {

		Set<Perfil> perfis = new HashSet<>();

		for (PerfilNome nome : nomes) {

			Perfil perfil = perfilRepository.findByNomePerfil(nome)
					.orElseThrow(() -> new RecursoNaoEncontradoException("PERFIL NÃO ENCONTRADO: " + nome));

			perfis.add(perfil);
		}

		return perfis;
	}

	private Clinica buscarClinicaAtiva(Long idClinica) {

		Clinica clinica = clinicaRepository.findById(idClinica)
				.orElseThrow(() -> new RecursoNaoEncontradoException("CLÍNICA NÃO ENCONTRADA"));

		if (!Boolean.TRUE.equals(clinica.getStatusClinica())) {
			throw new IllegalArgumentException("CLÍNICA ESTÁ INATIVA");
		}

		return clinica;
	}

	private Setor buscarSetorDaClinica(Long idSetor, Clinica clinica) {

		if (idSetor == null) {
			return null;
		}

		Setor setor = setorRepository.findById(idSetor)
				.orElseThrow(() -> new RecursoNaoEncontradoException("SETOR NÃO ENCONTRADO"));

		if (!setor.getClinica().getIdClinica().equals(clinica.getIdClinica())) {

			throw new IllegalArgumentException("SETOR NÃO PERTENCE À CLÍNICA");
		}

		if (!Boolean.TRUE.equals(setor.getStatusSetor())) {
			throw new IllegalArgumentException("SETOR ESTÁ INATIVO");
		}

		return setor;
	}

	private Specification<Usuario> especificacao(UsuarioFiltro filtro) {

		return (root, query, cb) -> {
			List<Predicate> condicoes = new ArrayList<>();

			if (filtro.ativo() != null) {
				condicoes.add(cb.equal(root.get("statusUsuario"), filtro.ativo()));
			}
			if (filtro.idClinica() != null) {
				condicoes.add(cb.equal(root.get("clinica").get("idClinica"), filtro.idClinica()));
			}
			if (filtro.idSetor() != null) {
				condicoes.add(cb.equal(root.get("setor").get("idSetor"), filtro.idSetor()));
			}
			if (filtro.perfil() != null) {
				Join<Usuario, Perfil> perfis = root.join("perfis");
				condicoes.add(cb.equal(perfis.get("nomePerfil"), filtro.perfil().name()));
				query.distinct(true);
			}
			if (filtro.busca() != null && !filtro.busca().isBlank()) {
				String termo = "%" + filtro.busca().trim().toLowerCase() + "%";
				condicoes.add(cb.or(cb.like(cb.lower(root.get("nomeUsuario")), termo),
						cb.like(root.get("cpfUsuario"), termo)));
			}

			return cb.and(condicoes.toArray(new Predicate[0]));
		};
	}
}
