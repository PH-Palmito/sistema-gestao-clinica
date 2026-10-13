package clinica.sistemaGestao.logadministrativo.entitys;

import java.time.LocalDateTime;

import clinica.sistemaGestao.entitys.Usuario;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(
    name = "log_administrativo",
    indexes = @Index(columnList = "data_hora_log")
)
public class LogAdministrativo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idLog;

    @Column(nullable = false)
    private LocalDateTime dataHoraLog;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AcaoAdministrativa acaoLog;

    // nome da entidade afetada (SETOR, CONVENIO, USUARIO...)
    @Column(nullable = false, length = 50)
    private String entidadeLog;

    private Long idEntidadeLog;

    @Column(length = 1000)
    private String descricaoLog;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_usuario_executante", nullable = false)
    private Usuario usuarioExecutante;
}
