package clinica.sistemaGestao.usuario.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import clinica.sistemaGestao.usuario.dtos.AlterarSenhaRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioResponse;
import clinica.sistemaGestao.usuario.service.UsuarioLogadoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/usuarios/me")
@RequiredArgsConstructor
public class UsuarioLogadoController {

	private final UsuarioLogadoService usuarioLogadoService;

	// DADOS DO USUÁRIO LOGADO (nome, perfis, clínica...) - útil para o front montar o menu
	@GetMapping
	public UsuarioResponse meusDados() {

		return usuarioLogadoService.meusDados();
	}

	// TROCAR A PRÓPRIA SENHA
	@PatchMapping("/senha")
	public ResponseEntity<Void> alterarSenha(@RequestBody @Valid AlterarSenhaRequest dto) {

		usuarioLogadoService.alterarSenha(dto);

		return ResponseEntity.noContent().build();
	}
}
