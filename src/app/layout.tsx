import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

// Títulos: Bricolage Grotesque. Texto: Atkinson Hyperlegible (feita para máxima legibilidade).
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "Gestão Clínica", template: "%s | Gestão Clínica" },
  description: "Painel administrativo do sistema de gestão clínica.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${atkinson.variable} h-full antialiased`}>
      {/* suppressHydrationWarning: extensões do navegador (ex.: ColorZilla) adicionam atributos ao body */}
      <body className="min-h-full" suppressHydrationWarning>
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
