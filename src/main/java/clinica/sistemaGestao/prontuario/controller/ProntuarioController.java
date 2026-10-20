package clinica.sistemaGestao.prontuario.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.web.PagedModel;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.prontuario.dto.*;
import clinica.sistemaGestao.prontuario.service.ProntuarioService;
import clinica.sistemaGestao.atendimento.dtos.AtendimentoResponse;

@RestController
@RequiredArgsConstructor
public class ProntuarioController {
    private final ProntuarioService service;

    @GetMapping("/api/pacientes/{idPaciente}/prontuario")
    public ProntuarioResponse consultar(@PathVariable Long idPaciente) { return service.consultar(idPaciente); }
    @GetMapping("/api/prontuarios/convenios")
    public List<ProntuarioService.ConvenioOpcao> convenios() { return service.conveniosAtivos(); }
    @PutMapping("/api/pacientes/{idPaciente}/prontuario/convenio")
    public ProntuarioResponse convenio(@PathVariable Long idPaciente, @RequestBody @Valid ConvenioProntuarioRequest dto) { return service.alterarConvenio(idPaciente, dto); }
    @PatchMapping("/api/pacientes/{idPaciente}/prontuario/inativar")
    public ProntuarioResponse inativar(@PathVariable Long idPaciente, @RequestBody @Valid InativarProntuarioRequest dto) { return service.inativar(idPaciente, dto); }
    @PatchMapping("/api/pacientes/{idPaciente}/prontuario/reativar")
    public ProntuarioResponse reativar(@PathVariable Long idPaciente) { return service.reativar(idPaciente); }
    @GetMapping("/api/pacientes/{idPaciente}/prontuario/atendimentos")
    public PagedModel<AtendimentoResponse> historico(@PathVariable Long idPaciente, @RequestParam(defaultValue = "0") int page) { return new PagedModel<>(service.historico(idPaciente, page)); }
    @GetMapping("/api/pacientes/{idPaciente}/prontuario/atendimentos/{idAtendimento}")
    public AtendimentoProntuarioResponse detalhe(@PathVariable Long idPaciente, @PathVariable Long idAtendimento) { return service.detalhe(idPaciente, idAtendimento); }
}
