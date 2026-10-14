package clinica.sistemaGestao.usuario.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.entitys.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>{
	Optional<Usuario> findByEmailUsuario(String email);
	Optional<Usuario> findByCpfUsuario(String cpf);
}
