package teste;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.core.userdetails.UserDetails;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.repository.UsuarioRepository;
import clinica.sistemaGestao.entitys.Perfil;
import clinica.sistemaGestao.security.UsuarioServiceSecurity;

@ExtendWith(MockitoExtension.class)
public class UsuarioServiceSecurityTest {

    @Mock
    private UsuarioRepository repository;

    @InjectMocks
    private UsuarioServiceSecurity usuarioServiceSecurity;

    @Test
    void deveCarregarUsuarioComPerfilAdministrador() {

        // 1. Criamos um perfil de teste
        Perfil perfil = new Perfil();
        perfil.setNomePerfil("ADMINISTRADOR");

        // 2. Criamos um usuario de teste
        Usuario usuario = new Usuario();

        usuario.setEmailUsuario("admin@clinica.com");
        usuario.setSenhaArmazenada("hash_teste");
        usuario.setStatusUsuario(true);
        usuario.setPerfis(Set.of(perfil));

        // 3. Simulamos a consulta ao banco
        when(repository.findByEmailUsuario("admin@clinica.com"))
            .thenReturn(Optional.of(usuario));

        // 4. Executamos seu metodo real
        UserDetails resultado =
            usuarioServiceSecurity.loadUserByUsername(
                "admin@clinica.com"
            );

        // 5. Verificamos o usuario retornado
        assertEquals(
            "admin@clinica.com",
            resultado.getUsername()
        );

        // 6. Verificamos o perfil do usuario
        assertTrue(
            resultado.getAuthorities()
                .stream()
                .anyMatch(a ->
                    a.getAuthority()
                        .equals("ROLE_ADMINISTRADOR")
                )
        );

        // 7. Verificamos se esta habilitado
        assertTrue(resultado.isEnabled());
    }
}
