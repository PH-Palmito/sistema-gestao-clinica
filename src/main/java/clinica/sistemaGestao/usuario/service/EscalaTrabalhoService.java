package clinica.sistemaGestao.usuario.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.domain.entity.Colaborador;
import clinica.sistemaGestao.domain.entity.DiaSemana;
import clinica.sistemaGestao.domain.entity.EscalaTrabalho;
import clinica.sistemaGestao.domain.entity.TurnoEscala;
import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.usuario.dto.CargaHorariaRequest;
import clinica.sistemaGestao.usuario.dto.EscalaColaboradorResponse;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoRequest;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoResponse;
import clinica.sistemaGestao.usuario.repository.EscalaTrabalhoRepository;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;

// Escala semanal (dia da semana + horário) e carga horária dos colaboradores (tabela colaborador).
@Service
@RequiredArgsConstructor
public class EscalaTrabalhoService {

	static final String ENTIDADE = "ESCALA_TRABALHO";

	private static final Comparator<EscalaTrabalho> ORDEM_DA_SEMANA = Comparator
			.comparing(EscalaTrabalho::getDiaSemanaEscala).thenComparing(EscalaTrabalho::getHorarioInicioEscala);

	private final EscalaTrabalhoRepository escalaRepository;
	private final UsuarioRepository usuarioRepository;
	private final UsuarioAutenticadoService usuarioAutenticadoService;
	private final LogAdministrativoService logService;

	// CONSULTAR A ESCALA DE UM COLABORADOR
	@ExigirPerfil({ PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE })
	@Transactional(readOnly = true)
	public EscalaColaboradorResponse obterEscala(Long idColaborador) {

		return montarResposta(buscarColaborador(idColaborador));
	}

	// ESCALA DO COLABORADOR LOGADO
	@ExigirPerfil(PerfilNome.COLABORADOR)
	@Transactional(readOnly = true)
	public EscalaColaboradorResponse minhaEscala() {

		Usuario logado = usuarioAutenticadoService.obterUsuario();

		if (!(logado instanceof Colaborador colaborador)) {
			throw new IllegalArgumentException("USUÁRIO LOGADO NÃO É COLABORADOR");
		}

		return montarResposta(colaborador);
	}

	// DEFINIR CARGA HORÁRIA SEMANAL
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public EscalaColaboradorResponse definirCargaHoraria(Long idColaborador, CargaHorariaRequest dto) {

		Colaborador colaborador = buscarColaborador(idColaborador);

		validarCargaHoraria(colaborador, dto.cargaHorariaSemanal());

		colaborador.setCargaHorariaSemanal(dto.cargaHorariaSemanal());
		usuarioRepository.save(colaborador);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, idColaborador, "Carga horária de "
				+ colaborador.getNomeUsuario() + " definida em " + dto.cargaHorariaSemanal() + "h semanais");

