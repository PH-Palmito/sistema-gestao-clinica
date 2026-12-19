package clinica.sistemaGestao.clinica.dto;


import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ClinicaRequest(

    @NotBlank(message = "RAZÃO SOCIAL É OBRIGATÓRIA")
    @Size(max = 150)
    String razaoSocial,

    @NotBlank(message = "NOME FANTASIA É OBRIGATÓRIO")
    @Size(max = 150)
    String nomeFantasia,

    @NotBlank(message = "CNPJ É OBRIGATÓRIO")
    @Pattern(regexp = "\\d{14}", message = "CNPJ DEVE CONTER 14 DÍGITOS")
    String cnpj,

    @NotBlank(message = "RUA DA CLÍNICA É OBRIGATÓRIA")
    @Size(max = 150)
    String ruaClinica,

    @NotBlank(message = "BAIRRO É OBRIGATÓRIO")
    @Size(max = 100)
    String bairroClinica,

    @NotBlank(message = "CIDADE É OBRIGATÓRIA")
    @Size(max = 100)
    String cidadeClinica,

    @NotBlank(message = "ESTADO É OBRIGATÓRIO")
    @Size(min = 2, max = 2, message = "UTILIZE A SIGLA DO ESTADO")
    String estadoClinica,

    @NotBlank(message = "PAÍS É OBRIGATÓRIO")
    String paisClinica,

    @NotBlank(message = "CEP É OBRIGATÓRIO")
    @Pattern(regexp = "\\d{8}", message = "CEP DEVE CONTER 8 DÍGITOS")
    String cepClinica,

    @Email(message = "EMAIL INVÁLIDO")
    String emailClinica,

    @Size(max = 20)
    String telefoneClinica,

    @NotBlank(message = "RESPONSÁVEL LEGAL É OBRIGATÓRIO")
    String nomeResponsavelLegalClinica,

    String atividadePrincipalClinica,

    String missaoClinica,

    String numeroAlvaraFuncionamentoClinica,

    String numeroAlvaraSanitario,

    String registroCrmClinica,

    String diretorTecnicoClinica,

    String crmDiretorTecnicoClinica

) {}