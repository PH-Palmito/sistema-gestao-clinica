package clinica.sistemaGestao.security;

import java.util.List;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UsuarioServiceSecurity implements UserDetailsService {

	private final UsuarioService usuarioService;

	@Override
	public UserDetails loadUserByUsername(String cpf) throws UsernameNotFoundException {

		Usuario usuario = usuarioService.buscarViaCPF(cpf);

		List<String> permissoes = usuario.getPerfis().stream().map(perfil -> "ROLE_" + perfil.getNomePerfil()).toList();

		return User.builder().username(usuario.getCpfUsuario()).password(usuario.getSenhaArmazenada())
				.disabled(!Boolean.TRUE.equals(usuario.getStatusUsuario()))
				.authorities(permissoes.toArray(new String[0])).build();
	}

}
