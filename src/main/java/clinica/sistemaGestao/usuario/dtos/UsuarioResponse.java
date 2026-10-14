package clinica.sistemaGestao.usuario.dtos;

import java.util.Set;

import clinica.sistemaGestao.security.annotation.PerfilNome;

public record UsuarioResponse(

    Long idUsuario,
    String nomeUsuario,
    String cpfUsuario,
    String emailUsuario,
    Boolean statusUsuario,
    Long idClinica,
    Long idSetor,
    Set<PerfilNome> perfis

) {}