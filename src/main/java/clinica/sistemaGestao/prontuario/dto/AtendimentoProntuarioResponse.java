package clinica.sistemaGestao.prontuario.dto;

import clinica.sistemaGestao.atendimento.dtos.AtendimentoResponse;
import clinica.sistemaGestao.domain.entity.Atendimento;

public record AtendimentoProntuarioResponse(AtendimentoResponse atendimento, String classificacao, String tratamento) {
    public static AtendimentoProntuarioResponse from(Atendimento a) {
        return new AtendimentoProntuarioResponse(AtendimentoResponse.from(a),
                a.getClassificacao() == null ? null : a.getClassificacao().getNomeClassificacao(),
                a.getPrescricao() == null ? null : a.getPrescricao().getTratamentoPrescricao());
    }
}
