// Sessão do usuário baseada no JWT devolvido por POST /api/auth/login.
// O token expira em 15 minutos (TokenService do back) e não há refresh token,
// então quando ele vence o usuário precisa entrar de novo.
// Claims do token: sub = CPF, perfis = ["ROLE_ADMINISTRADOR", ...], exp.

export const TOKEN_COOKIE = "clinica_token";

export type Sessao = {
  cpf: string;
  perfis: string[];
  expiraEm: number; // epoch em ms
};

export function decodificarToken(token: string): Sessao | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(json) as { sub: string; perfis?: string[]; exp: number };
    return { cpf: claims.sub, perfis: claims.perfis ?? [], expiraEm: claims.exp * 1000 };
  } catch {
    return null;
  }
}

export function tokenValido(token: string | null | undefined): token is string {
  if (!token) return false;
  const sessao = decodificarToken(token);
  return sessao !== null && sessao.expiraEm > Date.now();
}

export function temPerfil(sessao: Sessao | null, perfil: string) {
  return sessao?.perfis.includes(`ROLE_${perfil}`) ?? false;
}

// ---- Funções abaixo só rodam no navegador ----

const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

export function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function lerToken(): string | null {
  const par = document.cookie.split("; ").find((c) => c.startsWith(`${TOKEN_COOKIE}=`));
  return par ? par.slice(TOKEN_COOKIE.length + 1) : null;
}

export function salvarToken(token: string) {
  const sessao = decodificarToken(token);
  const segundos = sessao ? Math.max(0, Math.floor((sessao.expiraEm - Date.now()) / 1000)) : 0;
  document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=${segundos}; samesite=lax`;
  avisar();
}

export function encerrarSessao() {
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`;
  avisar();
}
