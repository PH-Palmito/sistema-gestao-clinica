import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  EscalaColaboradorResponse,
  EscalaTrabalhoRequest,
  EscalaTrabalhoResponse,
  RedefinirSenhaRequest,
  UsuarioAtualizacaoRequest,
  UsuarioFiltro,
  UsuarioRequest,
  UsuarioResponse,
} from './modelos';

export const URL_USUARIOS = '/api/admin/usuarios';
export const urlEscala = (idColaborador: number) => `/api/admin/colaboradores/${idColaborador}/escala`;

/** Monta os parâmetros de GET /api/admin/usuarios ignorando filtros vazios. */
export function paramsUsuarios(filtro: UsuarioFiltro): Record<string, string | number | boolean> {
  const params: Record<string, string | number | boolean> = {};
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor !== undefined && valor !== null && valor !== '') params[chave] = valor;
  }
  return params;
}

// Gestão de usuários (só ADMINISTRADOR). A listagem da tela usa httpResource com paramsUsuarios.
@Injectable({
  providedIn: 'root',
})
export class UsuariosApi {
  private readonly http = inject(HttpClient);

  listarAtivos() {
    return firstValueFrom(
      this.http.get<UsuarioResponse[]>(URL_USUARIOS, {
        params: { ativo: true },
      }),
    );
  }

  listar(filtro: UsuarioFiltro) {
    return firstValueFrom(
      this.http.get<UsuarioResponse[]>(URL_USUARIOS, { params: new HttpParams({ fromObject: paramsUsuarios(filtro) }) }),
    );
  }

  criar(dados: UsuarioRequest) {
    return firstValueFrom(this.http.post<UsuarioResponse>(URL_USUARIOS, dados));
  }

  // PUT não altera CPF nem senha. O perfil COLABORADOR não pode entrar nem sair depois do cadastro.
  atualizar(id: number, dados: UsuarioAtualizacaoRequest) {
    return firstValueFrom(this.http.put<UsuarioResponse>(`${URL_USUARIOS}/${id}`, dados));
  }

  // DELETE é exclusão lógica (statusUsuario = false).
  inativar(id: number) {
    return firstValueFrom(this.http.delete<UsuarioResponse>(`${URL_USUARIOS}/${id}`));
  }

  reativar(id: number) {
    return firstValueFrom(this.http.patch<UsuarioResponse>(`${URL_USUARIOS}/${id}/reativar`, null));
  }

  redefinirSenha(id: number, dados: RedefinirSenhaRequest) {
    return firstValueFrom(this.http.patch<void>(`${URL_USUARIOS}/${id}/senha`, dados));
  }

  // ---------- Escala de trabalho e carga horária do colaborador ----------
  definirCargaHoraria(idColaborador: number, cargaHorariaSemanal: number) {
    return firstValueFrom(
      this.http.put<EscalaColaboradorResponse>(`/api/admin/colaboradores/${idColaborador}/carga-horaria`, {
        cargaHorariaSemanal,
      }),
    );
  }

  adicionarHorario(idColaborador: number, dados: EscalaTrabalhoRequest) {
    return firstValueFrom(this.http.post<EscalaTrabalhoResponse>(urlEscala(idColaborador), dados));
  }

  alterarHorario(idColaborador: number, idEscala: number, dados: EscalaTrabalhoRequest) {
    return firstValueFrom(this.http.put<EscalaTrabalhoResponse>(`${urlEscala(idColaborador)}/${idEscala}`, dados));
  }

  removerHorario(idColaborador: number, idEscala: number) {
    return firstValueFrom(this.http.delete<void>(`${urlEscala(idColaborador)}/${idEscala}`));
  }
}
