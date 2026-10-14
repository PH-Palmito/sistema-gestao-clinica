import type { Metadata } from "next";
import { ListaClinicas } from "./ListaClinicas";

export const metadata: Metadata = { title: "Clínicas" };

export default function ClinicasPage() {
  return <ListaClinicas />;
}
