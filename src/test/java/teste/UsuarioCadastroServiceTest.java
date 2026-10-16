package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import clinica.sistemaGestao.domain.entity.Perfil;
import clinica.sistemaGestao.domain.entity.Setor;
import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.security.dto.UsuarioDTO;
import clinica.sistemaGestao.security.service.UsuarioCadastroService;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;

@ExtendWith(MockitoExtension.class)
public class UsuarioCadastroServiceTest {

	@Mock
	private UsuarioRepository usuarioRepository;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private LogAdministrativoService logService;

	@InjectMocks
	private UsuarioCadastroService cadastroService;

	@Test
	void deveCadastrarUsuarioComSenhaCriptografada() {

		String cpf = "526526";

		when(usuarioRepository.findByCpfUsuario(cpf)).thenReturn(Optional.empty());

		when(passwordEncoder.encode("SENHA1010")).thenReturn("senha_criptografada");

		when(usuarioRepository.save(any(Usuario.class))).thenAnswer(invocation -> invocation.getArgument(0));

		Perfil perfil = new Perfil();
		perfil.setNomePerfil("ADMINISTRADOR");
		Setor setor = new Setor();

		setor.setNomeSetor("RECURSOS HUMANOS");

		Usuario usuario = cadastroService.cadastrarUsuario(new UsuarioDTO("marco", "526526", "marco@gmail.com",
				"71665965", "ADMINISTRADOR", Set.of(perfil), setor), "SENHA1010");

		assertEquals("senha_criptografada", usuario.getSenhaArmazenada());

		verify(passwordEncoder).encode("SENHA1010");
		verify(usuarioRepository).save(any(Usuario.class));
	}

	@Test
	void naoDeveCadastrarUsuarioCPFIgual() {
		// Criamos um usuário que já existe
		Usuario usuarioExistente = new Usuario();

		// Simulamos que o CPF já está cadastrado
		when(usuarioRepository.findByCpfUsuario("526526")).thenReturn(Optional.of(usuarioExistente));

		// Criamos os dados do novo cadastro
		UsuarioDTO dto = new UsuarioDTO("Marco", "526526", "marco@gmail.com", "71665965", "ADMINISTRADOR", Set.of(),
				null);

		// Verificamos se a exceção será lançada
		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> cadastroService.cadastrarUsuario(dto, "SENHA1010"));

		// Verificamos a mensagem do erro
		assertEquals("USUARIO JÁ CADASTRADO", erro.getMessage());

		// Verificamos que não houve salvamento
		verify(usuarioRepository, never()).save(any(Usuario.class));

		// Verificamos que nenhuma senha foi criptografada
		verifyNoInteractions(passwordEncoder);
	}
}
