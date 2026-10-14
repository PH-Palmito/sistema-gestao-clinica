package clinica.sistemaGestao.convenio.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.Convenio;
import clinica.sistemaGestao.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.convenio.dtos.ConvenioRequest;
import clinica.sistemaGestao.convenio.dtos.ConvenioResponse;
import clinica.sistemaGestao.convenio.repository.ConvenioRepository;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;

@Service
@RequiredArgsConstructor
public class ConvenioService {

	static final String ENTIDADE = "CONVENIO";

	private final ConvenioRepository convenioRepository;
	private final LogAdministrativoService logService;

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ConvenioResponse cadastrar(ConvenioRequest dto) {

		String cnpj = somenteDigitos(dto.cnpjConvenio());

		if (convenioRepository.existsByCnpjConvenio(cnpj)) {
			throw new IllegalArgumentException("CNPJ JÁ CADASTRADO");
		}
		if (convenioRepository.existsByRegistroAnsConvenio(dto.registroAnsConvenio())) {
			throw new IllegalArgumentException("REGISTRO ANS JÁ CADASTRADO");
		}

		Convenio convenio = new Convenio();
		preencher(convenio, dto, cnpj);
		convenio.setDataCadastroConvenio(LocalDate.now());
		convenio.setStatusConvenio(true);
		convenio = convenioRepository.save(convenio);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, convenio.getIdConvenio(),
				"Convênio cadastrado: " + convenio.getRazaoSocialConvenio() + " (CNPJ " + cnpj + ")");

		return ConvenioResponse.from(convenio);
	}

	// atendentes também consultam convênios no atendimento ao paciente
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public List<ConvenioResponse> listar(Boolean ativo) {
		List<Convenio> convenios = ativo == null ? convenioRepository.findAll()
				: convenioRepository.findByStatusConvenio(ativo);
		return convenios.stream().map(ConvenioResponse::from).toList();
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public ConvenioResponse buscarPorId(Long id) {
		return ConvenioResponse.from(obter(id));
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ConvenioResponse atualizar(Long id, ConvenioRequest dto) {

		Convenio convenio = obter(id);
		String cnpj = somenteDigitos(dto.cnpjConvenio());

		if (convenioRepository.existsByCnpjConvenioAndIdConvenioNot(cnpj, id)) {
			throw new IllegalArgumentException("CNPJ JÁ CADASTRADO");
		}
		if (convenioRepository.existsByRegistroAnsConvenioAndIdConvenioNot(dto.registroAnsConvenio(), id)) {
			throw new IllegalArgumentException("REGISTRO ANS JÁ CADASTRADO");
		}

		preencher(convenio, dto, cnpj);
		convenio = convenioRepository.save(convenio);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id,
				"Convênio atualizado: " + convenio.getRazaoSocialConvenio());

		return ConvenioResponse.from(convenio);
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ConvenioResponse inativar(Long id) {
		return alterarStatus(id, false);
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ConvenioResponse reativar(Long id) {
		return alterarStatus(id, true);
	}

	private ConvenioResponse alterarStatus(Long id, boolean ativo) {

		Convenio convenio = obter(id);

		if (Boolean.valueOf(ativo).equals(convenio.getStatusConvenio())) {
			throw new IllegalArgumentException(ativo ? "CONVÊNIO JÁ ESTÁ ATIVO" : "CONVÊNIO JÁ ESTÁ INATIVO");
		}

		convenio.setStatusConvenio(ativo);
		convenio = convenioRepository.save(convenio);

		logService.registrar(ativo ? AcaoAdministrativa.REATIVACAO : AcaoAdministrativa.INATIVACAO, ENTIDADE, id,
				(ativo ? "Convênio reativado: " : "Convênio inativado: ") + convenio.getRazaoSocialConvenio());

		return ConvenioResponse.from(convenio);
	}

	private void preencher(Convenio convenio, ConvenioRequest dto, String cnpj) {
		convenio.setRazaoSocialConvenio(dto.razaoSocialConvenio().trim());
		convenio.setNomeFantasiaConvenio(dto.nomeFantasiaConvenio());
		convenio.setRegistroAnsConvenio(dto.registroAnsConvenio());
		convenio.setCnpjConvenio(cnpj);
		convenio.setInscricaoMunicipalConvenio(dto.inscricaoMunicipalConvenio());
		convenio.setCodigoPrestadoraConvenio(dto.codigoPrestadoraConvenio());
		convenio.setEmailConvenio(dto.emailConvenio());
		convenio.setTelefoneConvenio(dto.telefoneConvenio());
	}

	// CNPJ é armazenado só com dígitos, aceitando entrada formatada
	private String somenteDigitos(String valor) {
		return valor.replaceAll("\\D", "");
	}

	private Convenio obter(Long id) {
		return convenioRepository.findById(id)
				.orElseThrow(() -> new RecursoNaoEncontradoException("CONVÊNIO NÃO ENCONTRADO"));
	}
}
