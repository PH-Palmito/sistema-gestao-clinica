package clinica.sistemaGestao.agendamento.controller;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.agendamento.dtos.*;
import clinica.sistemaGestao.agendamento.service.AgendamentoService;

@RestController
@RequestMapping("/api/agendamentos")
@RequiredArgsConstructor
public class AgendamentoController {
    private final AgendamentoService service;
    @PostMapping public ResponseEntity<AgendamentoResponse> criar(@RequestBody @Valid AgendamentoRequest dto) {
        AgendamentoResponse agendamento = service.criar(dto);
        return ResponseEntity.created(URI.create("/api/agendamentos/" + agendamento.idAgendamento())).body(agendamento);
    }
    @GetMapping public List<AgendamentoResponse> listar(@RequestParam(required = false) LocalDate dia) { return service.listar(dia); }
    @GetMapping("/profissionais") public List<AgendamentoService.ProfissionalResponse> profissionais() { return service.profissionais(); }
    @GetMapping("/profissionais/{idColaborador}/disponibilidade") public DisponibilidadeResponse disponibilidade(@PathVariable Long idColaborador,
        @RequestParam LocalDate dia) { return service.disponibilidade(idColaborador, dia); }
    @PatchMapping("/{id}/cancelar") public AgendamentoResponse cancelar(@PathVariable Long id) { return service.cancelar(id); }
}
