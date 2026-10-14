package clinica.sistemaGestao.security.dtos;

import java.util.Set;

import clinica.sistemaGestao.entitys.Perfil;
import clinica.sistemaGestao.entitys.Setor;

public record UsuarioDTO(String nome,String cpf,String email,String telefone, String funcao,Set<Perfil> perfis, Setor setor) {
	
}
