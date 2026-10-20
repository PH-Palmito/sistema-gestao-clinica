package clinica.sistemaGestao.usuario.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CargaHorariaRequest(

    @NotNull
    @Min(1)
    @Max(168)
    Integer cargaHorariaSemanal

) {}
