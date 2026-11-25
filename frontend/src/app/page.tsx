"use client";

import React, { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { MacroDateCalendar } from "@/components/MacroDateCalendar";
import { XauusdPredictionView } from "@/components/XauusdPredictionView";
import { WhatIfSimulator } from "@/components/WhatIfSimulator";
import {
  fetchAllPredictions,
  fetchRealWorldPulse,
  fetchMacroCalendar,
} from "@/services/api";
import {
  PredictionDetail,
  RealWorldPulseResponse,
  MacroCalendarEvent,
  EventCategory,
} from "@/types";
import {
  Sparkles,
  Calendar,
  ArrowRight,
  TrendingUp,
  Sliders,
  CalendarDays,
  Target,
} from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "deepdive" | "simulator" | "calendar">("calendar");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>("NFP");
  const [macroEvents, setMacroEvents] = useState<MacroCalendarEvent[]>([]);
  const [predictions, setPredictions] = useState<PredictionDetail[]>([]);
  const [pulse, setPulse] = useState<RealWorldPulseResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [includeRealWorld, setIncludeRealWorld] = useState<boolean>(false);

  const deepDiveRef = useRef<HTMLDivElement>(null);

  const loadData = async (withRealWorld: boolean = includeRealWorld) => {
    setLoading(true);
    try {
      const [preds, pData, mEvents] = await Promise.all([
        fetchAllPredictions(withRealWorld),
        fetchRealWorldPulse(),
        fetchMacroCalendar(),
      ]);
      setPredictions(preds);
      setPulse(pData);
      setMacroEvents(mEvents);
    } catch (e) {
      console.error("Error loading intelligence data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(includeRealWorld);
  }, [includeRealWorld]);

  const handleSelectPrecursorToPredict = (cat: EventCategory) => {
    setSelectedCategory(cat);
    setActiveTab("deepdive");
  };

  // Find prediction for currently selected news
  const currentDetail =
    predictions.find((p) => p.category === selectedCategory) || predictions[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        pulseData={pulse}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 space-y-8">
        {/* ========================================================= */}
        {/* VIEW 1: KALENDER NEWS EKONOMI (TANGGAL, AKTUAL, FORECAST) */}
        {/* ========================================================= */}
        {activeTab === "calendar" && (
          <div className="space-y-8 animate-fadeIn">
            {/* The Date-First Macro Calendar */}
            <MacroDateCalendar
              events={macroEvents}
              onSelectCategory={handleSelectPrecursorToPredict}
            />

            {/* Bridge Banner to Deep Dive Prediction */}
            <div className="rounded-2xl border border-cyan-800/80 bg-gradient-to-r from-cyan-950/70 via-slate-900/90 to-cyan-950/70 p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  <span className="font-mono text-xs font-black text-cyan-300 uppercase tracking-wider">
                    Koneksi Prekursor ke Target News
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  Bagaimana data aktual di atas digunakan untuk memprediksi NFP (4 Des)?
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl">
                  Data ketenagakerjaan mingguan (Jobless Claims 189K), ADP, dan indeks jasa ISM secara kumulatif membentuk skor 85% untuk memperkirakan probabilitas <strong className="text-emerald-400">Beat (67%)</strong> pada NFP 4 Desember.
                </p>
              </div>

              <button
                onClick={() => setActiveTab("deepdive")}
                className="shrink-0 flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 font-mono text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-orange-500 transition-all cursor-pointer"
              >
                <span>Buka Prediksi XAUUSD (NFP 4 Des)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: PREDIKSI XAUUSD & PREKURSOR (4 NEWS UTAMA)        */}
        {/* ========================================================= */}
        {activeTab === "deepdive" && (
          <section ref={deepDiveRef}>
            <XauusdPredictionView
              predictions={predictions}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              macroEvents={macroEvents}
              pulse={pulse}
              includeRealWorld={includeRealWorld}
              onToggleRealWorld={setIncludeRealWorld}
              onBackToCalendar={() => setActiveTab("calendar")}
            />
          </section>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: WHAT-IF SIMULATOR SANDBOX                         */}
        {/* ========================================================= */}
        {activeTab === "simulator" && (
          <section className="space-y-6 animate-fadeIn">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-xl font-bold text-white mb-2">Simulasi What-If (Uji Skenario Prekursor)</h2>
              <p className="text-xs text-slate-400">
                Ubah nilai aktual prekursor secara manual untuk melihat bagaimana probabilitas beat/miss berubah secara real-time.
              </p>
            </div>
            <WhatIfSimulator initialPredictions={predictions} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <span>
            © 2026 FOREX NOWCAST INTELLIGENCE. Dual Engine: 85% Leading Economic Precursors + 15% Real-World Ground Pulse.
          </span>
          <span className="text-slate-600 font-mono">
            Platform Kalender & Prediksi Berita Forex (NFP, CPI, PPI, FOMC).
          </span>
        </div>
      </footer>
    </div>
  );
}
