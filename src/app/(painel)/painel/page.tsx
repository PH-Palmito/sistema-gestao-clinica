import type { Metadata } from "next";
import { Resumo } from "./Resumo";

export const metadata: Metadata = { title: "Painel" };

export default function PainelPage() {
  return <Resumo />;
}
