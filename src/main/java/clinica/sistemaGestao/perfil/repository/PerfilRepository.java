package clinica.sistemaGestao.perfil.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.entitys.Perfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;

public interface PerfilRepository extends JpaRepository<Perfil, Long> {
	Optional<Perfil> findByNomePerfil(PerfilNome nomePerfil);
}
