package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(
    name = "convenio",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {
            "registro_ans_convenio",
            "cnpj_convenio"
        }
    )
)
public class Convenio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idConvenio;

    private String razaoSocialConvenio;

    private String nomeFantasiaConvenio;

    private String registroAnsConvenio;

    private String cnpjConvenio;

    private String inscricaoMunicipalConvenio;

    private String codigoPrestadoraConvenio;

    private String emailConvenio;

    private String telefoneConvenio;

    private LocalDate dataCadastroConvenio;

    private Boolean statusConvenio = true;
}
