package clinica.sistemaGestao.domain.entity;

import java.time.LocalDateTime;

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
public class MovimentacaoEstoque {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idMovimentacaoEstoque;

    private Integer quantidadeMovimentacao;
    
    @ManyToOne(optional = false)
    @JoinColumn(name = "id_tipo_movimentacao", nullable = false)
    private TipoMovimentacao tipoMovimentacao;

    private LocalDateTime dataHoraMovimentacao;

    private String observacaoMovimentacao;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_medicamento", nullable = false)
    private Medicamento medicamento;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_usuario_executante", nullable = false)
    private Usuario usuarioExecutante;

    @ManyToOne
    @JoinColumn(name = "id_solicitacao_medicacao")
    private SolicitacaoMedicacao solicitacaoMedicacao;

  
}