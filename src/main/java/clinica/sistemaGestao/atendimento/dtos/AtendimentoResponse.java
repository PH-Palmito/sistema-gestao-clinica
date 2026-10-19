package clinica.sistemaGestao.atendimento.dtos;

import java.time.LocalDateTime;
import java.time.LocalTime;
import clinica.sistemaGestao.domain.entity.Atendimento;

public record AtendimentoResponse(Long idAtendimento, Long idAgendamento, String nomePaciente, String nomeColaborador,
    LocalDateTime inicioAtendimento, LocalTime horarioEncerramentoAtendimento, String sintomasAtendimento,
    String diagnosticoColaboradorAtendimento, Boolean statusAtendimento) {
    public static AtendimentoResponse from(Atendimento a) {
        return new AtendimentoResponse(a.getIdAtendimento(), a.getAgendamento().getIdAgendamento(), a.getPaciente().getNomePaciente(),
            a.getColaborador().getNomeUsuario(), a.getInicioAtendimento(), a.getHorarioEncerramentoAtendimento(),
            a.getSintomasAtendimento(), a.getDiagnosticoColaboradorAtendimento(), a.getStatusAtendimento());
    }
}
