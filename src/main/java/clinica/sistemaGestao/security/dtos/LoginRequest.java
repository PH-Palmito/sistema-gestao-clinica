package clinica.sistemaGestao.security.dtos;

public record LoginRequest(
	    String cpf,
	    String senha
	) {}
