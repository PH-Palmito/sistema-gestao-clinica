package clinica.sistemaGestao.clinica.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import clinica.sistemaGestao.entitys.Clinica;

public interface ClinicaRepository extends JpaRepository<Clinica, Long> {
}
