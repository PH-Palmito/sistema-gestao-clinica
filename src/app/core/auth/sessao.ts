import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LoginRequest, LoginResponse } from '../api/modelos';

// Sessão do usuário baseada no JWT devolvido por POST /api/auth/login.
// O token expira em 15 minutos (TokenService do back) e não há refresh token,
// então quando ele vence o usuário precisa entrar de novo.
// Claims do token: sub = CPF, perfis = ["ROLE_ADMINISTRADOR", ...], exp.

const CHAVE = 'clinica_token';

export interface DadosSessao {
  cpf: string;
  perfis: string[];
  expiraEm: number; // epoch em ms
}

export function decodificarToken(token: string): DadosSessao | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const claims = JSON.parse(json) as { sub: string; perfis?: string[]; exp: number };
    return { cpf: claims.sub, perfis: claims.perfis ?? [], expiraEm: claims.exp * 1000 };
  } catch {
    return null;
  }
}

function lerTokenSalvo(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

@Service()
export class Sessao {
  private readonly http = inject(HttpClient);
  private readonly tokenAtual = signal<string | null>(lerTokenSalvo());

  readonly token = this.tokenAtual.asReadonly();
  readonly dados = computed(() => {
    const token = this.tokenAtual();
    return token ? decodificarToken(token) : null;
  });

  /** true se existe token e ele ainda não venceu. */
  valida(): boolean {
    const dados = this.dados();
    return dados !== null && dados.expiraEm > Date.now();
  }

  temPerfil(perfil: string): boolean {
    return this.dados()?.perfis.includes(`ROLE_${perfil}`) ?? false;
  }

  async entrar(credenciais: LoginRequest): Promise<void> {
    const { token } = await firstValueFrom(this.http.post<LoginResponse>('/api/auth/login', credenciais));
    localStorage.setItem(CHAVE, token);
    this.tokenAtual.set(token);
  }

  encerrar(): void {
    localStorage.removeItem(CHAVE);
    this.tokenAtual.set(null);
  }
}
