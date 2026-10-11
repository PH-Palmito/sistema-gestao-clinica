package clinica.sistemaGestao.entitys;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Colaborador extends Usuario {

    private String numeroConselho;

    private String especialidade;

    private String tipoConselho;

    @ManyToOne
    @JoinColumn(name = "id_clinica")
    private Clinica clinica;
}
