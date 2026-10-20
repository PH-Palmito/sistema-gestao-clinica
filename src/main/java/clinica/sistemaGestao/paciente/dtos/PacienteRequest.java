package clinica.sistemaGestao.paciente.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.PastOrPresent;
import java.time.LocalDate;

public record PacienteRequest(
    @NotBlank(message = "NOME DO PACIENTE É OBRIGATÓRIO") @Size(max = 150) String nomePaciente,
    @NotBlank(message = "CPF DO PACIENTE É OBRIGATÓRIO") @Pattern(regexp = "\\d{11}", message = "CPF DEVE TER 11 DÍGITOS") String cpfPaciente,
    @PastOrPresent(message = "DATA DE NASCIMENTO NÃO PODE SER FUTURA") LocalDate dataNascimentoPaciente,
    @Pattern(regexp = "\\d{10,11}", message = "TELEFONE DEVE TER 10 OU 11 DÍGITOS") String telefonePaciente,
    @Email(message = "EMAIL INVÁLIDO") @Size(max = 150) String emailPaciente
) {
    public PacienteRequest {
        nomePaciente = nomePaciente == null ? null : nomePaciente.trim();
        cpfPaciente = cpfPaciente == null ? null : cpfPaciente.replaceAll("[.\\-\\s]", "");
        telefonePaciente = telefonePaciente == null || telefonePaciente.isBlank() ? null : telefonePaciente.replaceAll("[()\\-\\s]", "");
        emailPaciente = emailPaciente == null || emailPaciente.isBlank() ? null : emailPaciente.trim();
    }
}