		return montarResposta(colaborador);
	}

	// ADICIONAR HORÁRIO NA ESCALA
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public EscalaTrabalhoResponse adicionarHorario(Long idColaborador, EscalaTrabalhoRequest dto) {

		Colaborador colaborador = buscarColaborador(idColaborador);

		if (!Boolean.TRUE.equals(colaborador.getStatusUsuario())) {
			throw new IllegalArgumentException("COLABORADOR INATIVO");
		}

		EscalaTrabalho escala = new EscalaTrabalho();
		escala.setColaborador(colaborador);
		preencher(escala, dto);
		validar(escala, colaborador);

		escala = escalaRepository.save(escala);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, escala.getIdEscalaTrabalho(),
				"Horário adicionado à escala de " + colaborador.getNomeUsuario() + ": " + descrever(escala));

		return EscalaTrabalhoResponse.from(escala);
	}

	// ALTERAR HORÁRIO DA ESCALA
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public EscalaTrabalhoResponse atualizarHorario(Long idColaborador, Long idEscala, EscalaTrabalhoRequest dto) {

		Colaborador colaborador = buscarColaborador(idColaborador);
		EscalaTrabalho escala = buscarHorario(idColaborador, idEscala);

		preencher(escala, dto);
		validar(escala, colaborador);

		escala = escalaRepository.save(escala);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, idEscala,
				"Horário da escala de " + colaborador.getNomeUsuario() + " alterado: " + descrever(escala));

		return EscalaTrabalhoResponse.from(escala);
	}

	// REMOVER HORÁRIO DA ESCALA (não afeta agendamentos já marcados)
	@ExigirPerfil(PerfilNome.ADMINISTRADOR)
	@Transactional
	public void removerHorario(Long idColaborador, Long idEscala) {

		Colaborador colaborador = buscarColaborador(idColaborador);
		EscalaTrabalho escala = buscarHorario(idColaborador, idEscala);

		escalaRepository.delete(escala);

		logService.registrar(AcaoAdministrativa.INATIVACAO, ENTIDADE, idEscala,
				"Horário removido da escala de " + colaborador.getNomeUsuario() + ": " + descrever(escala));
	}

	// ---- usados por outros módulos (agenda e cadastro de usuário) ----

	public boolean possuiEscala(Long idColaborador) {
		return escalaRepository.existsByColaborador_IdUsuario(idColaborador);
	}

	public List<EscalaTrabalho> horariosDoDia(Long idColaborador, LocalDate dia) {
		return escalaRepository.findByColaborador_IdUsuarioAndDiaSemanaEscala(idColaborador, DiaSemana.de(dia))
				.stream().sorted(ORDEM_DA_SEMANA).toList();
	}

	// colaborador sem nenhuma escala cadastrada continua aceitando qualquer horário (compatível com a agenda atual)
	public boolean atendeNoHorario(Long idColaborador, LocalDate dia, LocalTime horario) {
		return !possuiEscala(idColaborador)
				|| horariosDoDia(idColaborador, dia).stream().anyMatch(escala -> escala.cobre(horario));
	}

	public void validarCargaHoraria(Colaborador colaborador, Integer cargaHorariaSemanal) {

		if (cargaHorariaSemanal == null || colaborador.getIdUsuario() == null) {
			return;
		}

		long escalados = minutosEscalados(escalaRepository.findByColaborador_IdUsuario(colaborador.getIdUsuario()));

		if (escalados > cargaHorariaSemanal * 60L) {
			throw new IllegalArgumentException("CARGA HORÁRIA MENOR QUE AS " + formatarHoras(escalados)
					+ "H JÁ ESCALADAS NA SEMANA. AJUSTE A ESCALA ANTES");
		}
	}

	// ---- regras internas ----

	private void preencher(EscalaTrabalho escala, EscalaTrabalhoRequest dto) {
		escala.setDiaSemanaEscala(dto.diaSemana());
		escala.setHorarioInicioEscala(dto.horarioInicio().withSecond(0).withNano(0));
		escala.setHorarioFimEscala(dto.horarioFim().withSecond(0).withNano(0));
		escala.setTurnoEscala(TurnoEscala.de(escala.getHorarioInicioEscala()));
	}

	private void validar(EscalaTrabalho escala, Colaborador colaborador) {

		if (escala.duracaoMinutos() <= 0) {
			throw new IllegalArgumentException("HORÁRIO FINAL DEVE SER DEPOIS DO INICIAL (USE 00:00 PARA MEIA-NOITE)");
		}

		List<EscalaTrabalho> outros = escalaRepository.findByColaborador_IdUsuario(colaborador.getIdUsuario())
				.stream().filter(e -> !e.getIdEscalaTrabalho().equals(escala.getIdEscalaTrabalho())).toList();

		boolean sobrepoe = outros.stream()
				.filter(e -> e.getDiaSemanaEscala() == escala.getDiaSemanaEscala())
				.anyMatch(e -> inicioEmMinutos(escala) < e.minutosAteFim()
						&& inicioEmMinutos(e) < escala.minutosAteFim());

		if (sobrepoe) {
			throw new IllegalArgumentException("HORÁRIO SE SOBREPÕE A OUTRO HORÁRIO DA ESCALA NESSE DIA");
		}

		Integer carga = colaborador.getCargaHorariaSemanal();
		long total = minutosEscalados(outros) + escala.duracaoMinutos();

		if (carga != null && total > carga * 60L) {
			throw new IllegalArgumentException("ESCALA ULTRAPASSA A CARGA HORÁRIA SEMANAL DE " + carga + "H ("
					+ formatarHoras(total) + "H ESCALADAS)");
		}
	}

	private EscalaColaboradorResponse montarResposta(Colaborador colaborador) {

		List<EscalaTrabalho> horarios = escalaRepository.findByColaborador_IdUsuario(colaborador.getIdUsuario())
				.stream().sorted(ORDEM_DA_SEMANA).toList();
		long minutos = minutosEscalados(horarios);

		return new EscalaColaboradorResponse(colaborador.getIdUsuario(), colaborador.getNomeUsuario(),
				colaborador.getTipoConselho(), colaborador.getEspecialidade(), colaborador.getCargaHorariaSemanal(),
				minutos, minutos / 60.0, horarios.stream().map(EscalaTrabalhoResponse::from).toList());
	}

	private Colaborador buscarColaborador(Long id) {

		Usuario usuario = usuarioRepository.findById(id)
				.orElseThrow(() -> new RecursoNaoEncontradoException("COLABORADOR NÃO ENCONTRADO"));

		if (!(usuario instanceof Colaborador colaborador)) {
			throw new IllegalArgumentException("USUÁRIO NÃO É COLABORADOR");
		}

		return colaborador;
	}

	private EscalaTrabalho buscarHorario(Long idColaborador, Long idEscala) {

		return escalaRepository.findById(idEscala)
				.filter(e -> e.getColaborador().getIdUsuario().equals(idColaborador))
				.orElseThrow(() -> new RecursoNaoEncontradoException("HORÁRIO DA ESCALA NÃO ENCONTRADO"));
	}

	private static long minutosEscalados(List<EscalaTrabalho> horarios) {
		return horarios.stream().mapToLong(EscalaTrabalho::duracaoMinutos).sum();
	}

	private static long inicioEmMinutos(EscalaTrabalho escala) {
		return escala.getHorarioInicioEscala().toSecondOfDay() / 60;
	}

	private static String formatarHoras(long minutos) {
		return minutos % 60 == 0 ? String.valueOf(minutos / 60) : String.format("%.1f", minutos / 60.0);
	}

	private static String descrever(EscalaTrabalho escala) {
		return escala.getDiaSemanaEscala() + " " + escala.getHorarioInicioEscala() + "-" + escala.getHorarioFimEscala();
	}
}
