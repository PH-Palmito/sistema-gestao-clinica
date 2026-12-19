package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Clinica {

	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long idClinica;
	
	private String razaoSocial;
    private String nomeFantasia;
	@Column(nullable = false,unique=true)
	private String cnpj;
	private String ruaClinica;

    private String bairroClinica;

    private String cidadeClinica;

    private String estadoClinica;

    private String motivoInativacao;

    private String paisClinica;

    private String cepClinica;

    private String emailClinica;

    private String telefoneClinica;

    private String nomeResponsavelLegalClinica;

    private String atividadePrincipalClinica;

    private String missaoClinica;

    private String numeroAlvaraFuncionamentoClinica;

    private String numeroAlvaraSanitario;

    private String registroCrmClinica;

    private String diretorTecnicoClinica;

    private String crmDiretorTecnicoClinica;

    private LocalDate dataCadastroClinica;

    private Boolean statusClinica;

	
}
