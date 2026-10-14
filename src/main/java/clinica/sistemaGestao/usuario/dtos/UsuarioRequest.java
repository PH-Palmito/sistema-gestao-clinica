package clinica.sistemaGestao.usuario.dtos;

import java.util.Set;

import clinica.sistemaGestao.security.annotation.PerfilNome;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record UsuarioRequest(

    @NotBlank
    String nomeUsuario,

    @NotBlank
    @Pattern(regexp = "\\d{11}")
    String cpfUsuario,

    @NotBlank
    @Email
    String emailUsuario,

    String telefoneUsuario,

    String funcaoUsuario,

    @NotBlank
    @Size(min = 8)
    String senha,

    @NotEmpty
    Set<@NotNull PerfilNome> perfis,

    @NotNull
    Long idClinica,

    Long idSetor,

    @Valid
    ColaboradorRequest colaborador

) {}