import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FOREX NOWCAST | Pre-Release News Intelligence (85% Leading + 15% Real-World)",
  description:
    "Platform prediksi dan analisis mendalam berita ekonomi berdampak tinggi (NFP, CPI, PPI, FOMC) sebelum rilis data resmi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
