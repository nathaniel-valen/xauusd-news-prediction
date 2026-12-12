"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, CalendarDays, Clock } from "lucide-react";

interface NavbarProps {
  activeTab: "calendar" | "predictions";
  setActiveTab: (tab: "calendar" | "predictions") => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const [wibTime, setWibTime] = useState("");
  const [nyTime, setNyTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setWibTime(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
          .format(now)
          .replace(".", ":")
      );
      setNyTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now)
      );
    };

    const initialTimer = setTimeout(updateTime, 0);
    const interval = setInterval(updateTime, 15000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/90 bg-[#090C12]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 font-mono text-xs font-bold tracking-tight text-amber-400">
              XAU
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold tracking-tight text-white truncate">
                  Macro &amp; Gold Desk
                </span>
                <span className="hidden sm:inline-flex rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                  USD ONLY
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Kalender Ekonomi AS &amp; Analisis Pre-Release XAU/USD
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center rounded-xl border border-slate-800 bg-[#0F141E] p-1">
            <button
              onClick={() => setActiveTab("calendar")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "calendar"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5 text-slate-300" />
              <span>Kalender USD</span>
            </button>

            <button
              onClick={() => setActiveTab("predictions")}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "predictions"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Prediksi Pre-Release (NFP · CPI · PPI · FOMC)</span>
            </button>
          </nav>

          {/* Clocks */}
          <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums shrink-0">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0F141E] px-2.5 py-1.5 text-slate-300">
              <Clock className="h-3 w-3 text-amber-400 hidden sm:block" />
              <span className="text-slate-500">WIB</span>
              <span className="font-semibold text-white" suppressHydrationWarning>
                {wibTime || "--:--"}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0F141E] px-2.5 py-1.5 text-slate-300">
              <span className="text-slate-500">NY</span>
              <span className="font-semibold text-slate-200" suppressHydrationWarning>
                {nyTime || "--:--"}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Segmented Navigation */}
        <nav className="grid grid-cols-2 gap-1.5 pb-3 md:hidden">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-3 text-xs font-semibold transition-colors border cursor-pointer ${
              activeTab === "calendar"
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-[#0F141E] border-slate-800/80 text-slate-400"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Kalender USD</span>
          </button>

          <button
            onClick={() => setActiveTab("predictions")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 px-3 text-xs font-semibold transition-colors border cursor-pointer ${
              activeTab === "predictions"
                ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                : "bg-[#0F141E] border-slate-800/80 text-slate-400"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Prediksi XAU/USD</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
