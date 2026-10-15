package clinica.sistemaGestao.usuario.dtos;

import clinica.sistemaGestao.security.annotation.PerfilNome;

// todos os campos são opcionais
public record UsuarioFiltro(

    Boolean ativo,
    PerfilNome perfil,
    Long idClinica,
    Long idSetor,
    // busca parcial por nome ou CPF
    String busca

) {}
