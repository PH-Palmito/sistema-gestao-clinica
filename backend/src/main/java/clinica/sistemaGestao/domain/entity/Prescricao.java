package clinica.sistemaGestao.domain.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Prescricao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPrescricao;

    private String tratamentoPrescricao;
    
    private String dosagemPrescricao;
    
    private String frequenciaPrescricao;
    
    private Integer duracaoDiasPrescricao;

    @ManyToOne
    @JoinColumn(name = "id_medicamento")
    private Medicamento medicamento;
}