package clinica.sistemaGestao.domain.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Column;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDate;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "paciente", uniqueConstraints = @UniqueConstraint(name = "uk_paciente_cpf", columnNames = "cpf_paciente"))
public class Paciente {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPaciente;

    private String nomePaciente;

    @Column(name = "cpf_paciente")
    private String cpfPaciente;

    private LocalDate dataNascimentoPaciente;
    private String telefonePaciente;
    private String emailPaciente;
    private LocalDate dataCadastroPaciente;

    // O default também preenche os pacientes existentes ao adicionar a coluna.
    @Column(nullable = false, columnDefinition = "boolean default true")
    private Boolean statusPaciente = true;

}
