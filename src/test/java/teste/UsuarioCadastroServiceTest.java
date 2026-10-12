package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.repository.UsuarioRepository;
import clinica.sistemaGestao.service.UsuarioCadastroService;


@ExtendWith(MockitoExtension.class)
public class UsuarioCadastroServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UsuarioCadastroService cadastroService;

    @Test
    void deveCadastrarUsuarioComSenhaCriptografada() {

        String email = "teste@clinica.com";

        when(usuarioRepository.findByEmailUsuario(email))
            .thenReturn(Optional.empty());

        when(passwordEncoder.encode("123456"))
            .thenReturn("senha_criptografada");

        when(usuarioRepository.save(any(Usuario.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        Usuario usuario = cadastroService.cadastrarUsuario(
            "Joao",
            email,
            "123456"
        );

        assertEquals(
            "senha_criptografada",
            usuario.getSenhaArmazenada()
        );

        verify(passwordEncoder).encode("123456");

        verify(usuarioRepository).save(any(Usuario.class));
    }
}
