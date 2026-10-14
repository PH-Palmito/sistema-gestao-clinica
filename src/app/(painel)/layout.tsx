import { AppShell } from "@/components/layout/AppShell";

// Todas as telas dentro de (painel) exigem login (ver src/proxy.ts) e usam o menu lateral.
export default function PainelLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
