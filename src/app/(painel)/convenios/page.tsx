import type { Metadata } from "next";
import { EmConstrucao } from "@/components/EmConstrucao";

export const metadata: Metadata = { title: "Convênios" };

// TODO (colega): implementar seguindo o modelo de src/app/(painel)/clinicas.
export default function ConveniosPage() {
  return (
    <EmConstrucao
      titulo="Convênios"
      descricao="Operadoras de saúde aceitas pela clínica."
      endpoints={[
        "GET /api/admin/convenios?ativo=",
        "POST /api/admin/convenios",
        "PUT /api/admin/convenios/{id}",
        "DELETE /api/admin/convenios/{id}",
        "PATCH /api/admin/convenios/{id}/reativar",
      ]}
    />
  );
}
