package clinica.sistemaGestao.medicamento.controller;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.medicamento.dto.*;
import clinica.sistemaGestao.medicamento.service.MedicamentoService;

@RestController @RequestMapping("/api/medicamentos") @RequiredArgsConstructor
public class MedicamentoController {
    private final MedicamentoService service;
    @PostMapping public ResponseEntity<MedicamentoResponse> cadastrar(@Valid @RequestBody MedicamentoRequest dto) { var m = service.cadastrar(dto); return ResponseEntity.created(URI.create("/api/medicamentos/" + m.idMedicamento())).body(m); }
    @GetMapping public List<MedicamentoResponse> listar(@RequestParam(required = false) Boolean ativo) { return service.listar(ativo); }
    @PutMapping("/{id}") public MedicamentoResponse atualizar(@PathVariable Long id, @Valid @RequestBody MedicamentoRequest dto) { return service.atualizar(id, dto); }
    @DeleteMapping("/{id}") public MedicamentoResponse inativar(@PathVariable Long id) { return service.alterarStatus(id, false); }
    @PatchMapping("/{id}/reativar") public MedicamentoResponse reativar(@PathVariable Long id) { return service.alterarStatus(id, true); }
    @PostMapping("/{id}/movimentacoes") public MedicamentoResponse movimentar(@PathVariable Long id, @Valid @RequestBody MovimentacaoEstoqueRequest dto) { return service.movimentar(id, dto); }
}
