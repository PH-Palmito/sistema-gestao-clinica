package clinica.sistemaGestao.enfermagem.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import clinica.sistemaGestao.atendimento.repository.AtendimentoRepository;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.domain.entity.Atendimento;
import clinica.sistemaGestao.domain.entity.Colaborador;
import clinica.sistemaGestao.domain.entity.OrientacaoEnfermagem;
import clinica.sistemaGestao.domain.entity.Paciente;
import clinica.sistemaGestao.domain.entity.Prontuario;
import clinica.sistemaGestao.domain.entity.TipoOrientacaoEnfermagem;
import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemAtualizacaoRequest;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemRequest;
import clinica.sistemaGestao.enfermagem.dto.OrientacaoEnfermagemResponse;
import clinica.sistemaGestao.enfermagem.repository.OrientacaoEnfermagemRepository;
import clinica.sistemaGestao.paciente.service.PacienteService;
import clinica.sistemaGestao.prontuario.repository.ProntuarioRepository;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrientacaoEnfermagemService {

	static final String ENTIDADE = "ORIENTACAO_ENFERMAGEM";

	// conselho dos profissionais de enfermagem (enfermeiros e técnicos)
	static final String CONSELHO_ENFERMAGEM = "COREN";

	private final OrientacaoEnfermagemRepository orientacoes;
	private final PacienteService pacientes;
	private final ProntuarioRepository prontuarios;
	private final AtendimentoRepository atendimentos;
	private final UsuarioAutenticadoService usuarioAutenticado;
	private final LogAdministrativoService logService;

	// REGISTRAR ORIENTAÇÃO
	@ExigirPerfil(PerfilNome.COLABORADOR)
	@Transactional
	public OrientacaoEnfermagemResponse registrar(OrientacaoEnfermagemRequest dto) {

		Colaborador enfermeiro = profissionalDeEnfermagemLogado();
		Paciente paciente = pacientes.obter(dto.idPaciente());

		Prontuario prontuario = prontuarios.findByPaciente_IdPaciente(paciente.getIdPaciente())
				.orElseThrow(() -> new RecursoNaoEncontradoException("PRONTUÁRIO NÃO ENCONTRADO"));

		if (!Boolean.TRUE.equals(prontuario.getStatusProntuario())) {
			throw new IllegalArgumentException("PRONTUÁRIO INATIVO");
		}

		Atendimento atendimento = null;

		if (dto.idAtendimento() != null) {
			atendimento = atendimentos.findById(dto.idAtendimento())
					.orElseThrow(() -> new RecursoNaoEncontradoException("ATENDIMENTO NÃO ENCONTRADO"));

			if (!atendimento.getPaciente().getIdPaciente().equals(paciente.getIdPaciente())) {
				throw new IllegalArgumentException("ATENDIMENTO NÃO PERTENCE AO PACIENTE");
			}
		}

		OrientacaoEnfermagem orientacao = new OrientacaoEnfermagem();
		orientacao.setPaciente(paciente);
		orientacao.setProntuario(prontuario);
		orientacao.setAtendimento(atendimento);
		orientacao.setColaborador(enfermeiro);
		orientacao.setTipoOrientacao(dto.tipoOrientacao());
		orientacao.setDescricaoOrientacao(dto.descricaoOrientacao().trim());
		orientacao.setDataHoraOrientacao(LocalDateTime.now());
		orientacao.setStatusOrientacao(true);

		orientacao = orientacoes.save(orientacao);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, orientacao.getIdOrientacaoEnfermagem(),
				"Orientação de enfermagem (" + dto.tipoOrientacao() + ") registrada para " + paciente.getNomePaciente());

		return OrientacaoEnfermagemResponse.from(orientacao);
	}

	// LISTAR ORIENTAÇÕES (filtros opcionais), mais recentes primeiro
	@ExigirPerfil({ PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR })
	@Transactional(readOnly = true)
	public List<OrientacaoEnfermagemResponse> listar(Long idPaciente, Long idAtendimento,
			TipoOrientacaoEnfermagem tipo, Boolean ativo) {

		Specification<OrientacaoEnfermagem> filtro = (root, query, cb) -> {
			List<Predicate> condicoes = new ArrayList<>();

			if (idPaciente != null) {
				condicoes.add(cb.equal(root.get("paciente").get("idPaciente"), idPaciente));
			}
			if (idAtendimento != null) {
				condicoes.add(cb.equal(root.get("atendimento").get("idAtendimento"), idAtendimento));
			}
			if (tipo != null) {
				condicoes.add(cb.equal(root.get("tipoOrientacao"), tipo));
			}
			if (ativo != null) {
				condicoes.add(cb.equal(root.get("statusOrientacao"), ativo));
			}

			return cb.and(condicoes.toArray(new Predicate[0]));
		};

		return orientacoes.findAll(filtro, Sort.by(Sort.Direction.DESC, "dataHoraOrientacao", "idOrientacaoEnfermagem"))
				.stream().map(OrientacaoEnfermagemResponse::from).toList();
	}

	// BUSCAR POR ID
	@ExigirPerfil({ PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR })
	@Transactional(readOnly = true)
	public OrientacaoEnfermagemResponse buscarPorId(Long id) {

		return OrientacaoEnfermagemResponse.from(obter(id));
	}

	// ATUALIZAR (somente quem registrou e enquanto estiver ativa)
	@ExigirPerfil(PerfilNome.COLABORADOR)
	@Transactional
	public OrientacaoEnfermagemResponse atualizar(Long id, OrientacaoEnfermagemAtualizacaoRequest dto) {

		OrientacaoEnfermagem orientacao = obter(id);
		Usuario logado = usuarioAutenticado.obterUsuario();

		if (!orientacao.getColaborador().getIdUsuario().equals(logado.getIdUsuario())) {
			throw new AccessDeniedException("APENAS QUEM REGISTROU A ORIENTAÇÃO PODE ALTERÁ-LA");
		}

		if (!Boolean.TRUE.equals(orientacao.getStatusOrientacao())) {
			throw new IllegalArgumentException("ORIENTAÇÃO INATIVA NÃO PODE SER ALTERADA");
		}

		orientacao.setTipoOrientacao(dto.tipoOrientacao());
		orientacao.setDescricaoOrientacao(dto.descricaoOrientacao().trim());
		orientacao.setDataAtualizacaoOrientacao(LocalDateTime.now());

		orientacao = orientacoes.save(orientacao);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id,
				"Orientação de enfermagem alterada para " + orientacao.getPaciente().getNomePaciente());

		return OrientacaoEnfermagemResponse.from(orientacao);
	}

	// INATIVAR (quem registrou ou administrador); o registro continua no prontuário como inativo
	@ExigirPerfil({ PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR })
	@Transactional
	public OrientacaoEnfermagemResponse inativar(Long id) {

		OrientacaoEnfermagem orientacao = obter(id);
		Usuario logado = usuarioAutenticado.obterUsuario();

		boolean autor = orientacao.getColaborador().getIdUsuario().equals(logado.getIdUsuario());
		boolean administrador = logado.getPerfis().stream()
				.anyMatch(p -> PerfilNome.ADMINISTRADOR.name().equals(p.getNomePerfil()));

		if (!autor && !administrador) {
			throw new AccessDeniedException("APENAS QUEM REGISTROU A ORIENTAÇÃO OU UM ADMINISTRADOR PODE INATIVÁ-LA");
		}

		if (!Boolean.TRUE.equals(orientacao.getStatusOrientacao())) {
			throw new IllegalArgumentException("ORIENTAÇÃO JÁ ESTÁ INATIVA");
		}

		orientacao.setStatusOrientacao(false);
		orientacao.setDataAtualizacaoOrientacao(LocalDateTime.now());

		orientacao = orientacoes.save(orientacao);

		logService.registrar(AcaoAdministrativa.INATIVACAO, ENTIDADE, id,
				"Orientação de enfermagem inativada para " + orientacao.getPaciente().getNomePaciente());

		return OrientacaoEnfermagemResponse.from(orientacao);
	}

	private Colaborador profissionalDeEnfermagemLogado() {

		Usuario logado = usuarioAutenticado.obterUsuario();

		if (!(logado instanceof Colaborador colaborador)
				|| !CONSELHO_ENFERMAGEM.equalsIgnoreCase(colaborador.getTipoConselho())) {
			throw new AccessDeniedException("APENAS PROFISSIONAIS DE ENFERMAGEM (COREN) PODEM REGISTRAR ORIENTAÇÕES");
		}

		if (!Boolean.TRUE.equals(colaborador.getStatusUsuario())) {
			throw new AccessDeniedException("COLABORADOR INATIVO");
		}

		return colaborador;
	}

	private OrientacaoEnfermagem obter(Long id) {

		return orientacoes.findById(id)
				.orElseThrow(() -> new RecursoNaoEncontradoException("ORIENTAÇÃO DE ENFERMAGEM NÃO ENCONTRADA"));
	}
}
