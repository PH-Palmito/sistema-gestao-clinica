package clinica.sistemaGestao.clinica.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InativarClinicaRequest(

        @NotBlank(message = "MOTIVO DA INATIVAÇÃO É OBRIGATÓRIO")
        @Size(max = 500, message = "MOTIVO DEVE TER NO MÁXIMO 500 CARACTERES")
        String motivo

) {
}