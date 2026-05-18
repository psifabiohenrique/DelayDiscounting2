import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ExperimentProvider } from "@/context/ExperimentContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Experimento de Desconto de Atraso",
  description:
    "Pesquisa de análise experimental do comportamento sobre demanda e desconto de atraso.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} ${outfit.variable} antialiased`}>
        <ExperimentProvider>
          <main className="min-h-screen">{children}</main>
        </ExperimentProvider>
      </body>
    </html>
  );
}
