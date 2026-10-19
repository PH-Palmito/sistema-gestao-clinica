package clinica.sistemaGestao.paciente.dtos;

import clinica.sistemaGestao.domain.entity.Paciente;

public record PacienteResponse(Long idPaciente, String nomePaciente, String cpfPaciente) {
    public static PacienteResponse from(Paciente paciente) {
        return new PacienteResponse(paciente.getIdPaciente(), paciente.getNomePaciente(), paciente.getCpfPaciente());
    }
}
