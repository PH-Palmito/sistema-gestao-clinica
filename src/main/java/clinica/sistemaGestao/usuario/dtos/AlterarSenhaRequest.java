package clinica.sistemaGestao.usuario.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// usado pelo próprio usuário logado para trocar a senha
public record AlterarSenhaRequest(

    @NotBlank
    String senhaAtual,

    @NotBlank
    @Size(min = 8)
    String novaSenha

) {}
