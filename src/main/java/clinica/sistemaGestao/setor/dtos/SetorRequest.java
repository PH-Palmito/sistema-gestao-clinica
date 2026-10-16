package clinica.sistemaGestao.setor.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SetorRequest(

		@NotBlank(message = "NOME DO SETOR É OBRIGATÓRIO")
		@Size(max = 100)
		String nomeSetor,

		@Email(message = "EMAIL INVÁLIDO")
		String emailSetor,

		@Size(max = 20)
		String telefoneSetor,

		@NotNull(message = "CLÍNICA É OBRIGATÓRIA")
		Long idClinica,

		@NotNull(message = "RESPONSÁVEL É OBRIGATÓRIO")
		Long idUsuarioResponsavel

) {}