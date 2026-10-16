package clinica.sistemaGestao.security.dto;

public record LoginRequest(
	    String cpf,
	    String senha
	) {}
