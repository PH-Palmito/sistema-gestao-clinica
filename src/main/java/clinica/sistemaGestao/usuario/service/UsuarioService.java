package clinica.sistemaGestao.usuario.service;

import java.util.HashSet;
import java.util.Set;

import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.*;

import clinica.sistemaGestao.usuario.dtos.*;
import clinica.sistemaGestao.usuario.factory.UsuarioFactory;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.perfil.repository.PerfilRepository;

import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.setor.repository.SetorRepository;

import clinica.sistemaGestao.exception.RecursoNaoEncontradoException;

import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;

import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioService {

	private static final String ENTIDADE = "USUARIO";

	private final UsuarioRepository repository;
	private final PerfilRepository perfilRepository;
	private final ClinicaRepository clinicaRepository;
	private final SetorRepository setorRepository;

	private final UsuarioFactory usuarioFactory;
	private final PasswordEncoder passwordEncoder;
	private final LogAdministrativoService logService;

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

		boolean isColaborador = dto.perfis().contains(PerfilNome.COLABORADOR);

		if (isColaborador && dto.colaborador() == null) {
			throw new IllegalArgumentException("DADOS DO COLABORADOR SÃO OBRIGATÓRIOS");
		}

		if (!isColaborador && dto.colaborador() != null) {
			throw new IllegalArgumentException("USUÁRIO NÃO POSSUI PERFIL COLABORADOR");
		}

		Set<Perfil> perfis = new HashSet<>();

		for (PerfilNome nome : dto.perfis()) {

			Perfil perfil = perfilRepository.findByNomePerfil(nome)
					.orElseThrow(() -> new RecursoNaoEncontradoException("PERFIL NÃO ENCONTRADO: " + nome));

			perfis.add(perfil);
		}

		Clinica clinica = clinicaRepository.findById(dto.idClinica())
				.orElseThrow(() -> new RecursoNaoEncontradoException("CLÍNICA NÃO ENCONTRADA"));

		if (!Boolean.TRUE.equals(clinica.getStatusClinica())) {
			throw new IllegalArgumentException("CLÍNICA ESTÁ INATIVA");
		}

		Setor setor = null;

		if (dto.idSetor() != null) {

			setor = setorRepository.findById(dto.idSetor())
					.orElseThrow(() -> new RecursoNaoEncontradoException("SETOR NÃO ENCONTRADO"));

			if (!setor.getClinica().getIdClinica().equals(clinica.getIdClinica())) {

				throw new IllegalArgumentException("SETOR NÃO PERTENCE À CLÍNICA");
			}

			if (!Boolean.TRUE.equals(setor.getStatusSetor())) {
				throw new IllegalArgumentException("SETOR ESTÁ INATIVO");
			}
		}

		Usuario usuario = usuarioFactory.criar(dto, perfis, setor, clinica, passwordEncoder.encode(dto.senha()));

		usuario = repository.save(usuario);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, usuario.getIdUsuario(),
				"Usuário cadastrado: " + usuario.getNomeUsuario());

		return new UsuarioResponse(usuario.getIdUsuario(), usuario.getNomeUsuario(), usuario.getCpfUsuario(),
				usuario.getEmailUsuario(), usuario.getStatusUsuario(), clinica.getIdClinica(),
				setor != null ? setor.getIdSetor() : null, Set.copyOf(dto.perfis()));
	}

	public Usuario buscarId(Long id) {
		return repository.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("USUÁRIO NÃO ENCONTRADO"));

	}
}