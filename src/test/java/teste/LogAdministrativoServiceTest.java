package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.logadministrativo.dtos.LogFiltro;
import clinica.sistemaGestao.logadministrativo.dtos.RelatorioLogsResumo;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.entitys.LogAdministrativo;
import clinica.sistemaGestao.logadministrativo.repository.LogAdministrativoRepository;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

@ExtendWith(MockitoExtension.class)
public class LogAdministrativoServiceTest {

	@Mock
	private LogAdministrativoRepository logRepository;

	@Mock
	private UsuarioAutenticadoService usuarioAutenticadoService;

	@InjectMocks
	private LogAdministrativoService logService;

	@Test
	void deveRegistrarLogComUsuarioAutenticado() {

		Usuario admin = new Usuario();
		admin.setCpfUsuario("526526");

		// registrar() lê o CPF do operador direto do contexto de segurança
		SecurityContextHolder.getContext().setAuthentication(UsernamePasswordAuthenticationToken
				.authenticated("526526", null, List.of(new SimpleGrantedAuthority("ROLE_ADMINISTRADOR"))));

		try {
			when(usuarioAutenticadoService.obterUsuario()).thenReturn(admin);
			when(logRepository.save(any(LogAdministrativo.class))).thenAnswer(invocation -> invocation.getArgument(0));

			LogAdministrativo log = logService.registrar(AcaoAdministrativa.CRIACAO, "SETOR", 1L, "Setor criado");

			assertSame(admin, log.getUsuarioExecutante());
			assertEquals(AcaoAdministrativa.CRIACAO, log.getAcaoLog());
			assertEquals("SETOR", log.getEntidadeLog());
			assertEquals("Setor criado | REALIZADA PELO CPF: 526526", log.getDescricaoLog());
			assertNotNull(log.getDataHoraLog());
		} finally {
			SecurityContextHolder.clearContext();
		}
	}

	@Test
	void deveResumirLogsDoPeriodo() {

		LocalDate inicio = LocalDate.of(2026, 10, 1);
		LocalDate fim = LocalDate.of(2026, 10, 13);
		LocalDateTime de = inicio.atStartOfDay();
		LocalDateTime ate = fim.plusDays(1).atStartOfDay();

		when(logRepository.contarPorAcao(de, ate)).thenReturn(List.of(
				new Object[] { AcaoAdministrativa.CRIACAO, 3L }, new Object[] { AcaoAdministrativa.INATIVACAO, 1L }));
		when(logRepository.contarPorEntidade(de, ate)).thenReturn(List.<Object[]>of(new Object[] { "SETOR", 4L }));
		when(logRepository.contarPorUsuario(de, ate)).thenReturn(List.<Object[]>of(new Object[] { "526526", 4L }));

		RelatorioLogsResumo resumo = logService.resumir(inicio, fim);

		assertEquals(4L, resumo.totalAcoes());
		assertEquals(3L, resumo.porAcao().get("CRIACAO"));
		assertEquals(4L, resumo.porEntidade().get("SETOR"));
		assertEquals(4L, resumo.porUsuario().get("526526"));
	}

	@Test
	void naoDeveBuscarComPeriodoInvertido() {

		LogFiltro filtro = new LogFiltro(LocalDate.of(2026, 10, 13), LocalDate.of(2026, 10, 1), null, null, null,
				null);

		assertThrows(IllegalArgumentException.class, () -> logService.buscar(filtro, Pageable.unpaged()));
		verifyNoInteractions(logRepository);
	}
}
