import { encerrarSessao, lerToken } from "./auth";

// Formato de erro padrão do back (GlobalExceptionHandler -> ErroResponse).
export type ErroResponse = {
  timestamp: string;
  status: number;
  mensagem: string;
  campos: Record<string, string>;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    mensagem: string,
    public campos: Record<string, string> = {},
  ) {
    super(mensagem);
  }
}

type Opcoes = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
};

function montarUrl(caminho: string, query?: Opcoes["query"]) {
  if (!query) return caminho;
  const params = new URLSearchParams();
  for (const [chave, valor] of Object.entries(query)) {
    if (valor !== undefined && valor !== null && valor !== "") params.set(chave, String(valor));
  }
  const texto = params.toString();
  return texto ? `${caminho}?${texto}` : caminho;
}

async function lerErro(resposta: Response): Promise<ApiError> {
  const texto = await resposta.text();
  try {
    const erro = JSON.parse(texto) as Partial<ErroResponse>;
    return new ApiError(resposta.status, erro.mensagem ?? "Erro inesperado", erro.campos ?? {});
  } catch {
    // Alguns endpoints (ex.: login) respondem texto puro.
    const usarTexto = texto && resposta.status < 500;
    return new ApiError(resposta.status, usarTexto ? texto : mensagemPadrao(resposta.status));
  }
}

function mensagemPadrao(status: number) {
  if (status === 401) return "Sua sessão expirou. Entre novamente.";
  if (status === 403) return "Seu perfil não tem permissão para esta ação.";
  if (status >= 500) return "O servidor não respondeu. Verifique se o back-end está rodando e tente de novo.";
  return "Não foi possível concluir a operação.";
}

/**
 * Chamada ao back-end. Os caminhos começam com /api e são repassados ao
 * Spring pelo rewrite do next.config.ts. O token é enviado automaticamente.
 */
export async function api<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const token = lerToken();
  const headers: HeadersInit = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opcoes.body !== undefined) headers["Content-Type"] = "application/json";

  let resposta: Response;
  try {
    resposta = await fetch(montarUrl(caminho, opcoes.query), {
      method: opcoes.method ?? "GET",
      headers,
      body: opcoes.body !== undefined ? JSON.stringify(opcoes.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Sem conexão com o servidor. Verifique se o back-end está rodando.");
  }

  if (resposta.status === 401 && token) {
    encerrarSessao();
    // Recarga completa de propósito: descarta o cache do SWR da sessão anterior.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login?expirou=1";
  }

  if (!resposta.ok) throw await lerErro(resposta);
  if (resposta.status === 204) return undefined as T;

  const texto = await resposta.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

// Fetcher para o SWR: useSWR("/api/admin/clinicas", fetcher)
export const fetcher = <T,>(caminho: string) => api<T>(caminho);
