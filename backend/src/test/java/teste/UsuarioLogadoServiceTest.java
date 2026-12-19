package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import clinica.sistemaGestao.domain.entity.Perfil;
import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.usuario.dto.AlterarSenhaRequest;
import clinica.sistemaGestao.usuario.dto.UsuarioResponse;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.usuario.service.UsuarioLogadoService;

@ExtendWith(MockitoExtension.class)
public class UsuarioLogadoServiceTest {

	@Mock
	private UsuarioAutenticadoService usuarioAutenticadoService;

	@Mock
	private UsuarioRepository repository;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private LogAdministrativoService logService;

	@InjectMocks
	private UsuarioLogadoService usuarioLogadoService;

	private Usuario usuarioLogado() {
		Perfil perfil = new Perfil();
		perfil.setNomePerfil("ATENDENTE");

		Usuario usuario = new Usuario();
		usuario.setIdUsuario(5L);
		usuario.setNomeUsuario("JOAO");
		usuario.setCpfUsuario("98765432100");
		usuario.setSenhaArmazenada("hash_atual");
		usuario.setPerfis(Set.of(perfil));
		return usuario;
	}

	@Test
	void deveRetornarDadosDoUsuarioLogado() {

		when(usuarioAutenticadoService.obterUsuario()).thenReturn(usuarioLogado());

		UsuarioResponse resposta = usuarioLogadoService.meusDados();

		assertEquals("98765432100", resposta.cpfUsuario());
		assertEquals(Set.of(PerfilNome.ATENDENTE), resposta.perfis());
	}

	@Test
	void deveAlterarAPropriaSenha() {

		Usuario usuario = usuarioLogado();

		when(usuarioAutenticadoService.obterUsuario()).thenReturn(usuario);
		when(passwordEncoder.matches("SenhaAtual1", "hash_atual")).thenReturn(true);
		when(passwordEncoder.matches("SenhaNova12", "hash_atual")).thenReturn(false);
		when(passwordEncoder.encode("SenhaNova12")).thenReturn("hash_novo");

		usuarioLogadoService.alterarSenha(new AlterarSenhaRequest("SenhaAtual1", "SenhaNova12"));

		assertEquals("hash_novo", usuario.getSenhaArmazenada());
		verify(repository).save(usuario);
	}

	@Test
	void naoDeveAlterarSenhaComSenhaAtualIncorreta() {

		when(usuarioAutenticadoService.obterUsuario()).thenReturn(usuarioLogado());
		when(passwordEncoder.matches("errada", "hash_atual")).thenReturn(false);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> usuarioLogadoService.alterarSenha(new AlterarSenhaRequest("errada", "SenhaNova12")));

		assertEquals("SENHA ATUAL INCORRETA", erro.getMessage());
		verify(repository, never()).save(any(Usuario.class));
		verifyNoInteractions(logService);
	}
}
