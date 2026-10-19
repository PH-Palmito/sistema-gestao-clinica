package clinica.sistemaGestao.paciente.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PacienteRequest(
    @NotBlank(message = "NOME DO PACIENTE É OBRIGATÓRIO") @Size(max = 150) String nomePaciente,
    @NotBlank(message = "CPF DO PACIENTE É OBRIGATÓRIO") @Pattern(regexp = "\\d{11}", message = "CPF DEVE TER 11 DÍGITOS") String cpfPaciente
) {}
