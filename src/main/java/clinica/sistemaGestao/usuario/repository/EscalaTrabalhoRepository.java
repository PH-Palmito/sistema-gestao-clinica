package clinica.sistemaGestao.usuario.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.domain.entity.DiaSemana;
import clinica.sistemaGestao.domain.entity.EscalaTrabalho;

public interface EscalaTrabalhoRepository extends JpaRepository<EscalaTrabalho, Long> {
	List<EscalaTrabalho> findByColaborador_IdUsuario(Long idColaborador);
	List<EscalaTrabalho> findByColaborador_IdUsuarioAndDiaSemanaEscala(Long idColaborador, DiaSemana diaSemana);
	boolean existsByColaborador_IdUsuario(Long idColaborador);
}
