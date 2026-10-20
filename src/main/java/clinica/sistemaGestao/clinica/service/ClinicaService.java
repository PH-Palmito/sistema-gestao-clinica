package clinica.sistemaGestao.clinica.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import clinica.sistemaGestao.auditoria.entity.AcaoAdministrativa;
import clinica.sistemaGestao.auditoria.service.LogAdministrativoService;
import clinica.sistemaGestao.clinica.dto.ClinicaRequest;
import clinica.sistemaGestao.clinica.dto.ClinicaResponse;
import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.domain.entity.Clinica;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.shared.exception.RecursoNaoEncontradoException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClinicaService {

	static final String ENTIDADE = "CLINICA";

	private final ClinicaRepository clinicaRepository;
	private final LogAdministrativoService logService;

	// CADASTRAR CLÍNICA
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ClinicaResponse criar(ClinicaRequest dto) {

		if (clinicaRepository.existsByCnpj(dto.cnpj().trim())) {
			throw new IllegalArgumentException("CNPJ JÁ CADASTRADO");
		}

		Clinica clinica = new Clinica();

		preencher(clinica, dto);

		clinica.setDataCadastroClinica(LocalDate.now());
		clinica.setStatusClinica(true);

		clinica = clinicaRepository.save(clinica);

		logService.registrar(
				AcaoAdministrativa.CRIACAO,
				ENTIDADE,
				clinica.getIdClinica(),
				"Clínica criada: " + clinica.getRazaoSocial());

		return toResponse(clinica);
	}

	// LISTAR CLÍNICAS
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public List<ClinicaResponse> listar(Boolean ativo) {

		List<Clinica> clinicas = ativo == null
				? clinicaRepository.findAll()
				: clinicaRepository.findByStatusClinica(ativo);

		return clinicas.stream()
				.map(this::toResponse)
				.toList();
	}

	// BUSCAR CLÍNICA POR ID
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public ClinicaResponse buscarPorId(Long id) {

		return toResponse(obter(id));
	}

	// ATUALIZAR CLÍNICA
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ClinicaResponse atualizar(Long id, ClinicaRequest dto) {

		Clinica clinica = obter(id);

		if (clinicaRepository.existsByCnpjAndIdClinicaNot(
				dto.cnpj().trim(),
				id)) {

			throw new IllegalArgumentException(
					"CNPJ JÁ CADASTRADO EM OUTRA CLÍNICA");
		}

		preencher(clinica, dto);

		clinica = clinicaRepository.save(clinica);

		logService.registrar(
				AcaoAdministrativa.ATUALIZACAO,
				ENTIDADE,
				id,
				"Clínica atualizada: " + clinica.getRazaoSocial());

		return toResponse(clinica);
	}

	// INATIVAR CLÍNICA
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ClinicaResponse inativar(Long id, String motivo) {

		if (motivo == null || motivo.isBlank()) {
			throw new IllegalArgumentException(
					"MOTIVO DA INATIVAÇÃO É OBRIGATÓRIO");
		}

		Clinica clinica = obter(id);

		if (Boolean.FALSE.equals(clinica.getStatusClinica())) {
			throw new IllegalArgumentException(
					"CLÍNICA JÁ ESTÁ INATIVA");
		}

		String motivoTratado = motivo.trim();

		clinica.setStatusClinica(false);
		clinica.setMotivoInativacao(motivoTratado);

		clinica = clinicaRepository.save(clinica);

		logService.registrar(
				AcaoAdministrativa.INATIVACAO,
				ENTIDADE,
				id,
				"Clínica inativada: "
						+ clinica.getRazaoSocial()
						+ ". Motivo: "
						+ motivoTratado);

		return toResponse(clinica);
	}

	// REATIVAR CLÍNICA
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public ClinicaResponse reativar(Long id) {

		Clinica clinica = obter(id);

		if (Boolean.TRUE.equals(clinica.getStatusClinica())) {
			throw new IllegalArgumentException(
					"CLÍNICA JÁ ESTÁ ATIVA");
		}

		clinica.setStatusClinica(true);
		clinica.setMotivoInativacao(null);

		clinica = clinicaRepository.save(clinica);

		logService.registrar(
				AcaoAdministrativa.REATIVACAO,
				ENTIDADE,
				id,
				"Clínica reativada: "
						+ clinica.getRazaoSocial());

		return toResponse(clinica);
	}

	// PREENCHER DADOS DA CLÍNICA
	private void preencher(
			Clinica clinica,
			ClinicaRequest dto) {

		clinica.setRazaoSocial(dto.razaoSocial().trim());
		clinica.setNomeFantasia(dto.nomeFantasia().trim());
		clinica.setCnpj(dto.cnpj().trim());

		clinica.setRuaClinica(dto.ruaClinica());
		clinica.setBairroClinica(dto.bairroClinica());
		clinica.setCidadeClinica(dto.cidadeClinica());
		clinica.setEstadoClinica(dto.estadoClinica());
		clinica.setPaisClinica(dto.paisClinica());
		clinica.setCepClinica(dto.cepClinica());

		clinica.setEmailClinica(dto.emailClinica());
		clinica.setTelefoneClinica(dto.telefoneClinica());

		clinica.setNomeResponsavelLegalClinica(
				dto.nomeResponsavelLegalClinica());

		clinica.setAtividadePrincipalClinica(
				dto.atividadePrincipalClinica());

		clinica.setMissaoClinica(
				dto.missaoClinica());

		clinica.setNumeroAlvaraFuncionamentoClinica(
				dto.numeroAlvaraFuncionamentoClinica());

		clinica.setNumeroAlvaraSanitario(
				dto.numeroAlvaraSanitario());

		clinica.setRegistroCrmClinica(
				dto.registroCrmClinica());

		clinica.setDiretorTecnicoClinica(
				dto.diretorTecnicoClinica());

		clinica.setCrmDiretorTecnicoClinica(
				dto.crmDiretorTecnicoClinica());
	}

	// BUSCAR ENTIDADE
	private Clinica obter(Long id) {

		return clinicaRepository.findById(id)
				.orElseThrow(() ->
						new RecursoNaoEncontradoException(
								"CLÍNICA NÃO ENCONTRADA"));
	}

	// CONVERTER ENTITY PARA RESPONSE
	private ClinicaResponse toResponse(Clinica clinica) {

		return new ClinicaResponse(
				clinica.getIdClinica(),
				clinica.getRazaoSocial(),
				clinica.getNomeFantasia(),
				clinica.getCnpj(),
				clinica.getRuaClinica(),
				clinica.getBairroClinica(),
				clinica.getCidadeClinica(),
				clinica.getEstadoClinica(),
				clinica.getPaisClinica(),
				clinica.getCepClinica(),
				clinica.getEmailClinica(),
				clinica.getTelefoneClinica(),
				clinica.getNomeResponsavelLegalClinica(),
				clinica.getAtividadePrincipalClinica(),
				clinica.getMissaoClinica(),
				clinica.getNumeroAlvaraFuncionamentoClinica(),
				clinica.getNumeroAlvaraSanitario(),
				clinica.getRegistroCrmClinica(),
				clinica.getDiretorTecnicoClinica(),
				clinica.getCrmDiretorTecnicoClinica(),
				clinica.getDataCadastroClinica(),
				clinica.getStatusClinica(),
				clinica.getMotivoInativacao()
		);
	}
}