package clinica.sistemaGestao.paciente.controller;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.paciente.dtos.*;
import clinica.sistemaGestao.paciente.service.PacienteService;

@RestController
@RequestMapping("/api/pacientes")
@RequiredArgsConstructor
public class PacienteController {
    private final PacienteService service;
    @PostMapping public ResponseEntity<PacienteResponse> criar(@RequestBody @Valid PacienteRequest dto) {
        PacienteResponse paciente = service.criar(dto);
        return ResponseEntity.created(URI.create("/api/pacientes/" + paciente.idPaciente())).body(paciente);
    }
    @GetMapping public List<PacienteResponse> listar(@RequestParam(required = false) Boolean ativo,
            @RequestParam(required = false) String busca) { return service.listar(ativo, busca); }
    @GetMapping("/{id}") public PacienteResponse buscarPorId(@PathVariable Long id) { return service.buscarPorId(id); }
    @PutMapping("/{id}") public PacienteResponse atualizar(@PathVariable Long id, @RequestBody @Valid PacienteRequest dto) {
        return service.atualizar(id, dto);
    }
    @DeleteMapping("/{id}") public PacienteResponse inativar(@PathVariable Long id) { return service.inativar(id); }
    @PatchMapping("/{id}/reativar") public PacienteResponse reativar(@PathVariable Long id) { return service.reativar(id); }
}
