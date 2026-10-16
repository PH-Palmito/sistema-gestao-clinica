package clinica.sistemaGestao.security.dto;

import java.util.Set;

import clinica.sistemaGestao.domain.entity.Perfil;
import clinica.sistemaGestao.domain.entity.Setor;

public record UsuarioDTO(String nome,String cpf,String email,String telefone, String funcao,Set<Perfil> perfis, Setor setor) {
	
}
