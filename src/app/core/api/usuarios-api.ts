import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { UsuarioResponse } from './modelos';

export const URL_USUARIOS = '/api/admin/usuarios';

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
}