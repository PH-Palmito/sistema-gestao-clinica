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
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.entitys.Perfil;
import clinica.sistemaGestao.security.UsuarioServiceSecurity;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
public class UsuarioServiceSecurityTest {

    @Mock
    private UsuarioRepository repository;

    @InjectMocks
    private UsuarioServiceSecurity usuarioServiceSecurity;

    @Test
    void deveCarregarUsuarioComPerfilAdministrador() {

        Perfil perfil = new Perfil();
        perfil.setNomePerfil("ADMINISTRADOR");

        Usuario usuario = new Usuario();

        usuario.setEmailUsuario("admin@clinica.com");
        usuario.setSenhaArmazenada("hash_teste");
        usuario.setCpfUsuario("525625");
        usuario.setPerfis(Set.of(perfil));

        when(repository.findByCpfUsuario("525625"))
            .thenReturn(Optional.of(usuario));
        
     
        UserDetails resultado =
            usuarioServiceSecurity.loadUserByUsername(
                "525625"
            );

        assertEquals(
            "525625",
            resultado.getUsername()
        );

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
    @Test
    void deveLancarExcecaoQuandoUsuarioNaoExistir() {

        when(repository.findByCpfUsuario("999999"))
            .thenReturn(Optional.empty());

        assertThrows(
            UsernameNotFoundException.class,
            () -> usuarioServiceSecurity.loadUserByUsername("999999")
        );

        verify(repository).findByCpfUsuario("999999");
    }
    @Test
    void deveIdentificarUsuarioInativo() {

        Usuario usuario = new Usuario();
        usuario.setCpfUsuario("525625");
        usuario.setEmailUsuario("admin@clinica.com");
        usuario.setSenhaArmazenada("hash_teste");
        usuario.setStatusUsuario(false);
        usuario.setPerfis(Set.of());

        when(repository.findByCpfUsuario("525625"))
            .thenReturn(Optional.of(usuario));

        UserDetails resultado =
            usuarioServiceSecurity.loadUserByUsername("525625");

        assertFalse(resultado.isEnabled());

        verify(repository).findByCpfUsuario("525625");
    }
}
