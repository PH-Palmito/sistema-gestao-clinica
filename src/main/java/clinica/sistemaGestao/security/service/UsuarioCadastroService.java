package clinica.sistemaGestao.security.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.dtos.UsuarioDTO;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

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
