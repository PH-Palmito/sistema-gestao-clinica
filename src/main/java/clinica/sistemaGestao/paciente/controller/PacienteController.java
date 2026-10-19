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
    @GetMapping public List<PacienteResponse> listar() { return service.listar(); }
}
