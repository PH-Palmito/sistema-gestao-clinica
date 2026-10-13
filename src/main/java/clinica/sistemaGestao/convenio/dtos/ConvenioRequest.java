package clinica.sistemaGestao.convenio.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ConvenioRequest(
		@NotBlank(message = "RAZÃO SOCIAL É OBRIGATÓRIA") @Size(max = 150) String razaoSocialConvenio,
		@Size(max = 150) String nomeFantasiaConvenio,
		@NotBlank(message = "REGISTRO ANS É OBRIGATÓRIO")
		@Pattern(regexp = "\\d{6}", message = "REGISTRO ANS DEVE TER 6 DÍGITOS") String registroAnsConvenio,
		@NotBlank(message = "CNPJ É OBRIGATÓRIO")
		@Pattern(regexp = "\\d{2}\\.?\\d{3}\\.?\\d{3}/?\\d{4}-?\\d{2}", message = "CNPJ INVÁLIDO") String cnpjConvenio,
		@Size(max = 30) String inscricaoMunicipalConvenio,
		@Size(max = 30) String codigoPrestadoraConvenio,
		@Email(message = "EMAIL INVÁLIDO") String emailConvenio,
		@Size(max = 20) String telefoneConvenio
	) {}
