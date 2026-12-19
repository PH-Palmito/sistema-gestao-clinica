package clinica.sistemaGestao.usuario.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import clinica.sistemaGestao.domain.entity.Usuario;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>, JpaSpecificationExecutor<Usuario> {
	Optional<Usuario> findByEmailUsuario(String email);
	Optional<Usuario> findByCpfUsuario(String cpf);
	boolean existsByEmailUsuarioIgnoreCase(String email);
	boolean existsByEmailUsuarioIgnoreCaseAndIdUsuarioNot(String email, Long idUsuario);
}
