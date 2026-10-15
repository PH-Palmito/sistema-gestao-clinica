package teste;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import clinica.sistemaGestao.clinica.repository.ClinicaRepository;
import clinica.sistemaGestao.entitys.Clinica;
import clinica.sistemaGestao.entitys.Perfil;
import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.logadministrativo.entitys.AcaoAdministrativa;
import clinica.sistemaGestao.logadministrativo.service.LogAdministrativoService;
import clinica.sistemaGestao.perfil.repository.PerfilRepository;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.security.service.UsuarioAutenticadoService;
import clinica.sistemaGestao.setor.repository.SetorRepository;
import clinica.sistemaGestao.usuario.dtos.RedefinirSenhaRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioAtualizacaoRequest;
import clinica.sistemaGestao.usuario.dtos.UsuarioResponse;
import clinica.sistemaGestao.usuario.factory.UsuarioFactory;
import clinica.sistemaGestao.usuario.repository.UsuarioRepository;
import clinica.sistemaGestao.usuario.service.UsuarioService;

@ExtendWith(MockitoExtension.class)
public class UsuarioServiceTest {

	@Mock
	private UsuarioRepository repository;

	@Mock
	private PerfilRepository perfilRepository;

	@Mock
	private ClinicaRepository clinicaRepository;

	@Mock
	private SetorRepository setorRepository;

	@Mock
	private UsuarioFactory usuarioFactory;

	@Mock
	private PasswordEncoder passwordEncoder;

	@Mock
	private LogAdministrativoService logService;

	@Mock
	private UsuarioAutenticadoService usuarioAutenticadoService;

	@InjectMocks
	private UsuarioService usuarioService;

	private Clinica clinica() {
		Clinica clinica = new Clinica();
		clinica.setIdClinica(1L);
		clinica.setStatusClinica(true);
		return clinica;
	}

	private Perfil perfil(PerfilNome nome) {
		Perfil perfil = new Perfil();
		perfil.setNomePerfil(nome.name());
		return perfil;
	}

	private Usuario usuario(Long id, PerfilNome perfil) {
		Usuario usuario = new Usuario();
		usuario.setIdUsuario(id);
		usuario.setNomeUsuario("MARIA");
		usuario.setCpfUsuario("12345678901");
		usuario.setStatusUsuario(true);
		usuario.setClinica(clinica());
		usuario.setPerfis(new HashSet<>(Set.of(perfil(perfil))));
		return usuario;
	}

	private UsuarioAtualizacaoRequest atualizacao(PerfilNome... perfis) {
		return new UsuarioAtualizacaoRequest(" MARIA SOUZA ", "maria@clinica.com", "71999990000", "RECEPCIONISTA",
				Set.of(perfis), 1L, null, null);
	}

	@Test
	void deveAtualizarDadosDoUsuarioERegistrarLog() {

		Usuario admin = usuario(1L, PerfilNome.ADMINISTRADOR);
		Usuario maria = usuario(2L, PerfilNome.ATENDENTE);

		when(repository.findById(2L)).thenReturn(Optional.of(maria));
		when(repository.existsByEmailUsuarioIgnoreCaseAndIdUsuarioNot("maria@clinica.com", 2L)).thenReturn(false);
		when(usuarioAutenticadoService.obterUsuario()).thenReturn(admin);
		when(clinicaRepository.findById(1L)).thenReturn(Optional.of(clinica()));
		when(perfilRepository.findByNomePerfil(PerfilNome.ATENDENTE))
				.thenReturn(Optional.of(perfil(PerfilNome.ATENDENTE)));
		when(repository.save(any(Usuario.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UsuarioResponse resposta = usuarioService.atualizar(2L, atualizacao(PerfilNome.ATENDENTE));

		assertEquals("MARIA SOUZA", resposta.nomeUsuario());
		assertEquals("maria@clinica.com", resposta.emailUsuario());
		assertEquals(Set.of(PerfilNome.ATENDENTE), resposta.perfis());
		verify(logService).registrar(eq(AcaoAdministrativa.ATUALIZACAO), eq("USUARIO"), eq(2L), anyString());
	}

	@Test
	void naoDeveAdicionarPerfilColaboradorEmUsuarioExistente() {

		when(repository.findById(2L)).thenReturn(Optional.of(usuario(2L, PerfilNome.ATENDENTE)));

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> usuarioService.atualizar(2L, atualizacao(PerfilNome.ATENDENTE, PerfilNome.COLABORADOR)));

		assertEquals("NÃO É POSSÍVEL ADICIONAR OU REMOVER O PERFIL COLABORADOR. CADASTRE UM NOVO USUÁRIO",
				erro.getMessage());
		verify(repository, never()).save(any(Usuario.class));
	}

	@Test
	void adminNaoDeveRemoverOProprioPerfilDeAdministrador() {

		Usuario admin = usuario(1L, PerfilNome.ADMINISTRADOR);

		when(repository.findById(1L)).thenReturn(Optional.of(admin));
		when(usuarioAutenticadoService.obterUsuario()).thenReturn(admin);

		assertThrows(IllegalArgumentException.class,
				() -> usuarioService.atualizar(1L, atualizacao(PerfilNome.ATENDENTE)));

		verify(repository, never()).save(any(Usuario.class));
		verifyNoInteractions(logService);
	}

	@Test
	void naoDeveAtualizarComEmailDeOutroUsuario() {

		when(repository.findById(2L)).thenReturn(Optional.of(usuario(2L, PerfilNome.ATENDENTE)));
		when(repository.existsByEmailUsuarioIgnoreCaseAndIdUsuarioNot("maria@clinica.com", 2L)).thenReturn(true);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> usuarioService.atualizar(2L, atualizacao(PerfilNome.ATENDENTE)));

		assertEquals("EMAIL JÁ CADASTRADO", erro.getMessage());
	}

	@Test
	void deveInativarOutroUsuario() {

		when(repository.findById(2L)).thenReturn(Optional.of(usuario(2L, PerfilNome.ATENDENTE)));
		when(usuarioAutenticadoService.obterUsuario()).thenReturn(usuario(1L, PerfilNome.ADMINISTRADOR));
		when(repository.save(any(Usuario.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UsuarioResponse resposta = usuarioService.inativar(2L);

		assertFalse(resposta.statusUsuario());
		verify(logService).registrar(eq(AcaoAdministrativa.INATIVACAO), eq("USUARIO"), eq(2L), anyString());
	}

	@Test
	void adminNaoDeveInativarOProprioUsuario() {

		Usuario admin = usuario(1L, PerfilNome.ADMINISTRADOR);

		when(repository.findById(1L)).thenReturn(Optional.of(admin));
		when(usuarioAutenticadoService.obterUsuario()).thenReturn(admin);

		IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
				() -> usuarioService.inativar(1L));

		assertEquals("VOCÊ NÃO PODE INATIVAR O PRÓPRIO USUÁRIO", erro.getMessage());
		verify(repository, never()).save(any(Usuario.class));
	}

	@Test
	void deveRedefinirSenhaCriptografada() {

		Usuario maria = usuario(2L, PerfilNome.ATENDENTE);

		when(repository.findById(2L)).thenReturn(Optional.of(maria));
		when(passwordEncoder.encode("NovaSenha123")).thenReturn("hash_novo");

		usuarioService.redefinirSenha(2L, new RedefinirSenhaRequest("NovaSenha123"));

		assertEquals("hash_novo", maria.getSenhaArmazenada());
		verify(repository).save(maria);
		verify(logService).registrar(eq(AcaoAdministrativa.ATUALIZACAO), eq("USUARIO"), eq(2L), anyString());
	}
}
