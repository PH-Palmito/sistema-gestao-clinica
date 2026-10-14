import type { Metadata } from "next";
import { EmConstrucao } from "@/components/EmConstrucao";

export const metadata: Metadata = { title: "Histórico" };

// TODO (colega): tabela paginada com filtros (período, ação, entidade, CPF).
// Resposta paginada usa o tipo Pagina<LogAdministrativoResponse> de src/types/api.ts.
export default function LogsPage() {
  return (
    <EmConstrucao
      titulo="Histórico"
      descricao="Tudo o que foi criado, alterado, inativado ou reativado, e por quem."
      endpoints={[
        "GET /api/admin/logs?inicio=&fim=&acao=&entidade=&cpfUsuario=&page=&size=",
      ]}
    />
  );
}
