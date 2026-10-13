package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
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

import clinica.sistemaGestao.entitys.Convenio;
import clinica.sistemaGestao.convenio.dtos.ConvenioRequest;
import clinica.sistemaGestao.convenio.dtos.ConvenioResponse;
import clinica.sistemaGestao.convenio.repository.ConvenioRepository;
import clinica.sistemaGestao.convenio.service.ConvenioService;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

@ExtendWith(MockitoExtension.class)
public class ConvenioServiceTest {

	@Mock
	private ConvenioRepository convenioRepository;

	@Mock
	private LogAdministrativoService logService;

	@InjectMocks
	private ConvenioService convenioService;

	private ConvenioRequest request() {
		return new ConvenioRequest("SAUDE TOTAL LTDA", "SAUDE TOTAL", "123456", "12.345.678/0001-90", null, null,
				"contato@saudetotal.com", "71999990000");
	}

	@Test
	void deveCadastrarConvenioComCnpjSomenteDigitos() {

		when(convenioRepository.existsByCnpjConvenio("12345678000190")).thenReturn(false);
		when(convenioRepository.existsByRegistroAnsConvenio("123456")).thenReturn(false);
		when(convenioRepository.save(any(Convenio.class))).thenAnswer(invocation -> {
			Convenio convenio = invocation.getArgument(0);
			convenio.setIdConvenio(3L);
			return convenio;
		});

		ConvenioResponse resposta = convenioService.cadastrar(request());

		assertEquals(3L, resposta.idConvenio());
		assertEquals("12345678000190", resposta.cnpjConvenio());
		assertTrue(resposta.statusConvenio());
		verify(logService).registrar(eq(AcaoAdministrativa.CRIACAO), eq("CONVENIO"), eq(3L), anyString());
	}

	@Test
	void naoDeveCadastrarConvenioComCnpjDuplicado() {

		when(convenioRepository.existsByCnpjConvenio("12345678000190")).thenReturn(true);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> convenioService.cadastrar(request()));

		assertEquals("CNPJ JÁ CADASTRADO", erro.getMessage());
		verify(convenioRepository, never()).save(any(Convenio.class));
		verifyNoInteractions(logService);
	}

	@Test
	void naoDeveCadastrarConvenioComRegistroAnsDuplicado() {

		when(convenioRepository.existsByCnpjConvenio("12345678000190")).thenReturn(false);
		when(convenioRepository.existsByRegistroAnsConvenio("123456")).thenReturn(true);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> convenioService.cadastrar(request()));

		assertEquals("REGISTRO ANS JÁ CADASTRADO", erro.getMessage());
		verify(convenioRepository, never()).save(any(Convenio.class));
	}

	@Test
	void deveReativarConvenioInativo() {

		Convenio convenio = new Convenio();
		convenio.setIdConvenio(3L);
		convenio.setStatusConvenio(false);

		when(convenioRepository.findById(3L)).thenReturn(Optional.of(convenio));
		when(convenioRepository.save(any(Convenio.class))).thenAnswer(invocation -> invocation.getArgument(0));

		assertTrue(convenioService.reativar(3L).statusConvenio());
		verify(logService).registrar(eq(AcaoAdministrativa.REATIVACAO), eq("CONVENIO"), eq(3L), anyString());
	}
}
