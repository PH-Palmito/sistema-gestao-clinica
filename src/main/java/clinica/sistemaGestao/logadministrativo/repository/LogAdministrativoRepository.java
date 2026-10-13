package clinica.sistemaGestao.logadministrativo.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import clinica.sistemaGestao.logadministrativo.entitys.LogAdministrativo;


public interface LogAdministrativoRepository
		extends JpaRepository<LogAdministrativo, Long>, JpaSpecificationExecutor<LogAdministrativo> {

	// cada linha retorna [chave, total]
	@Query("select l.acaoLog, count(l) from LogAdministrativo l "
			+ "where l.dataHoraLog >= :inicio and l.dataHoraLog < :fim group by l.acaoLog")
	List<Object[]> contarPorAcao(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);

	@Query("select l.entidadeLog, count(l) from LogAdministrativo l "
			+ "where l.dataHoraLog >= :inicio and l.dataHoraLog < :fim group by l.entidadeLog")
	List<Object[]> contarPorEntidade(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);

	@Query("select l.usuarioExecutante.cpfUsuario, count(l) from LogAdministrativo l "
			+ "where l.dataHoraLog >= :inicio and l.dataHoraLog < :fim group by l.usuarioExecutante.cpfUsuario")
	List<Object[]> contarPorUsuario(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim);
}
