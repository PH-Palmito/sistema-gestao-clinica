package clinica.sistemaGestao.domain.entity;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.JoinColumn;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Atendimento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idAtendimento;

    private LocalDateTime inicioAtendimento;

    private LocalTime horarioEncerramentoAtendimento;

    private LocalDate dataCadastroAtendimento;

    private String sintomasAtendimento;

    private String diagnosticoColaboradorAtendimento;
    
    private Boolean statusAtendimento = true;

    @OneToOne
    @JoinColumn(name = "id_agendamento", unique = true)
    private Agendamento agendamento;

    @ManyToOne
    @JoinColumn(name = "id_usuario")
    private Paciente paciente;

    @ManyToOne
    @JoinColumn(name = "id_colaborador")
    private Colaborador colaborador;

    @ManyToOne
    @JoinColumn(name = "id_prontuario", nullable = false)
    private Prontuario prontuario;

    @ManyToOne
    @JoinColumn(name = "id_classificacao")
    private Classificacao classificacao;

    @ManyToOne
    @JoinColumn(name = "id_prescricao")
    private Prescricao prescricao;
}