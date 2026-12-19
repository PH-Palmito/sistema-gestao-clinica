package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;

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
public class Setor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSetor;

    private String nomeSetor;

    private String emailSetor;

    private String telefoneSetor;

    private LocalDate dataCadastroSetor;

    private Boolean statusSetor;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_usuario_responsavel", nullable = false)
    private Usuario usuarioResponsavel;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_clinica", nullable = false)
    private Clinica clinica;
}
