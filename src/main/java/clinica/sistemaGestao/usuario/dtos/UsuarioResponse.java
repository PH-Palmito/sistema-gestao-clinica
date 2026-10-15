package clinica.sistemaGestao.usuario.dtos;

import java.time.LocalDate;
import java.util.Set;
import java.util.stream.Collectors;

import clinica.sistemaGestao.entitys.Clinica;
import clinica.sistemaGestao.entitys.Colaborador;
import clinica.sistemaGestao.entitys.Setor;
import clinica.sistemaGestao.entitys.Usuario;
import clinica.sistemaGestao.security.annotation.PerfilNome;

public record UsuarioResponse(

    Long idUsuario,
    String nomeUsuario,
    String cpfUsuario,
    String emailUsuario,
    String telefoneUsuario,
    String funcaoUsuario,
    LocalDate dataCadastroUsuario,
    Boolean statusUsuario,
    Long idClinica,
    String razaoSocialClinica,
    Long idSetor,
    String nomeSetor,
    Set<PerfilNome> perfis,
    // preenchido só quando o usuário tem o perfil COLABORADOR
    ColaboradorResponse colaborador

) {

	public static UsuarioResponse from(Usuario usuario) {

		Clinica clinica = usuario.getClinica();
		Setor setor = usuario.getSetor();

		Set<PerfilNome> perfis = usuario.getPerfis().stream()
				.map(perfil -> PerfilNome.valueOf(perfil.getNomePerfil()))
				.collect(Collectors.toSet());

		ColaboradorResponse colaborador = usuario instanceof Colaborador c
				? new ColaboradorResponse(c.getNumeroConselho(), c.getEspecialidade(), c.getTipoConselho())
				: null;

		return new UsuarioResponse(usuario.getIdUsuario(), usuario.getNomeUsuario(), usuario.getCpfUsuario(),
				usuario.getEmailUsuario(), usuario.getTelefoneUsuario(), usuario.getFuncaoUsuario(),
				usuario.getDataCadastroUsuario(), usuario.getStatusUsuario(),
				clinica != null ? clinica.getIdClinica() : null, clinica != null ? clinica.getRazaoSocial() : null,
				setor != null ? setor.getIdSetor() : null, setor != null ? setor.getNomeSetor() : null, perfis,
				colaborador);
	}
}
