import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LoginRequest, LoginResponse, PerfilNome, UsuarioResponse } from '../api/modelos';

// Sessão do usuário baseada no JWT devolvido por POST /api/auth/login.
// O token expira em 15 minutos (TokenService do back) e não há refresh token,
// então quando ele vence o usuário precisa entrar de novo.
// Claims do token: sub = CPF, perfis = ["ROLE_ADMINISTRADOR", ...], exp.
// Nome, perfis e dados de conselho completos vêm de GET /api/usuarios/me.

const CHAVE = 'clinica_token';

export interface DadosSessao {
  cpf: string;
  perfis: string[]; // como vêm no token: ["ROLE_ADMINISTRADOR", ...]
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
  private readonly usuarioAtual = signal<UsuarioResponse | null>(null);
  private carregamento: Promise<void> | null = null;

  readonly token = this.tokenAtual.asReadonly();

  /** Dados lidos do próprio token (CPF, perfis com ROLE_ e expiração). */
  readonly dados = computed(() => {
    const token = this.tokenAtual();
    return token ? decodificarToken(token) : null;
  });

  /** Usuário logado, de GET /api/usuarios/me (null até carregar). */
  readonly usuario = this.usuarioAtual.asReadonly();

  /**
   * Perfis sem prefixo (ADMINISTRADOR, ATENDENTE, COLABORADOR). Um usuário pode ter vários.
   * Vêm de /api/usuarios/me; enquanto não carregou, do token (removendo o ROLE_).
   */
  readonly perfis = computed<readonly string[]>(
    () => this.usuarioAtual()?.perfis ?? this.dados()?.perfis.map((p) => p.replace(/^ROLE_/, '')) ?? [],
  );

  /** Conselho do colaborador logado (CRM, COREN...). Usado, por ex., para liberar orientações de enfermagem. */
  readonly tipoConselho = computed(() => this.usuarioAtual()?.colaborador?.tipoConselho?.toUpperCase() ?? null);

  /** true se existe token e ele ainda não venceu. */
  valida(): boolean {
    const dados = this.dados();
    return dados !== null && dados.expiraEm > Date.now();
  }

  /** true se o usuário tem o perfil (aceita usuário com mais de um perfil). */
  temPerfil(perfil: PerfilNome | string): boolean {
    return this.perfis().includes(perfil.replace(/^ROLE_/, ''));
  }

  async entrar(credenciais: LoginRequest): Promise<void> {
    const { token } = await firstValueFrom(this.http.post<LoginResponse>('/api/auth/login', credenciais));
    localStorage.setItem(CHAVE, token);
    this.tokenAtual.set(token);
    this.usuarioAtual.set(null);
    this.carregamento = null;
    await this.garantirUsuario();
  }

  /**
   * Carrega /api/usuarios/me uma vez por sessão (no login e nos guards ao recarregar a página).
   * Se falhar por outro motivo que não 401, segue com os perfis do token.
   * O 401 é tratado pelo interceptor, que encerra a sessão e volta para o login.
   */
  garantirUsuario(): Promise<void> {
    if (this.usuarioAtual() || !this.tokenAtual()) return Promise.resolve();
    this.carregamento ??= firstValueFrom(this.http.get<UsuarioResponse>('/api/usuarios/me'))
      .then((usuario) => this.usuarioAtual.set(usuario))
      .catch((erro: unknown) => {
        if (!(erro instanceof HttpErrorResponse && erro.status === 401)) {
          console.warn('Não foi possível carregar /api/usuarios/me; usando perfis do token.', erro);
        }
      })
      .finally(() => (this.carregamento = null));
    return this.carregamento;
  }

  encerrar(): void {
    localStorage.removeItem(CHAVE);
    this.tokenAtual.set(null);
    this.usuarioAtual.set(null);
    this.carregamento = null;
  }
}
