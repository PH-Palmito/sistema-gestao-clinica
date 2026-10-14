package clinica.sistemaGestao.logadministrativo.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import jakarta.persistence.criteria.Predicate;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.logadministrativo.dtos.LogAdministrativoResponse;
import clinica.sistemaGestao.logadministrativo.dtos.LogFiltro;
import clinica.sistemaGestao.logadministrativo.dtos.RelatorioLogsResumo;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.entitys.LogAdministrativo;
import clinica.sistemaGestao.logadministrativo.repository.LogAdministrativoRepository;

@Service
@RequiredArgsConstructor
public class LogAdministrativoService {

	private static final int PERIODO_PADRAO_DIAS = 30;

	private final LogAdministrativoRepository logRepository;
	private final UsuarioAutenticadoService usuarioAutenticadoService;

	// chamado pelos outros services, dentro da mesma transação da ação registrada
	@Transactional
	public LogAdministrativo registrar(AcaoAdministrativa acao, String entidade, Long idEntidade, String descricao) {
		String cpf = obterCpfAutenticado();
		LogAdministrativo log = new LogAdministrativo();
		log.setDataHoraLog(LocalDateTime.now());
		log.setAcaoLog(acao);
		log.setEntidadeLog(entidade);
		log.setIdEntidadeLog(idEntidade);
		log.setDescricaoLog(descricao + " | REALIZADA PELO CPF: " + cpf);
		log.setUsuarioExecutante(usuarioAutenticadoService.obterUsuario());

		return logRepository.save(log);
	}

	@ExigirPerfil({ PerfilNome.ADMINISTRADOR })
	public Page<LogAdministrativoResponse> buscar(LogFiltro filtro, Pageable pageable) {

		validarPeriodo(filtro.inicio(), filtro.fim());

		return logRepository.findAll(especificacao(filtro), pageable).map(LogAdministrativoResponse::from);
	}

	@ExigirPerfil({ PerfilNome.ADMINISTRADOR })
	public RelatorioLogsResumo resumir(LocalDate inicio, LocalDate fim) {

		LocalDate fimPeriodo = fim != null ? fim : LocalDate.now();
		LocalDate inicioPeriodo = inicio != null ? inicio : fimPeriodo.minusDays(PERIODO_PADRAO_DIAS);
		validarPeriodo(inicioPeriodo, fimPeriodo);

		LocalDateTime de = inicioPeriodo.atStartOfDay();
		LocalDateTime ate = fimPeriodo.plusDays(1).atStartOfDay();

		Map<String, Long> porAcao = agrupar(logRepository.contarPorAcao(de, ate));
		long total = porAcao.values().stream().mapToLong(Long::longValue).sum();

		return new RelatorioLogsResumo(inicioPeriodo, fimPeriodo, total, porAcao,
				agrupar(logRepository.contarPorEntidade(de, ate)), agrupar(logRepository.contarPorUsuario(de, ate)));
	}

	private Specification<LogAdministrativo> especificacao(LogFiltro filtro) {

		return (root, query, cb) -> {
			List<Predicate> condicoes = new ArrayList<>();

			if (filtro.inicio() != null) {
				condicoes.add(cb.greaterThanOrEqualTo(root.get("dataHoraLog"), filtro.inicio().atStartOfDay()));
			}
			if (filtro.fim() != null) {
				condicoes.add(cb.lessThan(root.get("dataHoraLog"), filtro.fim().plusDays(1).atStartOfDay()));
			}
			if (filtro.acao() != null) {
				condicoes.add(cb.equal(root.get("acaoLog"), filtro.acao()));
			}
			if (filtro.entidade() != null && !filtro.entidade().isBlank()) {
				condicoes.add(cb.equal(cb.upper(root.get("entidadeLog")), filtro.entidade().trim().toUpperCase()));
			}
			if (filtro.idEntidade() != null) {
				condicoes.add(cb.equal(root.get("idEntidadeLog"), filtro.idEntidade()));
			}
			if (filtro.cpfUsuario() != null && !filtro.cpfUsuario().isBlank()) {
				condicoes.add(cb.equal(root.get("usuarioExecutante").get("cpfUsuario"), filtro.cpfUsuario().trim()));
			}

			return cb.and(condicoes.toArray(new Predicate[0]));
		};
	}

	private void validarPeriodo(LocalDate inicio, LocalDate fim) {
		if (inicio != null && fim != null && inicio.isAfter(fim)) {
			throw new IllegalArgumentException("DATA INICIAL MAIOR QUE A DATA FINAL");
		}
	}

	// cada linha da consulta agrupada vem como [chave, total]
	private Map<String, Long> agrupar(List<Object[]> linhas) {
		Map<String, Long> resultado = new LinkedHashMap<>();
		linhas.forEach(linha -> resultado.put(String.valueOf(linha[0]), (Long) linha[1]));
		return resultado;
	}

	private String obterCpfAutenticado() {

		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !authentication.isAuthenticated()
				|| authentication instanceof AnonymousAuthenticationToken) {

			throw new AccessDeniedException("USUÁRIO NÃO AUTENTICADO");
		}

		return authentication.getName();
	}
}
