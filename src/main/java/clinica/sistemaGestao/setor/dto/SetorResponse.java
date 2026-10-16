package clinica.sistemaGestao.setor.dto;

import java.time.LocalDate;

import clinica.sistemaGestao.domain.entity.Setor;
import clinica.sistemaGestao.domain.entity.Usuario;

public record SetorResponse(
		Long idSetor,
		String nomeSetor,
		String emailSetor,
		String telefoneSetor,
		LocalDate dataCadastroSetor,
		Boolean statusSetor,
		Long idClinica,
		String razaoSocialClinica,
		Long idUsuarioResponsavel,
		String nomeUsuarioResponsavel
	) {

	public static SetorResponse from(Setor setor) {
		Usuario responsavel = setor.getUsuarioResponsavel();
		return new SetorResponse(setor.getIdSetor(), setor.getNomeSetor(), setor.getEmailSetor(),
				setor.getTelefoneSetor(), setor.getDataCadastroSetor(), setor.getStatusSetor(),
				setor.getClinica().getIdClinica(), setor.getClinica().getRazaoSocial(),
				responsavel != null ? responsavel.getIdUsuario() : null,
				responsavel != null ? responsavel.getNomeUsuario() : null);
	}
}
