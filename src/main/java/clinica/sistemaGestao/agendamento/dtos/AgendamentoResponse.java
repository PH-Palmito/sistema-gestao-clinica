package clinica.sistemaGestao.agendamento.dtos;

import java.time.LocalDate;
import java.time.LocalTime;
import clinica.sistemaGestao.domain.entity.Agendamento;

public record AgendamentoResponse(Long idAgendamento, LocalDate diaAgendamento, LocalTime horarioAgendamento,
    String status, Long idPaciente, String nomePaciente, Long idColaborador, String nomeColaborador) {
    public static AgendamentoResponse from(Agendamento a) {
        return new AgendamentoResponse(a.getIdAgendamento(), a.getDiaAgendamento(), a.getHorarioAgendamento(),
            a.getStatusAgendamento().getNomeStatus(), a.getPaciente().getIdPaciente(), a.getPaciente().getNomePaciente(),
            a.getColaborador().getIdUsuario(), a.getColaborador().getNomeUsuario());
    }
}
