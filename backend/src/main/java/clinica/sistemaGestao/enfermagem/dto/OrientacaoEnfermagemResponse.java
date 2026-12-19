package clinica.sistemaGestao.enfermagem.dto;

import java.time.LocalDateTime;

import clinica.sistemaGestao.domain.entity.Atendimento;
import clinica.sistemaGestao.domain.entity.OrientacaoEnfermagem;
import clinica.sistemaGestao.domain.entity.TipoOrientacaoEnfermagem;

public record OrientacaoEnfermagemResponse(

    Long idOrientacaoEnfermagem,
    TipoOrientacaoEnfermagem tipoOrientacao,
    String descricaoOrientacao,
    LocalDateTime dataHoraOrientacao,
    LocalDateTime dataAtualizacaoOrientacao,
    Boolean statusOrientacao,
    Long idPaciente,
    String nomePaciente,
    Long idProntuario,
    Long idAtendimento,
    Long idColaborador,
    String nomeColaborador,
    String numeroConselhoColaborador

) {

	public static OrientacaoEnfermagemResponse from(OrientacaoEnfermagem o) {
		Atendimento atendimento = o.getAtendimento();
		return new OrientacaoEnfermagemResponse(o.getIdOrientacaoEnfermagem(), o.getTipoOrientacao(),
				o.getDescricaoOrientacao(), o.getDataHoraOrientacao(), o.getDataAtualizacaoOrientacao(),
				o.getStatusOrientacao(), o.getPaciente().getIdPaciente(), o.getPaciente().getNomePaciente(),
				o.getProntuario().getIdProntuario(), atendimento != null ? atendimento.getIdAtendimento() : null,
				o.getColaborador().getIdUsuario(), o.getColaborador().getNomeUsuario(),
				o.getColaborador().getNumeroConselho());
	}
}
