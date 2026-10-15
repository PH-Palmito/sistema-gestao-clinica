package clinica.sistemaGestao.usuario.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.usuario.dtos.RedefinirSenhaRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioAtualizacaoRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioFiltro;
import clinica.sistemaGestao.usuario.dtos.UsuarioRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioResponse;
import clinica.sistemaGestao.usuario.service.UsuarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

	private final UsuarioService usuarioService;

	// CADASTRAR USUÁRIO
	@PostMapping
	public ResponseEntity<UsuarioResponse> cadastrar(@RequestBody @Valid UsuarioRequest dto) {

		UsuarioResponse usuario = usuarioService.cadastrar(dto);

		return ResponseEntity.created(URI.create("/api/admin/usuarios/" + usuario.idUsuario())).body(usuario);
	}

	// LISTAR USUÁRIOS - ex.: /api/admin/usuarios?ativo=true&perfil=ATENDENTE&idClinica=1&busca=maria
	@GetMapping
	public List<UsuarioResponse> listar(@RequestParam(required = false) Boolean ativo,
			@RequestParam(required = false) PerfilNome perfil, @RequestParam(required = false) Long idClinica,
			@RequestParam(required = false) Long idSetor, @RequestParam(required = false) String busca) {

		return usuarioService.listar(new UsuarioFiltro(ativo, perfil, idClinica, idSetor, busca));
	}

	// BUSCAR USUÁRIO POR ID
	@GetMapping("/{id}")
	public UsuarioResponse buscarPorId(@PathVariable Long id) {

		return usuarioService.buscarPorId(id);
	}

	// ATUALIZAR USUÁRIO
	@PutMapping("/{id}")
	public UsuarioResponse atualizar(@PathVariable Long id, @RequestBody @Valid UsuarioAtualizacaoRequest dto) {

		return usuarioService.atualizar(id, dto);
	}

	// EXCLUSÃO LÓGICA
	@DeleteMapping("/{id}")
	public UsuarioResponse inativar(@PathVariable Long id) {

		return usuarioService.inativar(id);
	}

	// REATIVAR USUÁRIO
	@PatchMapping("/{id}/reativar")
	public UsuarioResponse reativar(@PathVariable Long id) {

		return usuarioService.reativar(id);
	}

	// REDEFINIR SENHA DE OUTRO USUÁRIO
	@PatchMapping("/{id}/senha")
	public ResponseEntity<Void> redefinirSenha(@PathVariable Long id, @RequestBody @Valid RedefinirSenhaRequest dto) {

		usuarioService.redefinirSenha(id, dto);

		return ResponseEntity.noContent().build();
	}
}
