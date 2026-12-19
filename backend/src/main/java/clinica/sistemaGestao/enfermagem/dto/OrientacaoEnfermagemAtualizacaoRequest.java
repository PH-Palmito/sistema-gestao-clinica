package clinica.sistemaGestao.enfermagem.dto;

import clinica.sistemaGestao.domain.entity.TipoOrientacaoEnfermagem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// paciente e atendimento não mudam depois de registrada a orientação
public record OrientacaoEnfermagemAtualizacaoRequest(

    @NotNull
    TipoOrientacaoEnfermagem tipoOrientacao,

    @NotBlank
    @Size(max = 2000)
    String descricaoOrientacao

) {}
