package clinica.sistemaGestao.medicamento.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.domain.entity.Medicamento;
import clinica.sistemaGestao.domain.entity.MovimentacaoEstoque;
import clinica.sistemaGestao.domain.entity.TipoMovimentacao;
import clinica.sistemaGestao.medicamento.dto.*;
import clinica.sistemaGestao.medicamento.repository.*;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;

@Service @RequiredArgsConstructor
public class MedicamentoService {
    private static final String ENTIDADE = "MEDICAMENTO";
    private final MedicamentoRepository medicamentos;
    private final TipoMovimentacaoRepository tipos;
    private final MovimentacaoEstoqueRepository movimentacoes;
    private final UsuarioAutenticadoService usuario;
    private final LogAdministrativoService logs;

    @ExigirPerfil({PerfilNome.ADMINISTRADOR}) @Transactional
    public MedicamentoResponse cadastrar(MedicamentoRequest dto) {
        if (medicamentos.existsByNomeMedicamentoIgnoreCaseAndDosagemMedicamento(dto.nomeMedicamento().trim(), dto.dosagemMedicamento().trim()))
            throw new IllegalArgumentException("MEDICAMENTO JÁ CADASTRADO COM ESSA DOSAGEM");
        Medicamento m = new Medicamento(); preencher(m, dto); m.setCadastroMedicamento(LocalDate.now()); m.setStatusMedicamento(true);
        m = medicamentos.save(m);
        logs.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, m.getIdMedicamento(), "Medicamento cadastrado: " + m.getNomeMedicamento());
        return MedicamentoResponse.from(m);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR, PerfilNome.ATENDENTE, PerfilNome.COLABORADOR})
    public List<MedicamentoResponse> listar(Boolean ativo) {
        return (ativo == null ? medicamentos.findAll() : medicamentos.findByStatusMedicamento(ativo)).stream().map(MedicamentoResponse::from).toList();
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR}) @Transactional
    public MedicamentoResponse atualizar(Long id, MedicamentoRequest dto) {
        Medicamento m = obter(id); preencher(m, dto); m = medicamentos.save(m);
        logs.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id, "Medicamento atualizado: " + m.getNomeMedicamento());
        return MedicamentoResponse.from(m);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR}) @Transactional
    public MedicamentoResponse alterarStatus(Long id, boolean ativo) {
        Medicamento m = obter(id); m.setStatusMedicamento(ativo); m = medicamentos.save(m);
        logs.registrar(ativo ? AcaoAdministrativa.REATIVACAO : AcaoAdministrativa.INATIVACAO, ENTIDADE, id, (ativo ? "Medicamento reativado: " : "Medicamento inativado: ") + m.getNomeMedicamento());
        return MedicamentoResponse.from(m);
    }

    @ExigirPerfil({PerfilNome.ADMINISTRADOR}) @Transactional
    public MedicamentoResponse movimentar(Long id, MovimentacaoEstoqueRequest dto) {
        Medicamento m = obter(id); String tipoNome = dto.tipo().trim().toUpperCase();
        if (!tipoNome.equals("ENTRADA") && !tipoNome.equals("SAIDA")) throw new IllegalArgumentException("TIPO DE MOVIMENTAÇÃO INVÁLIDO");
        int novo = tipoNome.equals("ENTRADA") ? m.getEstoqueMedicamento() + dto.quantidade() : m.getEstoqueMedicamento() - dto.quantidade();
        if (novo < 0) throw new IllegalArgumentException("ESTOQUE INSUFICIENTE");
        TipoMovimentacao tipo = tipos.findByNomeTipoMovimentacao(tipoNome).orElseGet(() -> { TipoMovimentacao t = new TipoMovimentacao(); t.setNomeTipoMovimentacao(tipoNome); return tipos.save(t); });
        MovimentacaoEstoque mov = new MovimentacaoEstoque(); mov.setQuantidadeMovimentacao(dto.quantidade()); mov.setTipoMovimentacao(tipo); mov.setDataHoraMovimentacao(LocalDateTime.now()); mov.setObservacaoMovimentacao(dto.observacao()); mov.setMedicamento(m); mov.setUsuarioExecutante(usuario.obterUsuario());
        movimentacoes.save(mov);
        m.setEstoqueMedicamento(novo); medicamentos.save(m);
        logs.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id, "Estoque " + tipoNome.toLowerCase() + ": " + dto.quantidade());
        return MedicamentoResponse.from(m);
    }

    private Medicamento obter(Long id) { return medicamentos.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("MEDICAMENTO NÃO ENCONTRADO")); }
    private void preencher(Medicamento m, MedicamentoRequest d) { m.setNomeMedicamento(d.nomeMedicamento().trim()); m.setEstoqueMedicamento(d.estoqueMedicamento()); m.setDosagemMedicamento(d.dosagemMedicamento().trim()); m.setValidadeMedicamento(d.validadeMedicamento()); m.setFabricanteMedicamento(d.fabricanteMedicamento().trim()); }
}
