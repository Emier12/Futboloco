import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ActiveMatchBar } from "@/components/layout/ActiveMatchBar";
import { MatchProvider } from "@/lib/matchContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const DESC =
  "Análisis futbolístico táctico e interpretativo con IA y datos en tiempo real. Comparativas de equipos y jugadores, choque de estilos, tendencias y lecturas razonadas.";

export const metadata: Metadata = {
  title: {
    default: "Fútbol IA · Centro de Análisis",
    template: "%s · Fútbol IA",
  },
  description: DESC,
  applicationName: "Fútbol IA",
  keywords: [
    "análisis fútbol",
    "estadísticas fútbol",
    "IA",
    "apuestas",
    "tendencias",
    "scouting",
  ],
  openGraph: {
    title: "Fútbol IA · Centro de Análisis",
    description: DESC,
    type: "website",
    locale: "es_ES",
    siteName: "Fútbol IA",
  },
  twitter: { card: "summary", title: "Fútbol IA · Centro de Análisis", description: DESC },
};

export const viewport: Viewport = {
  themeColor: "#0A0E1A",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">
        <MatchProvider>
          <Navbar />
          <ActiveMatchBar />
          <main className="flex-1 w-full mx-auto max-w-6xl px-4 sm:px-6 py-8">
            {children}
          </main>
          <Footer />
        </MatchProvider>
      </body>
    </html>
  );
}
