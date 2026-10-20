package clinica.sistemaGestao.prontuario.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import clinica.sistemaGestao.domain.entity.Prontuario;
import clinica.sistemaGestao.paciente.dtos.PacienteResponse;

public record ProntuarioResponse(Long idProntuario, PacienteResponse paciente, LocalDate dataCadastroProntuario,
        Boolean statusProntuario, String motivoInativacaoProntuario, LocalDateTime dataInativacaoProntuario,
        Long idConvenio, String nomeConvenio, Boolean convenioAtivo) {
    public static ProntuarioResponse from(Prontuario p) {
        var c = p.getConvenio();
        return new ProntuarioResponse(p.getIdProntuario(), PacienteResponse.from(p.getPaciente()), p.getDataCadastroProntuario(),
                p.getStatusProntuario(), p.getMotivoInativacaoProntuario(), p.getDataInativacaoProntuario(),
                c == null ? null : c.getIdConvenio(), c == null ? null : c.getRazaoSocialConvenio(),
                c == null ? null : c.getStatusConvenio());
    }
}
