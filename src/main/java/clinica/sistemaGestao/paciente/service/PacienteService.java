package clinica.sistemaGestao.paciente.service;

import java.time.LocalDate;
import java.util.List;
import java.util.ArrayList;
import java.util.Locale;
import org.springframework.data.domain.Sort;
import org.springframework.dao.DataIntegrityViolationException;
import jakarta.persistence.criteria.Predicate;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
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
    private final LogAdministrativoService logs;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public PacienteResponse criar(PacienteRequest dto) {
        String cpf = dto.cpfPaciente().trim();
        if (pacientes.existsByCpfPaciente(cpf)) throw new IllegalArgumentException("CPF JÁ CADASTRADO");
        Paciente paciente = new Paciente();
        preencher(paciente, dto);
        paciente.setDataCadastroPaciente(LocalDate.now());
        paciente.setStatusPaciente(true);
        paciente = salvar(paciente);
        Prontuario prontuario = new Prontuario();
        prontuario.setPaciente(paciente);
        prontuario.setDataCadastroProntuario(LocalDate.now());
        prontuario.setStatusProntuario(true);
        prontuarios.save(prontuario);
        registrar(AcaoAdministrativa.CRIACAO, paciente);
        return PacienteResponse.from(paciente);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<PacienteResponse> listar(Boolean ativo, String busca) {
        return pacientes.findAll((root, query, cb) -> {
            List<Predicate> filtros = new ArrayList<>();
            if (ativo != null) filtros.add(cb.equal(root.get("statusPaciente"), ativo));
            if (busca != null && !busca.isBlank()) {
                String termo = busca.trim().toLowerCase(Locale.ROOT);
                String nome = "%" + termo.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
                Predicate porNome = cb.like(cb.lower(root.get("nomePaciente")), nome, '\\');
                String digitos = termo.replaceAll("\\D", "");
                filtros.add(digitos.isEmpty() ? porNome : cb.or(porNome, cb.like(root.get("cpfPaciente"), "%" + digitos + "%")));
            }
            return cb.and(filtros.toArray(new Predicate[0]));
        }, Sort.by("nomePaciente").and(Sort.by("idPaciente"))).stream().map(PacienteResponse::from).toList();
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    public PacienteResponse buscarPorId(Long id) { return PacienteResponse.from(obter(id)); }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public PacienteResponse atualizar(Long id, PacienteRequest dto) {
        Paciente paciente = obter(id);
        if (pacientes.existsByCpfPacienteAndIdPacienteNot(dto.cpfPaciente(), id)) throw new IllegalArgumentException("CPF JÁ CADASTRADO");
        preencher(paciente, dto);
        paciente = salvar(paciente);
        registrar(AcaoAdministrativa.ATUALIZACAO, paciente);
        return PacienteResponse.from(paciente);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public PacienteResponse inativar(Long id) { return alterarStatus(id, false); }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public PacienteResponse reativar(Long id) { return alterarStatus(id, true); }

    private PacienteResponse alterarStatus(Long id, boolean ativo) {
        Paciente paciente = obter(id);
        if (Boolean.valueOf(ativo).equals(paciente.getStatusPaciente()))
            throw new IllegalArgumentException(ativo ? "PACIENTE JÁ ESTÁ ATIVO" : "PACIENTE JÁ ESTÁ INATIVO");
        paciente.setStatusPaciente(ativo);
        paciente = pacientes.save(paciente);
        registrar(ativo ? AcaoAdministrativa.REATIVACAO : AcaoAdministrativa.INATIVACAO, paciente);
        return PacienteResponse.from(paciente);
    }

    private void preencher(Paciente paciente, PacienteRequest dto) {
        paciente.setNomePaciente(dto.nomePaciente());
        paciente.setCpfPaciente(dto.cpfPaciente());
        paciente.setDataNascimentoPaciente(dto.dataNascimentoPaciente());
        paciente.setTelefonePaciente(dto.telefonePaciente());
        paciente.setEmailPaciente(dto.emailPaciente());
    }

    private Paciente salvar(Paciente paciente) {
        try { return pacientes.saveAndFlush(paciente); }
        catch (DataIntegrityViolationException e) { throw new IllegalArgumentException("NÃO FOI POSSÍVEL SALVAR: CPF JÁ CADASTRADO", e); }
    }

    private void registrar(AcaoAdministrativa acao, Paciente paciente) {
        logs.registrar(acao, "PACIENTE", paciente.getIdPaciente(), "Paciente: " + paciente.getNomePaciente());
    }

    public Paciente obterAtivo(Long id) {
        Paciente paciente = obter(id);
        if (Boolean.FALSE.equals(paciente.getStatusPaciente())) throw new IllegalArgumentException("PACIENTE INATIVO NÃO PODE RECEBER NOVOS AGENDAMENTOS");
        return paciente;
    }

    public Paciente obter(Long id) { return pacientes.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("PACIENTE NÃO ENCONTRADO")); }
}
