package clinica.sistemaGestao.domain.entity;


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
public class ItemPrescricao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idItemPrescricao;

    private String nomeMedicamentoPrescrito;

    private String dosagemPrescrita;

    private String frequencia;

    private Integer duracaoDias;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_prescricao", nullable = false)
    private Prescricao prescricao;

    @ManyToOne
    @JoinColumn(name = "id_medicamento")
    private Medicamento medicamento;
}