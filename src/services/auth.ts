import { api } from "@/lib/api";
import { salvarToken } from "@/lib/auth";
import type { LoginRequest, LoginResponse } from "@/types/api";

export async function entrar(dados: LoginRequest) {
  const { token } = await api<LoginResponse>("/api/auth/login", { method: "POST", body: dados });
  salvarToken(token);
  return token;
}
