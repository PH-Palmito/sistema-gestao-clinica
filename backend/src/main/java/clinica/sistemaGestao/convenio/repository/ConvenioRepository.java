package clinica.sistemaGestao.convenio.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.domain.entity.Convenio;

public interface ConvenioRepository extends JpaRepository<Convenio, Long> {
	List<Convenio> findByStatusConvenio(Boolean status);
	boolean existsByCnpjConvenio(String cnpj);
	boolean existsByCnpjConvenioAndIdConvenioNot(String cnpj, Long idConvenio);
	boolean existsByRegistroAnsConvenio(String registroAns);
	boolean existsByRegistroAnsConvenioAndIdConvenioNot(String registroAns, Long idConvenio);
}
