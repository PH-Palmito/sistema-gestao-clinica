package clinica.sistemaGestao.paciente.dtos;

import clinica.sistemaGestao.domain.entity.Paciente;
import java.time.LocalDate;

public record PacienteResponse(Long idPaciente, String nomePaciente, String cpfPaciente,
        LocalDate dataNascimentoPaciente, String telefonePaciente, String emailPaciente,
        LocalDate dataCadastroPaciente, Boolean statusPaciente) {
    public static PacienteResponse from(Paciente paciente) {
        return new PacienteResponse(paciente.getIdPaciente(), paciente.getNomePaciente(), paciente.getCpfPaciente(),
                paciente.getDataNascimentoPaciente(), paciente.getTelefonePaciente(), paciente.getEmailPaciente(),
                paciente.getDataCadastroPaciente(), !Boolean.FALSE.equals(paciente.getStatusPaciente()));
    }
}
