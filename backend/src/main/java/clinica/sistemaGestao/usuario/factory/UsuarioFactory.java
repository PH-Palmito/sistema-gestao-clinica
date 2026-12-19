package clinica.sistemaGestao.usuario.factory;

import java.time.LocalDate;
import java.util.Set;

import org.springframework.stereotype.Component;

import clinica.sistemaGestao.domain.entity.*;
import clinica.sistemaGestao.security.annotation.PerfilNome;
import clinica.sistemaGestao.usuario.dto.UsuarioRequest;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class UsuarioFactory {

	public Usuario criar(UsuarioRequest dto, Set<Perfil> perfis, Setor setor, Clinica clinica,
			String senhaCriptografada) {

		boolean isColaborador = dto.perfis().contains(PerfilNome.COLABORADOR);

		if (isColaborador) {

			return Colaborador.builder()

					.nomeUsuario(dto.nomeUsuario().trim()).cpfUsuario(dto.cpfUsuario().trim())
					.emailUsuario(dto.emailUsuario().trim()).telefoneUsuario(dto.telefoneUsuario())
					.funcaoUsuario(dto.funcaoUsuario()).senhaArmazenada(senhaCriptografada)
					.dataCadastroUsuario(LocalDate.now()).statusUsuario(true).perfis(perfis).setor(setor)
					.clinica(clinica)

					.numeroConselho(dto.colaborador().numeroConselho()).especialidade(dto.colaborador().especialidade())
					.tipoConselho(dto.colaborador().tipoConselho())
					.cargaHorariaSemanal(dto.colaborador().cargaHorariaSemanal())

					.build();
		}

		return Usuario.builder().nomeUsuario(dto.nomeUsuario().trim()).cpfUsuario(dto.cpfUsuario().trim())
				.emailUsuario(dto.emailUsuario().trim()).telefoneUsuario(dto.telefoneUsuario())
				.funcaoUsuario(dto.funcaoUsuario()).senhaArmazenada(senhaCriptografada)
				.dataCadastroUsuario(LocalDate.now()).statusUsuario(true).perfis(perfis).setor(setor).clinica(clinica)
				.build();
	}
}