package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;

import jakarta.persistence.Entity;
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
public class Medicamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idMedicamento;

    private String nomeMedicamento;

    private Integer estoqueMedicamento;

    private String dosagemMedicamento;

    private LocalDate validadeMedicamento;

    private LocalDate cadastroMedicamento;

    private Boolean statusMedicamento;

    private String fabricanteMedicamento;
}