import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE, tokenValido } from "@/lib/auth";

// Checagem otimista de autenticação (o back continua sendo quem valida o JWT).
// Sem token válido -> /login. Com token válido tentando abrir /login -> /painel.
export function proxy(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const autenticado = tokenValido(token);
  const naTelaDeLogin = request.nextUrl.pathname === "/login";

  if (!autenticado && !naTelaDeLogin) {
    const destino = new URL("/login", request.url);
    if (token) destino.searchParams.set("expirou", "1");
    const resposta = NextResponse.redirect(destino);
    resposta.cookies.delete(TOKEN_COOKIE);
    return resposta;
  }

  if (autenticado && naTelaDeLogin) {
    return NextResponse.redirect(new URL("/painel", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Ignora chamadas à API (repassadas ao back), arquivos do Next e estáticos.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
