package clinica.sistemaGestao.usuario.dtos;

import java.util.Set;

import clinica.sistemaGestao.security.annotation.PerfilNome;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

// CPF e senha não são alterados por aqui: o CPF é o login e a senha tem endpoint próprio
public record UsuarioAtualizacaoRequest(

    @NotBlank
    String nomeUsuario,

    @NotBlank
    @Email
    String emailUsuario,

    String telefoneUsuario,

    String funcaoUsuario,

    @NotEmpty
    Set<@NotNull PerfilNome> perfis,

    @NotNull
    Long idClinica,

    Long idSetor,

    @Valid
    ColaboradorRequest colaborador

) {}
