package clinica.sistemaGestao.usuario.dto;

import java.time.LocalDate;
import java.util.Set;
import java.util.stream.Collectors;

import clinica.sistemaGestao.domain.entity.Clinica;
import clinica.sistemaGestao.domain.entity.Colaborador;
import clinica.sistemaGestao.domain.entity.Setor;
import clinica.sistemaGestao.domain.entity.Usuario;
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
				? new ColaboradorResponse(c.getNumeroConselho(), c.getEspecialidade(), c.getTipoConselho(),
						c.getCargaHorariaSemanal())
				: null;

		return new UsuarioResponse(usuario.getIdUsuario(), usuario.getNomeUsuario(), usuario.getCpfUsuario(),
				usuario.getEmailUsuario(), usuario.getTelefoneUsuario(), usuario.getFuncaoUsuario(),
				usuario.getDataCadastroUsuario(), usuario.getStatusUsuario(),
				clinica != null ? clinica.getIdClinica() : null, clinica != null ? clinica.getRazaoSocial() : null,
				setor != null ? setor.getIdSetor() : null, setor != null ? setor.getNomeSetor() : null, perfis,
				colaborador);
	}
}
