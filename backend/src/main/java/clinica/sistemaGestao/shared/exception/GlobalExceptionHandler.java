package clinica.sistemaGestao.shared.exception;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(RecursoNaoEncontradoException.class)
	public ResponseEntity<ErroResponse> naoEncontrado(RecursoNaoEncontradoException e) {
		return resposta(HttpStatus.NOT_FOUND, e.getMessage());
	}

	@ExceptionHandler(IllegalArgumentException.class)
	public ResponseEntity<ErroResponse> regraNegocio(IllegalArgumentException e) {
		return resposta(HttpStatus.BAD_REQUEST, e.getMessage());
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErroResponse> validacao(MethodArgumentNotValidException e) {
		Map<String, String> campos = new LinkedHashMap<>();
		e.getBindingResult().getFieldErrors()
				.forEach(erro -> campos.putIfAbsent(erro.getField(), erro.getDefaultMessage()));

		return ResponseEntity.badRequest().body(new ErroResponse(LocalDateTime.now(),
				HttpStatus.BAD_REQUEST.value(), "DADOS INVÁLIDOS", campos));
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ErroResponse> semPermissao(AccessDeniedException e) {
		return resposta(HttpStatus.FORBIDDEN, e.getMessage());
	}

	@ExceptionHandler(AuthenticationCredentialsNotFoundException.class)
	public ResponseEntity<ErroResponse> naoAutenticado(AuthenticationCredentialsNotFoundException e) {
		return resposta(HttpStatus.UNAUTHORIZED, e.getMessage());
	}

	private ResponseEntity<ErroResponse> resposta(HttpStatus status, String mensagem) {
		return ResponseEntity.status(status).body(new ErroResponse(status.value(), mensagem));
	}
}
