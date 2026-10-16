package clinica.sistemaGestao.setor.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.domain.entity.Setor;

public interface SetorRepository extends JpaRepository<Setor, Long> {
	List<Setor> findByStatusSetor(Boolean status);
	boolean existsByNomeSetorIgnoreCaseAndClinica_IdClinica(String nome, Long idClinica);
	boolean existsByNomeSetorIgnoreCaseAndClinica_IdClinicaAndIdSetorNot(String nome, Long idClinica, Long idSetor);
}
