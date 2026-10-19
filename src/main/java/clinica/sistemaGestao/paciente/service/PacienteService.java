package clinica.sistemaGestao.paciente.service;

import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.domain.entity.Paciente;
import clinica.sistemaGestao.domain.entity.Prontuario;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.paciente.dtos.PacienteRequest;
import clinica.sistemaGestao.paciente.dtos.PacienteResponse;
import clinica.sistemaGestao.paciente.repository.PacienteRepository;
import clinica.sistemaGestao.prontuario.repository.ProntuarioRepository;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;

@Service
@RequiredArgsConstructor
public class PacienteService {
    private final PacienteRepository pacientes;
    private final ProntuarioRepository prontuarios;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public PacienteResponse criar(PacienteRequest dto) {
        String cpf = dto.cpfPaciente().trim();
        if (pacientes.existsByCpfPaciente(cpf)) throw new IllegalArgumentException("CPF JÁ CADASTRADO");
        Paciente paciente = new Paciente();
        paciente.setNomePaciente(dto.nomePaciente().trim());
        paciente.setCpfPaciente(cpf);
        paciente = pacientes.save(paciente);
        Prontuario prontuario = new Prontuario();
        prontuario.setPaciente(paciente);
        prontuario.setDataCadastroProntuario(LocalDate.now());
        prontuario.setStatusProntuario(true);
        prontuarios.save(prontuario);
        return PacienteResponse.from(paciente);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    public List<PacienteResponse> listar() { return pacientes.findAll().stream().map(PacienteResponse::from).toList(); }

    public Paciente obter(Long id) { return pacientes.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("PACIENTE NÃO ENCONTRADO")); }
}
