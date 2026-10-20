package clinica.sistemaGestao.prontuario.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
import clinica.sistemaGestao.prontuario.dto.*;
import clinica.sistemaGestao.prontuario.repository.ProntuarioRepository;
import clinica.sistemaGestao.atendimento.repository.AtendimentoRepository;
import clinica.sistemaGestao.convenio.repository.ConvenioRepository;
import clinica.sistemaGestao.domain.entity.*;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.security.annotation.*;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProntuarioService {
    private final ProntuarioRepository prontuarios;
    private final AtendimentoRepository atendimentos;
    private final ConvenioRepository convenios;
    private final UsuarioAutenticadoService usuarioAutenticado;
    private final LogAdministrativoService logs;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    public ProntuarioResponse consultar(Long idPaciente) { return ProntuarioResponse.from(obter(idPaciente)); }

    public record ConvenioOpcao(Long idConvenio, String razaoSocialConvenio) {}

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    public List<ConvenioOpcao> conveniosAtivos() {
        return convenios.findByStatusConvenio(true).stream()
            .sorted(java.util.Comparator.comparing(Convenio::getRazaoSocialConvenio))
            .map(c -> new ConvenioOpcao(c.getIdConvenio(), c.getRazaoSocialConvenio())).toList();
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE})
    @Transactional
    public ProntuarioResponse alterarConvenio(Long idPaciente, ConvenioProntuarioRequest dto) {
        Prontuario p = obterParaAtualizar(idPaciente);
        Convenio c = dto.idConvenio() == null ? null : convenios.findById(dto.idConvenio())
            .orElseThrow(() -> new RecursoNaoEncontradoException("CONVÊNIO NÃO ENCONTRADO"));
        if (c != null && !Boolean.TRUE.equals(c.getStatusConvenio())) throw new IllegalArgumentException("SELECIONE UM CONVÊNIO ATIVO");
        p.setConvenio(c);
        logs.registrar(AcaoAdministrativa.ATUALIZACAO, "PRONTUARIO", p.getIdProntuario(), c == null ? "Convênio removido do prontuário" : "Convênio vinculado: " + c.getRazaoSocialConvenio());
        return ProntuarioResponse.from(prontuarios.save(p));
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR})
    @Transactional
    public ProntuarioResponse inativar(Long idPaciente, InativarProntuarioRequest dto) {
        Prontuario p = obterParaAtualizar(idPaciente);
        if (!Boolean.TRUE.equals(p.getStatusProntuario())) throw new IllegalArgumentException("PRONTUÁRIO JÁ ESTÁ INATIVO");
        if (atendimentos.existsByProntuario_IdProntuarioAndStatusAtendimentoTrue(p.getIdProntuario()))
            throw new IllegalArgumentException("FINALIZE OS ATENDIMENTOS EM ANDAMENTO ANTES DE INATIVAR O PRONTUÁRIO");
        p.setStatusProntuario(false);
        p.setMotivoInativacaoProntuario(dto.motivo());
        p.setDataInativacaoProntuario(LocalDateTime.now());
        logs.registrar(AcaoAdministrativa.INATIVACAO, "PRONTUARIO", p.getIdProntuario(), "Prontuário inativado: " + dto.motivo());
        return ProntuarioResponse.from(prontuarios.save(p));
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR})
    @Transactional
    public ProntuarioResponse reativar(Long idPaciente) {
        Prontuario p = obterParaAtualizar(idPaciente);
        if (Boolean.TRUE.equals(p.getStatusProntuario())) throw new IllegalArgumentException("PRONTUÁRIO JÁ ESTÁ ATIVO");
        p.setStatusProntuario(true);
        p.setMotivoInativacaoProntuario(null);
        p.setDataInativacaoProntuario(null);
        logs.registrar(AcaoAdministrativa.REATIVACAO, "PRONTUARIO", p.getIdProntuario(), "Prontuário reativado");
        return ProntuarioResponse.from(prontuarios.save(p));
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR})
    public Page<clinica.sistemaGestao.atendimento.dtos.AtendimentoResponse> historico(Long idPaciente, int pagina) {
        if (pagina < 0) throw new IllegalArgumentException("PÁGINA INVÁLIDA");
        Prontuario p = obter(idPaciente);
        Usuario u = usuarioAutenticado.obterUsuario();
        Pageable pageable = PageRequest.of(pagina, 10, Sort.by(Sort.Direction.DESC, "inicioAtendimento", "idAtendimento"));
        Page<Atendimento> resultado = administrador(u)
            ? atendimentos.findByProntuario_IdProntuario(p.getIdProntuario(), pageable)
            : atendimentos.findByProntuario_IdProntuarioAndColaborador_IdUsuario(p.getIdProntuario(), u.getIdUsuario(), pageable);
        return resultado.map(clinica.sistemaGestao.atendimento.dtos.AtendimentoResponse::from);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.COLABORADOR})
    public AtendimentoProntuarioResponse detalhe(Long idPaciente, Long idAtendimento) {
        Prontuario p = obter(idPaciente);
        Atendimento a = atendimentos.findByIdAtendimentoAndProntuario_IdProntuario(idAtendimento, p.getIdProntuario())
            .orElseThrow(() -> new RecursoNaoEncontradoException("ATENDIMENTO NÃO ENCONTRADO NESTE PRONTUÁRIO"));
        Usuario u = usuarioAutenticado.obterUsuario();
        if (!administrador(u) && !u.getIdUsuario().equals(a.getColaborador().getIdUsuario()))
            throw new RecursoNaoEncontradoException("ATENDIMENTO NÃO ENCONTRADO NESTE PRONTUÁRIO");
        return AtendimentoProntuarioResponse.from(a);
    }

    private boolean administrador(Usuario u) { return u.getPerfis().stream().anyMatch(p -> "ADMINISTRADOR".equals(p.getNomePerfil())); }
    private Prontuario obter(Long idPaciente) { return prontuarios.findByPaciente_IdPaciente(idPaciente)
        .orElseThrow(() -> new RecursoNaoEncontradoException("PRONTUÁRIO NÃO ENCONTRADO PARA ESTE PACIENTE")); }
    private Prontuario obterParaAtualizar(Long idPaciente) { return prontuarios.buscarPorPacienteParaAtualizar(idPaciente)
        .orElseThrow(() -> new RecursoNaoEncontradoException("PRONTUÁRIO NÃO ENCONTRADO PARA ESTE PACIENTE")); }
}
