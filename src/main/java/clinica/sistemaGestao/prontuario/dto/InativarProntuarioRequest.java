package clinica.sistemaGestao.prontuario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InativarProntuarioRequest(@NotBlank @Size(max = 500) String motivo) {
    public InativarProntuarioRequest { motivo = motivo == null ? null : motivo.trim(); }
}
