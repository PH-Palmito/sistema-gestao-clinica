package clinica.sistemaGestao.convenio.dto;

import java.time.LocalDate;

import clinica.sistemaGestao.domain.entity.Convenio;

public record ConvenioResponse(
		Long idConvenio,
		String razaoSocialConvenio,
		String nomeFantasiaConvenio,
		String registroAnsConvenio,
		String cnpjConvenio,
		String inscricaoMunicipalConvenio,
		String codigoPrestadoraConvenio,
		String emailConvenio,
		String telefoneConvenio,
		LocalDate dataCadastroConvenio,
		Boolean statusConvenio
	) {

	public static ConvenioResponse from(Convenio c) {
		return new ConvenioResponse(c.getIdConvenio(), c.getRazaoSocialConvenio(), c.getNomeFantasiaConvenio(),
				c.getRegistroAnsConvenio(), c.getCnpjConvenio(), c.getInscricaoMunicipalConvenio(),
				c.getCodigoPrestadoraConvenio(), c.getEmailConvenio(), c.getTelefoneConvenio(),
				c.getDataCadastroConvenio(), c.getStatusConvenio());
	}
}
