package service;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.Usuario;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import repository.UsuarioRepository;


@Service
@RequiredArgsConstructor
public class UsuarioCadastroService {
	private final UsuarioRepository usuarioRepository;
	private final PasswordEncoder passwordEncoder;

    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @Transactional
    public Usuario cadastrarUsuario(
            String nome,
            String email,
            String senha) {

        if (usuarioRepository
                .findByEmailUsuario(email).isPresent()) {
            throw new IllegalArgumentException(
                "E-mail já cadastrado"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNomeUsuario(nome);
        usuario.setEmailUsuario(email);

        usuario.setSenhaArmazenada(
            passwordEncoder.encode(senha)
        );

        usuario.setStatusUsuario(true);

        return usuarioRepository.save(usuario);
    }

}
