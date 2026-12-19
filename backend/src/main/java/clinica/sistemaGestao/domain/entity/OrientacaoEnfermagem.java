package clinica.sistemaGestao.domain.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// Orientação de enfermagem registrada para o paciente, ligada ao prontuário e, opcionalmente, a um atendimento.
@Getter
@Setter
@NoArgsConstructor
@Entity
public class OrientacaoEnfermagem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long idOrientacaoEnfermagem;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 30)
	private TipoOrientacaoEnfermagem tipoOrientacao;

	@Column(nullable = false, length = 2000)
	private String descricaoOrientacao;

	@Column(nullable = false)
	private LocalDateTime dataHoraOrientacao;

	private LocalDateTime dataAtualizacaoOrientacao;

	@Column(nullable = false)
	private Boolean statusOrientacao = true;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_paciente", nullable = false)
	private Paciente paciente;

	@ManyToOne(optional = false)
	@JoinColumn(name = "id_prontuario", nullable = false)
	private Prontuario prontuario;

	@ManyToOne
	@JoinColumn(name = "id_atendimento")
	private Atendimento atendimento;

	// profissional de enfermagem que registrou a orientação
	@ManyToOne(optional = false)
	@JoinColumn(name = "id_colaborador", nullable = false)
	private Colaborador colaborador;
}
