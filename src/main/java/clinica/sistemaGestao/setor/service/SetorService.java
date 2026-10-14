package clinica.sistemaGestao.setor.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import clinica.sistemaGestao.entitys.Setor;
import clinica.sistemaGestao.exception.RecursoNaoEncontradoException;
import clinica.sistemaGestao.repository.UsuarioRepository;
import clinica.sistemaGestao.security.annotation.ExigirPerfil;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;
import clinica.sistemaGestao.setor.dtos.SetorRequest;
import clinica.sistemaGestao.setor.dtos.SetorResponse;
import clinica.sistemaGestao.setor.repository.SetorRepository;

@Service
@RequiredArgsConstructor
public class SetorService {

	static final String ENTIDADE = "SETOR";

	private final SetorRepository setorRepository;
	private final ClinicaRepository clinicaRepository;
	private final UsuarioRepository usuarioRepository;
	private final LogAdministrativoService logService;

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public SetorResponse criar(SetorRequest dto) {

		if (setorRepository.existsByNomeSetorIgnoreCaseAndClinica_IdClinica(dto.nomeSetor().trim(), dto.idClinica())) {
			throw new IllegalArgumentException("SETOR JÁ CADASTRADO NESTA CLÍNICA");
		}

		Setor setor = new Setor();
		preencher(setor, dto);
		setor.setDataCadastroSetor(LocalDate.now());
		setor.setStatusSetor(true);
		setor = setorRepository.save(setor);

		logService.registrar(AcaoAdministrativa.CRIACAO, ENTIDADE, setor.getIdSetor(),
				"Setor criado: " + setor.getNomeSetor());

		return SetorResponse.from(setor);
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public List<SetorResponse> listar(Boolean ativo) {
		List<Setor> setores = ativo == null ? setorRepository.findAll() : setorRepository.findByStatusSetor(ativo);
		return setores.stream().map(SetorResponse::from).toList();
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	public SetorResponse buscarPorId(Long id) {
		return SetorResponse.from(obter(id));
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public SetorResponse atualizar(Long id, SetorRequest dto) {

		Setor setor = obter(id);

		if (setorRepository.existsByNomeSetorIgnoreCaseAndClinica_IdClinicaAndIdSetorNot(dto.nomeSetor().trim(),
				dto.idClinica(), id)) {
			throw new IllegalArgumentException("SETOR JÁ CADASTRADO NESTA CLÍNICA");
		}

		preencher(setor, dto);
		setor = setorRepository.save(setor);

		logService.registrar(AcaoAdministrativa.ATUALIZACAO, ENTIDADE, id, "Setor atualizado: " + setor.getNomeSetor());

		return SetorResponse.from(setor);
	}

	// exclusão lógica: usuários e históricos continuam apontando para o setor
	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public SetorResponse inativar(Long id) {
		return alterarStatus(id, false);
	}

	@ExigirPerfil({PerfilNome.ADMINISTRADOR})
	@Transactional
	public SetorResponse reativar(Long id) {
		return alterarStatus(id, true);
	}

	private SetorResponse alterarStatus(Long id, boolean ativo) {

		Setor setor = obter(id);

		if (Boolean.valueOf(ativo).equals(setor.getStatusSetor())) {
			throw new IllegalArgumentException(ativo ? "SETOR JÁ ESTÁ ATIVO" : "SETOR JÁ ESTÁ INATIVO");
		}

		setor.setStatusSetor(ativo);
		setor = setorRepository.save(setor);

		logService.registrar(ativo ? AcaoAdministrativa.REATIVACAO : AcaoAdministrativa.INATIVACAO, ENTIDADE, id,
				(ativo ? "Setor reativado: " : "Setor inativado: ") + setor.getNomeSetor());

		return SetorResponse.from(setor);
	}

	private void preencher(Setor setor, SetorRequest dto) {

		setor.setNomeSetor(dto.nomeSetor().trim());
		setor.setEmailSetor(dto.emailSetor());
		setor.setTelefoneSetor(dto.telefoneSetor());
		setor.setClinica(clinicaRepository.findById(dto.idClinica())
				.orElseThrow(() -> new RecursoNaoEncontradoException("CLÍNICA NÃO ENCONTRADA")));
		setor.setUsuarioResponsavel(dto.idUsuarioResponsavel() == null ? null
				: usuarioRepository.findById(dto.idUsuarioResponsavel())
						.orElseThrow(() -> new RecursoNaoEncontradoException("USUÁRIO RESPONSÁVEL NÃO ENCONTRADO")));
	}

	private Setor obter(Long id) {
		return setorRepository.findById(id)
				.orElseThrow(() -> new RecursoNaoEncontradoException("SETOR NÃO ENCONTRADO"));
	}
}
