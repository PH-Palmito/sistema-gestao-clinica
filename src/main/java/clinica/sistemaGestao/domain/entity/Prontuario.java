package clinica.sistemaGestao.domain.entity;


import java.time.LocalDate;
import java.time.LocalDateTime;
import jakarta.persistence.Column;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.OneToOne;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Prontuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProntuario;

    private LocalDate dataCadastroProntuario;

    private Boolean statusProntuario = true;

    @Column(length = 500)
    private String motivoInativacaoProntuario;
    private LocalDateTime dataInativacaoProntuario;

    @OneToOne(optional = false)
    @JoinColumn(
        name = "id_usuario",
        nullable = false,
        unique = true
    )
    private Paciente paciente;

    @ManyToOne
    @JoinColumn(name = "id_convenio")
    private Convenio convenio;
}
