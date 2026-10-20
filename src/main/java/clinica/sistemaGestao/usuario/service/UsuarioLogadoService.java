package clinica.sistemaGestao.usuario.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import clinica.sistemaGestao.domain.entity.Usuario;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.usuario.dto.AlterarSenhaRequest;
import clinica.sistemaGestao.usuario.dto.UsuarioResponse;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

// operações do próprio usuário logado, liberadas para qualquer perfil
@Service
@RequiredArgsConstructor
public class UsuarioLogadoService {

	private final UsuarioAutenticadoService usuarioAutenticadoService;
	private final UsuarioRepository repository;
	private final PasswordEncoder passwordEncoder;
	private final LogAdministrativoService logService;

	// DADOS DO USUÁRIO LOGADO
	@org.springframework.transaction.annotation.Transactional(readOnly = true)
	public UsuarioResponse meusDados() {

		return UsuarioResponse.from(usuarioAutenticadoService.obterUsuario());
	}

	// TROCAR A PRÓPRIA SENHA
	@Transactional
	public void alterarSenha(AlterarSenhaRequest dto) {

		Usuario usuario = usuarioAutenticadoService.obterUsuario();

		if (!passwordEncoder.matches(dto.senhaAtual(), usuario.getSenhaArmazenada())) {
			throw new IllegalArgumentException("SENHA ATUAL INCORRETA");
		}

		if (passwordEncoder.matches(dto.novaSenha(), usuario.getSenhaArmazenada())) {
			throw new IllegalArgumentException("A NOVA SENHA DEVE SER DIFERENTE DA ATUAL");
		}

		usuario.setSenhaArmazenada(passwordEncoder.encode(dto.novaSenha()));
		repository.save(usuario);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, UsuarioService.ENTIDADE, usuario.getIdUsuario(),
				"Senha alterada pelo próprio usuário: " + usuario.getNomeUsuario());
	}
}
