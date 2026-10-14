import { Hammer } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

type Props = {
  titulo: string;
  descricao: string;
  endpoints: string[];
};

// Tela provisória para os módulos que ainda serão implementados.
// Use src/app/(painel)/clinicas como modelo.
export function EmConstrucao({ titulo, descricao, endpoints }: Props) {
  return (
    <>
      <PageHeader titulo={titulo} descricao={descricao} />
      <div className="rounded-2xl border border-dashed border-line bg-surface p-8">
        <div className="flex items-center gap-3 text-amber-ink">
          <Hammer className="size-5" aria-hidden />
          <p className="font-bold">Esta tela ainda está sendo construída.</p>
        </div>
        <p className="mt-4 text-sm text-ink-soft">Rotas do back-end que ela vai usar:</p>
        <ul className="mt-2 space-y-1 text-sm">
          {endpoints.map((e) => (
            <li key={e}>
              <code className="rounded bg-pine-wash px-1.5 py-0.5 text-pine">{e}</code>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
