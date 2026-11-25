"use client";

import React, { useState, useEffect } from "react";
import { Activity, Flame, Clock, Radio, BarChart3, Sliders, CalendarDays } from "lucide-react";
import { RealWorldPulseResponse } from "@/types";

interface NavbarProps {
  activeTab: "dashboard" | "deepdive" | "simulator" | "calendar";
  setActiveTab: (tab: "dashboard" | "deepdive" | "simulator" | "calendar") => void;
  pulseData: RealWorldPulseResponse | null;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, pulseData }) => {
  const [mounted, setMounted] = useState<boolean>(false);
  const [wibTime, setWibTime] = useState<string>("");
  const [nyTime, setNyTime] = useState<string>("");

  useEffect(() => {
    setMounted(true);
    const updateTime = () => {
      const now = new Date();
      setWibTime(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now)
      );
      setNyTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now)
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      {/* Real-World Street Ticker Strip */}
      <div className="border-b border-slate-900 bg-slate-900/50 px-4 py-1.5 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 items-center justify-center">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400"></span>
            </span>
            <span className="font-medium text-emerald-400">REAL-WORLD PULSE (15%):</span>
            <span className="text-slate-300">
              Bensin SPBU AS:{" "}
              <strong className="text-white">
                ${pulseData?.gas_pump_price?.current ?? 3.08}/gal
              </strong>{" "}
              ({pulseData?.gas_pump_price?.change_pct ?? -1.91}%)
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">
              Labor Difficulty:{" "}
              <strong className="text-white">
                {pulseData?.consumer_labor_sentiment?.current ?? 17.2}%
              </strong>{" "}
              (Solid)
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">
              Ekspektasi Inflasi UMich:{" "}
              <strong className="text-white">
                {pulseData?.inflation_expectation?.current ?? 3.0}%
              </strong>
            </span>
          </div>

          <div className="flex items-center space-x-4 font-mono text-[11px]">
            <span className="flex items-center space-x-1 text-slate-400">
              <Clock className="h-3 w-3 text-cyan-400" />
              <span>WIB:</span>
              <strong className="text-slate-200" suppressHydrationWarning>
                {mounted && wibTime ? wibTime : "--:--:--"}
              </strong>
            </span>
            <span className="flex items-center space-x-1 text-slate-400">
              <span>NY (EST):</span>
              <strong className="text-slate-200" suppressHydrationWarning>
                {mounted && nyTime ? nyTime : "--:--:--"}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold tracking-tight text-white">
                FOREX<span className="text-cyan-400">NOWCAST</span>
              </span>
              <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-400 border border-cyan-800">
                PRO INTEL
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Pre-Release Predictive Intelligence (85% Leading + 15% Real-World)
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center rounded-xl border border-slate-800 bg-slate-900/80 p-1">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "calendar"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Kalender News (Tanggal & Aktual)</span>
          </button>

          <button
            onClick={() => setActiveTab("deepdive")}
            className={`flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "deepdive"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Prediksi XAUUSD (4 News)</span>
          </button>

          <button
            onClick={() => setActiveTab("simulator")}
            className={`flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "simulator"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>What-If Sandbox</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
