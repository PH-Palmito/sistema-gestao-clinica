package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;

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
public class SolicitacaoMedicacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSolicitacaoMedicacao;

    private String nomeMedicamento;

    private Integer quantidadeMedicamento;

    private String justificativaMedicamento;

    private LocalDate dataCadastro;

    private Boolean status;

    private String statusSolicitacao = "PENDENTE";

    @ManyToOne
    @JoinColumn(name = "id_atendimento")
    private Atendimento atendimento;

    @ManyToOne
    @JoinColumn(name = "id_medicamento")
    private Medicamento medicamento;
    
    @ManyToOne
    @JoinColumn(name = "id_colaborador_executor")
    private Colaborador colaboradorExecutor;
}



