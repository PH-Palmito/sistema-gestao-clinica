package clinica.sistemaGestao.usuario.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// usado pelo administrador para definir uma nova senha para outro usuário
public record RedefinirSenhaRequest(

    @NotBlank
    @Size(min = 8)
    String novaSenha

) {}
