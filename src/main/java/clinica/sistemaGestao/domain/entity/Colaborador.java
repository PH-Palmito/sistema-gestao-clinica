package clinica.sistemaGestao.domain.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
@SuperBuilder
@Getter
@Setter
@NoArgsConstructor
@Entity
public class Colaborador extends Usuario {

    private String numeroConselho;

    private String especialidade;

    private String tipoConselho;

    
}
