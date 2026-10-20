package clinica.sistemaGestao.atendimento.controller;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.atendimento.dtos.*;
import clinica.sistemaGestao.atendimento.service.AtendimentoService;

@RestController
@RequestMapping("/api/atendimentos")
@RequiredArgsConstructor
public class AtendimentoController {
    private final AtendimentoService service;
    @PostMapping public ResponseEntity<AtendimentoResponse> iniciar(@RequestBody @Valid AtendimentoRequest dto) {
        AtendimentoResponse atendimento = service.iniciar(dto);
        return ResponseEntity.created(URI.create("/api/atendimentos/" + atendimento.idAtendimento())).body(atendimento);
    }
    @GetMapping public List<AtendimentoResponse> listar() { return service.listar(); }
    @PatchMapping("/{id}/finalizar") public AtendimentoResponse finalizar(@PathVariable Long id) { return service.finalizar(id); }
}
