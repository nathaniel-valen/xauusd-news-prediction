import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XAU Macro Desk — Kalender USD & Analisis Pre-Release (NFP, CPI, PPI, FOMC)",
  description:
    "Kalender ekonomi khusus USD semua tingkat impact dan analisis fundamental pre-release NFP, CPI, PPI, serta FOMC terhadap XAU/USD.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full bg-[#090C12] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-100"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
