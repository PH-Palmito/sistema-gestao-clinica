package clinica.sistemaGestao.usuario.controller;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import clinica.sistemaGestao.usuario.dto.CargaHorariaRequest;
import clinica.sistemaGestao.usuario.dto.EscalaColaboradorResponse;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoRequest;
import clinica.sistemaGestao.usuario.dto.EscalaTrabalhoResponse;
import clinica.sistemaGestao.usuario.service.EscalaTrabalhoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EscalaTrabalhoController {

	private final EscalaTrabalhoService escalaService;

	// ESCALA DA SEMANA + CARGA HORÁRIA DO COLABORADOR
	@GetMapping("/admin/colaboradores/{idColaborador}/escala")
	public EscalaColaboradorResponse obterEscala(@PathVariable Long idColaborador) {

		return escalaService.obterEscala(idColaborador);
	}

	// DEFINIR CARGA HORÁRIA SEMANAL
	@PutMapping("/admin/colaboradores/{idColaborador}/carga-horaria")
	public EscalaColaboradorResponse definirCargaHoraria(@PathVariable Long idColaborador,
			@RequestBody @Valid CargaHorariaRequest dto) {

		return escalaService.definirCargaHoraria(idColaborador, dto);
	}

	// ADICIONAR HORÁRIO (DIA DA SEMANA + INÍCIO/FIM)
	@PostMapping("/admin/colaboradores/{idColaborador}/escala")
	public ResponseEntity<EscalaTrabalhoResponse> adicionarHorario(@PathVariable Long idColaborador,
			@RequestBody @Valid EscalaTrabalhoRequest dto) {

		EscalaTrabalhoResponse horario = escalaService.adicionarHorario(idColaborador, dto);

		return ResponseEntity
				.created(URI.create("/api/admin/colaboradores/" + idColaborador + "/escala/" + horario.idEscalaTrabalho()))
				.body(horario);
	}

	// ALTERAR HORÁRIO
	@PutMapping("/admin/colaboradores/{idColaborador}/escala/{idEscala}")
	public EscalaTrabalhoResponse atualizarHorario(@PathVariable Long idColaborador, @PathVariable Long idEscala,
			@RequestBody @Valid EscalaTrabalhoRequest dto) {

		return escalaService.atualizarHorario(idColaborador, idEscala, dto);
	}

	// REMOVER HORÁRIO
	@DeleteMapping("/admin/colaboradores/{idColaborador}/escala/{idEscala}")
	public ResponseEntity<Void> removerHorario(@PathVariable Long idColaborador, @PathVariable Long idEscala) {

		escalaService.removerHorario(idColaborador, idEscala);

		return ResponseEntity.noContent().build();
	}

	// ESCALA DO COLABORADOR LOGADO
	@GetMapping("/usuarios/me/escala")
	public EscalaColaboradorResponse minhaEscala() {

		return escalaService.minhaEscala();
	}
}
