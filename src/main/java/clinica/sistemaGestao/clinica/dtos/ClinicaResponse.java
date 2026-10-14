package clinica.sistemaGestao.clinica.dtos;

import java.time.LocalDate;

public record ClinicaResponse(

    Long idClinica,
    String razaoSocial,
    String cnpj,
    String ruaClinica,
    String bairroClinica,
    String cidadeClinica,
    String estadoClinica,
    String paisClinica,
    String cepClinica,
    String emailClinica,
    String telefoneClinica,
    String nomeResponsavelLegalClinica,
    String atividadePrincipalClinica,
    String missaoClinica,
    String numeroAlvaraFuncionamentoClinica,
    String numeroAlvaraSanitario,
    String registroCrmClinica,
    String diretorTecnicoClinica,
    String crmDiretorTecnicoClinica,
    LocalDate dataCadastroClinica,
    Boolean statusClinica

) {}
