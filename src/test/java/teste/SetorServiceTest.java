package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import clinica.sistemaGestao.entitys.Clinica;
import clinica.sistemaGestao.entitys.Setor;
import clinica.sistemaGestao.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;
import clinica.sistemaGestao.setor.dtos.SetorRequest;
import clinica.sistemaGestao.setor.dtos.SetorResponse;
import clinica.sistemaGestao.setor.repository.SetorRepository;
import clinica.sistemaGestao.setor.service.SetorService;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
public class SetorServiceTest {

	@Mock
	private SetorRepository setorRepository;

	@Mock
	private ClinicaRepository clinicaRepository;

	@Mock
	private UsuarioRepository usuarioRepository;

	@Mock
	private LogAdministrativoService logService;

	@InjectMocks
	private SetorService setorService;

	private Clinica clinica() {
		Clinica clinica = new Clinica();
		clinica.setIdClinica(1L);
		clinica.setRazaoSocial("CLINICA TESTE");
		return clinica;
	}

	private Setor setorExistente(boolean ativo) {
		Setor setor = new Setor();
		setor.setIdSetor(10L);
		setor.setNomeSetor("RECEPCAO");
		setor.setStatusSetor(ativo);
		setor.setClinica(clinica());
		return setor;
	}

	@Test
	void deveCriarSetorAtivoERegistrarLog() {

		when(setorRepository.existsByNomeSetorIgnoreCaseAndClinica_IdClinica("RECEPCAO", 1L)).thenReturn(false);
		when(clinicaRepository.findById(1L)).thenReturn(Optional.of(clinica()));
		when(setorRepository.save(any(Setor.class))).thenAnswer(invocation -> {
			Setor setor = invocation.getArgument(0);
			setor.setIdSetor(10L);
			return setor;
		});

		SetorResponse resposta = setorService.criar(new SetorRequest(" RECEPCAO ", null, null, 1L, null));

		assertEquals(10L, resposta.idSetor());
		assertEquals("RECEPCAO", resposta.nomeSetor());
		assertTrue(resposta.statusSetor());
		assertEquals(1L, resposta.idClinica());
		verify(logService).registrar(eq(AcaoAdministrativa.CRIACAO), eq("SETOR"), eq(10L), anyString());
	}

	@Test
	void naoDeveCriarSetorDuplicadoNaMesmaClinica() {

		when(setorRepository.existsByNomeSetorIgnoreCaseAndClinica_IdClinica("RECEPCAO", 1L)).thenReturn(true);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> setorService.criar(new SetorRequest("RECEPCAO", null, null, 1L, null)));

		assertEquals("SETOR JÁ CADASTRADO NESTA CLÍNICA", erro.getMessage());
		verify(setorRepository, never()).save(any(Setor.class));
		verifyNoInteractions(logService);
	}

	@Test
	void naoDeveCriarSetorComClinicaInexistente() {

		when(clinicaRepository.findById(99L)).thenReturn(Optional.empty());

		assertThrows(RecursoNaoEncontradoException.class,
				() -> setorService.criar(new SetorRequest("RECEPCAO", null, null, 99L, null)));

		verify(setorRepository, never()).save(any(Setor.class));
	}

	@Test
	void deveInativarSetorERegistrarLog() {

		when(setorRepository.findById(10L)).thenReturn(Optional.of(setorExistente(true)));
		when(setorRepository.save(any(Setor.class))).thenAnswer(invocation -> invocation.getArgument(0));

		SetorResponse resposta = setorService.inativar(10L);

		assertFalse(resposta.statusSetor());
		verify(logService).registrar(eq(AcaoAdministrativa.INATIVACAO), eq("SETOR"), eq(10L), anyString());
	}

	@Test
	void naoDeveInativarSetorJaInativo() {

		when(setorRepository.findById(10L)).thenReturn(Optional.of(setorExistente(false)));

		assertThrows(IllegalArgumentException.class, () -> setorService.inativar(10L));
		verifyNoInteractions(logService);
	}

	@Test
	void deveLancarErroAoBuscarSetorInexistente() {

		when(setorRepository.findById(5L)).thenReturn(Optional.empty());

		assertThrows(RecursoNaoEncontradoException.class, () -> setorService.buscarPorId(5L));
	}
}
