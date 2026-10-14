package clinica.sistemaGestao.usuario.controller;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

	@PostMapping
	public ResponseEntity<UsuarioResponse> cadastrar(@RequestBody @Valid UsuarioRequest dto) {

		UsuarioResponse usuario = usuarioService.cadastrar(dto);

		return ResponseEntity.created(URI.create("/api/admin/usuarios/" + usuario.idUsuario())).body(usuario);
	}
}