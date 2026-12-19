package clinica.sistemaGestao.domain.entity;
import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Agendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idAgendamento;

    private LocalTime horarioAgendamento;

    private LocalDate diaAgendamento;

    private LocalDate dataCadastroAgendamento;

    @ManyToOne
    @JoinColumn(name = "id_usuario", nullable = false)
    private Paciente paciente;

    @ManyToOne
    @JoinColumn(name = "id_colaborador", nullable = false)
    private Colaborador colaborador;

    @ManyToOne
    @JoinColumn(name = "id_status", nullable = false)
    private StatusAgendamento statusAgendamento;
}
