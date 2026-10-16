package clinica.sistemaGestao.security.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.dto.UsuarioDTO;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;

@Service
@RequiredArgsConstructor
public class UsuarioCadastroService {
	private final UsuarioRepository usuarioRepository;
	private final PasswordEncoder passwordEncoder;
	private final LogAdministrativoService logService;

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public Usuario cadastrarUsuario(UsuarioDTO dto, String senha) {

		if (usuarioRepository.findByCpfUsuario(dto.cpf()).isPresent()) {
			throw new IllegalArgumentException("USUARIO JÁ CADASTRADO");
		}

		Usuario usuario = new Usuario(dto);
		usuario.setSenhaArmazenada(passwordEncoder.encode(senha));

		usuario = usuarioRepository.save(usuario);

		logService.registrar(AcaoAdministrativa.CRIACAO, "USUARIO", usuario.getIdUsuario(),
				"Usuário cadastrado: " + usuario.getNomeUsuario());

		return usuario;
	}

}
