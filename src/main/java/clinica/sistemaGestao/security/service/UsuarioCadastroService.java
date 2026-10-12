package clinica.sistemaGestao.security.service;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.dtos.UsuarioDTO;
import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioCadastroService {
	private final UsuarioRepository usuarioRepository;
	private final PasswordEncoder passwordEncoder;

	@PreAuthorize("hasRole('ADMINISTRADOR')")
	@Transactional
	public Usuario cadastrarUsuario(UsuarioDTO dto,String senha) {
		
		if (usuarioRepository.findByCpfUsuario(dto.cpf()).isPresent()) {
			throw new IllegalArgumentException("USUARIO JÁ CADASTRADO");
		}

		Usuario usuario = new Usuario(dto);
		usuario.setSenhaArmazenada(passwordEncoder.encode(senha));

		return usuarioRepository.save(usuario);
	}

}
