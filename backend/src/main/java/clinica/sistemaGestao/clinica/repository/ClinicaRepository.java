package clinica.sistemaGestao.clinica.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.domain.entity.Clinica;

public interface ClinicaRepository extends JpaRepository<Clinica, Long> {

	boolean existsByCnpj(String trim);

	List<Clinica> findByStatusClinica(Boolean ativo);

	boolean existsByCnpjAndIdClinicaNot(String trim, Long id);
}
