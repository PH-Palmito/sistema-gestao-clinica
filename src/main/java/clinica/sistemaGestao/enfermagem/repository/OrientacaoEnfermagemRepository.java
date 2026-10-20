package clinica.sistemaGestao.enfermagem.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import clinica.sistemaGestao.domain.entity.OrientacaoEnfermagem;

public interface OrientacaoEnfermagemRepository
		extends JpaRepository<OrientacaoEnfermagem, Long>, JpaSpecificationExecutor<OrientacaoEnfermagem> {
}
