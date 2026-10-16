package clinica.sistemaGestao.domain.entity;

import java.time.LocalTime;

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
public class EscalaTrabalho {
	 	@Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long idEscalaTrabalho;

	    private LocalTime horarioEscalaTrabalho;

	    private Integer cargaHorariaSemanalEscalaTrabalho;

	    @ManyToOne
	    @JoinColumn(name = "id_usuario")
	    private Usuario usuario;
}
