package clinica.sistemaGestao.enfermagem.dto;

import clinica.sistemaGestao.domain.entity.TipoOrientacaoEnfermagem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OrientacaoEnfermagemRequest(

    @NotNull
    Long idPaciente,

    // opcional: liga a orientação a um atendimento do mesmo paciente
    Long idAtendimento,

    @NotNull
    TipoOrientacaoEnfermagem tipoOrientacao,

    @NotBlank
    @Size(max = 2000)
    String descricaoOrientacao

) {}
