import type { Metadata } from "next";
import { EmConstrucao } from "@/components/EmConstrucao";

export const metadata: Metadata = { title: "Setores" };

// TODO (colega): implementar seguindo o modelo de src/app/(painel)/clinicas.
// O formulário precisa de um select de clínica (GET /api/admin/clinicas?ativo=true).
export default function SetoresPage() {
  return (
    <EmConstrucao
      titulo="Setores"
      descricao="Áreas de cada clínica, com contato e responsável."
      endpoints={[
        "GET /api/admin/setores?ativo=",
        "POST /api/admin/setores",
        "PUT /api/admin/setores/{id}",
        "DELETE /api/admin/setores/{id}",
        "PATCH /api/admin/setores/{id}/reativar",
      ]}
    />
  );
}
