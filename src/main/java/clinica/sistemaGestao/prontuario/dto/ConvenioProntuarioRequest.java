package clinica.sistemaGestao.prontuario.dto;

import jakarta.validation.constraints.Positive;

/** null remove o vínculo, sem excluir o convênio. */
public record ConvenioProntuarioRequest(@Positive Long idConvenio) {}
