package clinica.sistemaGestao.perfil.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.domain.entity.Perfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;

public interface PerfilRepository extends JpaRepository<Perfil, Long> {

	// nomePerfil é String na entidade, então a busca é feita pelo nome do enum
	Optional<Perfil> findByNomePerfil(String nomePerfil);

	default Optional<Perfil> findByNomePerfil(PerfilNome nomePerfil) {
		return findByNomePerfil(nomePerfil.name());
	}
}
