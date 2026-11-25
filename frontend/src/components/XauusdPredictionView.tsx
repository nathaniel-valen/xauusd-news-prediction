"use client";

import React, { useMemo } from "react";
import {
  PredictionDetail,
  RealWorldPulseResponse,
  MacroCalendarEvent,
  EventCategory,
} from "@/types";
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Flame,
  Fuel,
  Users,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Clock,
  Target,
  CheckCircle2,
  Coins,
} from "lucide-react";

interface XauusdPredictionViewProps {
  predictions: PredictionDetail[];
  selectedCategory: EventCategory;
  onSelectCategory: (cat: EventCategory) => void;
  macroEvents: MacroCalendarEvent[];
  pulse: RealWorldPulseResponse | null;
  includeRealWorld: boolean;
  onToggleRealWorld: (val: boolean) => void;
  onBackToCalendar: () => void;
}

const formatScheduleWIB = (isoStr?: string, fallback: string = "-") => {
  if (!isoStr) return fallback;
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return fallback;
    const datePart = d.toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).replace(".", ":");
    return `${datePart} • ${timePart} WIB`;
  } catch {
    return fallback;
  }
};

const TARGET_NEWS_META: Record<
  "NFP" | "CPI" | "PPI" | "FOMC",
  { label: string; schedule: string; period: string }
> = {
  NFP: {
    label: "Non-Farm Payrolls (NFP)",
    schedule: "Jadwal NFP Terdekat",
    period: "Data Tenaga Kerja",
  },
  CPI: {
    label: "Consumer Price Index (CPI)",
    schedule: "Jadwal CPI Terdekat",
    period: "Data Inflasi Konsumen",
  },
  PPI: {
    label: "Producer Price Index (PPI)",
    schedule: "Jadwal PPI Terdekat",
    period: "Data Inflasi Produsen",
  },
  FOMC: {
    label: "Fed Interest Rate (FOMC)",
    schedule: "Jadwal FOMC Terdekat",
    period: "Keputusan Suku Bunga",
  },
};

export const XauusdPredictionView: React.FC<XauusdPredictionViewProps> = ({
  predictions,
  selectedCategory,
  onSelectCategory,
  macroEvents,
  pulse,
  includeRealWorld,
  onToggleRealWorld,
  onBackToCalendar,
}) => {
  const currentDetail =
    predictions.find((p) => p.category === selectedCategory) || predictions[0];

  // Translate USD bias -> XAUUSD bias (inverse correlation)
  // Bullish USD (data AS kuat/beat) => Bearish XAUUSD (Emas turun)
  // Bearish USD (data AS lemah/miss) => Bullish XAUUSD (Emas naik)
  const xauBias = useMemo(() => {
    if (!currentDetail) return "NEUTRAL";
    if (currentDetail.dominant_bias === "BULLISH_USD") return "BEARISH_XAU";
    if (currentDetail.dominant_bias === "BEARISH_USD") return "BULLISH_XAU";
    return "NEUTRAL";
  }, [currentDetail]);

  // Filter historical/released macro calendar events relevant to selected category
  const relatedReleasedEvents = useMemo(() => {
    return macroEvents
      .filter((ev) => {
        if (ev.status === "PENDING" || !ev.actual) return false;
        const cat = ev.category.toUpperCase();
        const title = ev.title.toLowerCase();

        if (selectedCategory === "NFP") {
          return (
            cat.includes("NFP") ||
            title.includes("payroll") ||
            title.includes("jobless") ||
            title.includes("adp") ||
            title.includes("employment")
          );
        }
        if (selectedCategory === "CPI" || selectedCategory === "PPI") {
          return (
            cat.includes("INFLASI") ||
            title.includes("cpi") ||
            title.includes("ppi") ||
            title.includes("pce") ||
            title.includes("retail")
          );
        }
        if (selectedCategory === "FOMC") {
          return (
            cat.includes("FOMC") ||
            cat.includes("INFLASI") ||
            cat.includes("NFP") ||
            title.includes("gdp") ||
            title.includes("pce")
          );
        }
        return false;
      })
      .sort((a, b) => b.date.localeCompare(a.date)); // Newest released first
  }, [macroEvents, selectedCategory]);

  if (!currentDetail) return null;

  const isXauBearish = xauBias === "BEARISH_XAU";
  const isXauBullish = xauBias === "BULLISH_XAU";
  const probXauDown = currentDetail.prob_beat; // Beat USD => XAUUSD Down
  const probXauUp = currentDetail.prob_miss; // Miss USD => XAUUSD Up

  const baseMeta =
    TARGET_NEWS_META[currentDetail.category as "NFP" | "CPI" | "PPI" | "FOMC"] ||
    TARGET_NEWS_META.NFP;
  const meta = {
    ...baseMeta,
    schedule: formatScheduleWIB(currentDetail.scheduled_datetime, baseMeta.schedule),
  };

  // Helper to convert USD signal to XAUUSD impact badge
  const renderXauImpactBadge = (
    usdSignal: "BULLISH_USD" | "BEARISH_USD" | "NEUTRAL" | "BEAT" | "MISS" | "IN_LINE" | "PENDING"
  ) => {
    if (usdSignal === "BULLISH_USD" || usdSignal === "BEAT") {
      return (
        <span className="inline-flex items-center space-x-1 rounded-lg bg-rose-950/90 border border-rose-700/80 px-2.5 py-1 font-mono text-[11px] font-bold text-rose-300">
          <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
          <span>Tekan XAUUSD Turun</span>
        </span>
      );
    }
    if (usdSignal === "BEARISH_USD" || usdSignal === "MISS") {
      return (
        <span className="inline-flex items-center space-x-1 rounded-lg bg-emerald-950/90 border border-emerald-700/80 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
          <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
          <span>Dorong XAUUSD Naik</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-300">
        <Minus className="h-3.5 w-3.5 text-slate-400" />
        <span>Netral di XAUUSD</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Bar: Back + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackToCalendar}
          className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1.5 cursor-pointer"
        >
          <span>← Kembali ke Kalender Tanggal Berita</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pure 100% Data vs With Real World Mode Switcher */}
          <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900 p-1 font-mono text-[11px]">
            <button
              onClick={() => onToggleRealWorld(false)}
              className={`rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer ${
                !includeRealWorld
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              📊 100% Data Resmi (Murni)
            </button>
            <button
              onClick={() => onToggleRealWorld(true)}
              className={`rounded-lg px-3 py-1.5 font-bold transition-all cursor-pointer ${
                includeRealWorld
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🌍 +15% Kondisi Riil US
            </button>
          </div>

          <div className="flex items-center space-x-2 rounded-lg bg-amber-950/60 border border-amber-700/60 px-3 py-1.5 text-xs font-mono text-amber-300">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span>Acuan: <strong className="text-white">XAUUSD</strong></span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. PILIH TARGET NEWS (4 NEWS UTAMA)                      */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(["NFP", "CPI", "PPI", "FOMC"] as const).map((cat) => {
          const pred = predictions.find((p) => p.category === cat);
          const isSelected = selectedCategory === cat;
          const itemMeta = TARGET_NEWS_META[cat];
          const itemSchedule = formatScheduleWIB(pred?.scheduled_datetime, itemMeta.schedule);
          const itemXauBear = pred?.dominant_bias === "BULLISH_USD";
          const itemXauBull = pred?.dominant_bias === "BEARISH_USD";

          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? "border-amber-400 bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 shadow-lg shadow-amber-500/10 ring-1 ring-amber-400/50"
                  : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-xs font-black ${
                    isSelected
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {cat}
                </span>
                {pred && (
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                      itemXauBear
                        ? "bg-rose-950 text-rose-300 border border-rose-800"
                        : itemXauBull
                        ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {itemXauBear
                      ? "XAU BEARISH"
                      : itemXauBull
                      ? "XAU BULLISH"
                      : "XAU NETRAL"}
                  </span>
                )}
              </div>

              <div className="mt-2.5">
                <div className="text-sm font-bold text-white line-clamp-1">
                  {itemMeta.label}
                </div>
                <div className="mt-1 flex items-center space-x-1 text-[11px] font-mono text-slate-400">
                  <Calendar className="h-3 w-3 text-amber-400 shrink-0" />
                  <span className="truncate">{itemSchedule}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* 2. SPOTLIGHT HASIL PREDIKSI & BIAS XAUUSD                 */}
      {/* ========================================================= */}
      <div className="rounded-2xl border border-amber-700/50 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Event Info + XAUUSD Bias Verdict (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 font-mono text-xs font-black text-amber-300 flex items-center space-x-1.5">
                <Target className="h-3.5 w-3.5" />
                <span>PREDIKSI XAUUSD • {currentDetail.category}</span>
              </span>
              <span className="rounded-md bg-slate-900 border border-slate-700 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                📅 {meta.schedule}
              </span>
              <span className="rounded-md bg-cyan-950/80 border border-cyan-800 px-2.5 py-0.5 font-mono text-xs text-cyan-300">
                Mengukur: {currentDetail.target_period || meta.period}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-black text-white sm:text-3xl">
                {currentDetail.event_title}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {includeRealWorld ? (
                  <>
                    Dihitung dari <strong className="text-cyan-300">85% Berita Prekursor Resmi</strong> + <strong className="text-amber-300">15% Kondisi Lapangan Warga US</strong>.
                  </>
                ) : (
                  <>
                    Mode <strong className="text-emerald-300">100% Data Resmi Kalender</strong> — Dihitung murni dari berita ekonomi aktual yang sudah rilis (kondisi riil warga US dipisah sebagai referensi).
                  </>
                )}
              </p>
            </div>

            {/* Big XAUUSD Direction Box */}
            <div
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                isXauBearish
                  ? "border-rose-600/70 bg-rose-950/30"
                  : isXauBullish
                  ? "border-emerald-600/70 bg-emerald-950/30"
                  : "border-slate-700 bg-slate-900/70"
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                    isXauBearish
                      ? "bg-rose-500/20 border-rose-500/50 text-rose-400"
                      : isXauBullish
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                      : "bg-slate-800 border-slate-600 text-slate-300"
                  }`}
                >
                  {isXauBearish ? (
                    <TrendingDown className="h-7 w-7" />
                  ) : isXauBullish ? (
                    <TrendingUp className="h-7 w-7" />
                  ) : (
                    <Minus className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    ARAH BIAS XAUUSD (GOLD)
                  </div>
                  <div
                    className={`text-xl font-black tracking-tight sm:text-2xl ${
                      isXauBearish
                        ? "text-rose-400"
                        : isXauBullish
                        ? "text-emerald-400"
                        : "text-amber-300"
                    }`}
                  >
                    {isXauBearish
                      ? "BEARISH XAUUSD (Potensi Turun)"
                      : isXauBullish
                      ? "BULLISH XAUUSD (Potensi Naik)"
                      : "NETRAL / KONSOLIDASI XAUUSD"}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {isXauBearish
                      ? "Indikator AS cenderung menguat (Beat) → USD menguat → Menekan Emas turun."
                      : isXauBullish
                      ? "Indikator AS cenderung melemah (Miss) → USD melemah → Mendorong Emas naik."
                      : "Sinyal indikator masih berimbang, tunggu angka aktual saat rilis."}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-left sm:text-right font-mono">
                <span className="text-[10px] uppercase text-slate-400">Kekuatan Bias</span>
                <div className="text-sm font-black text-white">{currentDetail.bias_strength}</div>
              </div>
            </div>
          </div>

          {/* Right: Probability & Forecast Numbers (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/80 p-5 space-y-4">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 text-center">
              PROBABILITAS PERGERAKAN XAUUSD & ESTIMASI ANGKA
            </div>

            {/* Probabilities Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-bold">
                <span className="text-rose-400">
                  📉 Peluang XAUUSD Turun (Beat): {probXauDown}%
                </span>
                <span className="text-emerald-400">
                  📈 Naik (Miss): {probXauUp}%
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800 flex">
                <div
                  className="bg-rose-500 transition-all duration-500"
                  style={{ width: `${probXauDown}%` }}
                  title={`Peluang XAUUSD Turun: ${probXauDown}%`}
                />
                <div
                  className="bg-slate-600 transition-all duration-500"
                  style={{ width: `${currentDetail.prob_meet_or_neutral}%` }}
                  title={`Netral: ${currentDetail.prob_meet_or_neutral}%`}
                />
                <div
                  className="bg-emerald-500 transition-all duration-500"
                  style={{ width: `${probXauUp}%` }}
                  title={`Peluang XAUUSD Naik: ${probXauUp}%`}
                />
              </div>
            </div>

            {/* Numbers comparison: Forecast vs Model Prediction vs Range */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-center font-mono">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <div className="text-[10px] text-slate-400">Konsensus</div>
                <div className="mt-1 text-base font-bold text-cyan-300">
                  {currentDetail.consensus_numeric}
                  {currentDetail.unit}
                </div>
              </div>
              <div className="rounded-xl border border-amber-700/60 bg-amber-950/30 p-2.5">
                <div className="text-[10px] text-amber-300 font-bold">Prediksi Model</div>
                <div className="mt-1 text-base font-black text-white">
                  {currentDetail.model_predicted_val}
                  {currentDetail.unit}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <div className="text-[10px] text-slate-400">Rentang Wajar</div>
                <div className="mt-1 text-xs font-bold text-slate-200">
                  {currentDetail.model_range_low}–{currentDetail.model_range_high}
                  {currentDetail.unit}
                </div>
              </div>
            </div>

            {/* Weight Split Summary */}
            <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-center font-mono text-xs">
              <div className="rounded-lg bg-slate-900/60 p-2">
                <span className="text-[10px] text-slate-400 block">Skor Prekursor (85%)</span>
                <strong
                  className={
                    currentDetail.official_precursors_score > 0
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }
                >
                  {currentDetail.official_precursors_score > 0
                    ? `+${currentDetail.official_precursors_score}`
                    : currentDetail.official_precursors_score}{" "}
                  (USD)
                </strong>
              </div>
              <div className="rounded-lg bg-slate-900/60 p-2">
                <span className="text-[10px] text-slate-400 block">Skor Warga US (15%)</span>
                <strong
                  className={
                    currentDetail.real_world_modifier_score > 0
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }
                >
                  {currentDetail.real_world_modifier_score > 0
                    ? `+${currentDetail.real_world_modifier_score}`
                    : currentDetail.real_world_modifier_score}{" "}
                  (USD)
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. NEWS-NEWS SEBELUMNYA YANG MEMPENGARUHI (PREKURSOR 85%) */}
      {/* ========================================================= */}
      {(() => {
        const releasedPrecursors = currentDetail.precursors.filter(
          (item) => item.is_released !== false && item.actual_val !== null
        );
        const pendingPrecursors = currentDetail.precursors.filter(
          (item) => item.is_released === false || item.actual_val === null
        );

        return (
          <div className="space-y-4">
            {/* A. YANG SUDAH RILIS & MASUK HITUNGAN BOBOT */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl overflow-hidden">
              <div className="flex flex-col justify-between border-b border-slate-800 bg-slate-950/70 px-6 py-4 sm:flex-row sm:items-center gap-2">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="rounded bg-emerald-950 border border-emerald-700 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                      BOBOT 85% • DATA SUDAH RILIS
                    </span>
                    <h2 className="text-base font-black text-white">
                      Hasil News Sebelumnya yang Mempengaruhi {currentDetail.category}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Hanya berita yang <strong className="text-emerald-300">sudah resmi rilis dan memiliki nilai Aktual</strong> di kalender yang dimasukkan ke dalam perhitungan bias XAUUSD.
                  </p>
                </div>
              </div>

              {releasedPrecursors.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 font-mono">
                  Belum ada prekursor resmi yang rilis untuk periode ini.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {releasedPrecursors.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 hover:bg-slate-800/30 transition-colors flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                    >
                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-cyan-950 border border-cyan-800 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                            Bobot {Math.round(item.weight * 100)}%
                          </span>
                          <span className="rounded bg-slate-950 border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300 flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-cyan-400" />
                            <span>{item.release_date || "Jadwal Rilis"}</span>
                          </span>
                          <span className="rounded px-2 py-0.5 font-mono text-[10px] font-bold bg-emerald-950/90 border border-emerald-800 text-emerald-300">
                            ✓ Sudah Rilis
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-white">{item.name}</h3>
                        <p className="text-xs text-slate-400">{item.note}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 min-w-[95px] text-center font-mono">
                          <span className="text-[10px] uppercase text-slate-400 block">AKTUAL</span>
                          <span className="text-sm font-black text-white">
                            {item.actual_val} {item.unit}
                          </span>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 min-w-[85px] text-center font-mono">
                          <span className="text-[10px] uppercase text-slate-400 block">FORECAST</span>
                          <span className="text-sm font-bold text-cyan-300">
                            {item.consensus_val} {item.unit}
                          </span>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-2 min-w-[85px] text-center font-mono">
                          <span className="text-[10px] uppercase text-slate-500 block">PREVIOUS</span>
                          <span className="text-sm font-semibold text-slate-300">
                            {item.previous_val} {item.unit}
                          </span>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 min-w-[80px] text-center font-mono">
                          <span className="text-[10px] uppercase text-slate-500 block">SURPRISE</span>
                          <span
                            className={`text-xs font-bold flex items-center justify-center ${
                              item.surprise_pct > 0
                                ? "text-emerald-400"
                                : item.surprise_pct < 0
                                ? "text-rose-400"
                                : "text-slate-400"
                            }`}
                          >
                            {item.surprise_pct > 0 ? (
                              <ArrowUpRight className="h-3 w-3 mr-0.5" />
                            ) : item.surprise_pct < 0 ? (
                              <ArrowDownRight className="h-3 w-3 mr-0.5" />
                            ) : null}
                            {item.surprise_pct > 0 ? `+${item.surprise_pct}%` : `${item.surprise_pct}%`}
                          </span>
                        </div>

                        <div className="min-w-[165px] flex justify-end">
                          {renderXauImpactBadge(item.signal)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* B. JADWAL MENDATANG (BELUM RILIS - BELUM MASUK HITUNGAN) */}
            {pendingPrecursors.length > 0 && (
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/50 px-6 py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 text-xs font-mono font-bold text-amber-300">
                    <Clock className="h-4 w-4 text-amber-400" />
                    <span>Jadwal Prekursor Mendatang (Belum Rilis — Belum Dimasukkan ke Hitungan Skor)</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    Akan otomatis dihitung setelah tanggal rilis tiba
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {pendingPrecursors.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-200">{item.name}</div>
                        <div className="text-[11px] font-mono text-amber-400/90">
                          ⏳ Jadwal: {item.release_date}
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px] shrink-0">
                        <div className="text-cyan-300">Fc: {item.consensus_val} {item.unit}</div>
                        <div className="text-slate-500">Prev: {item.previous_val} {item.unit}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* 4. REKAM JEJAK RILIS AKTUAL TERBARU DARI KALENDER         */}
      {/* ========================================================= */}
      {relatedReleasedEvents.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl overflow-hidden">
          <div className="border-b border-slate-800 bg-slate-950/60 px-6 py-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                Data Aktual Rilis Kalender Terbaru yang Sudah Keluar (Referensi {currentDetail.category})
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Sumber: Kalender Makro AS (Bulan Berjalan)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Tanggal</th>
                  <th className="py-2.5 px-3">Dampak</th>
                  <th className="py-2.5 px-4">Nama Berita Sebelumnya</th>
                  <th className="py-2.5 px-3 text-right">Aktual</th>
                  <th className="py-2.5 px-3 text-right">Forecast</th>
                  <th className="py-2.5 px-3 text-right">Previous</th>
                  <th className="py-2.5 px-4 text-right">Pengaruh ke XAUUSD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {relatedReleasedEvents.slice(0, 8).map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                      {ev.date} • {ev.time_wib} WIB
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          ev.impact === "HIGH"
                            ? "bg-rose-950 text-rose-300 border border-rose-800"
                            : "bg-amber-950 text-amber-300 border border-amber-800"
                        }`}
                      >
                        {ev.impact}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">{ev.title}</td>
                    <td className="py-3 px-3 text-right font-mono font-black text-emerald-300">
                      {ev.actual}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-cyan-300">
                      {ev.forecast || "-"}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-400">
                      {ev.previous || "-"}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {renderXauImpactBadge(ev.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. FAKTOR PENDUKUNG ORANG US SANA (REAL-WORLD 15%)        */}
      {/* ========================================================= */}
      <div className="rounded-2xl border border-amber-800/50 bg-gradient-to-br from-amber-950/20 via-slate-900 to-slate-950 p-6 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                  includeRealWorld
                    ? "bg-amber-950 border-amber-700 text-amber-300"
                    : "bg-slate-800 border-slate-600 text-slate-300"
                }`}>
                  {includeRealWorld
                    ? "BOBOT 15% (DIGABUNGKAN) • KONDISI WARGA US"
                    : "REFERENSI TERPISAH (0% BOBOT — TIDAK DICAMPUR KE SKOR)"}
                </span>
                <h2 className="text-base font-black text-white">
                  Kondisi Riil Masyarakat & Konsumen di Amerika Serikat
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Data aktivitas warga AS sehari-hari (lapangan kerja, harga bensin SPBU, ekspektasi belanja) sebagai konfirmasi tambahan arah XAUUSD.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {renderXauImpactBadge(currentDetail.real_world_factor.signal)}
          </div>
        </div>

        {/* Highlighted Factor for Current News */}
        <div className="rounded-xl border border-amber-700/40 bg-slate-950/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
              Faktor Lapangan Utama untuk {currentDetail.category}:
            </div>
            <h3 className="text-sm font-bold text-white">
              {currentDetail.real_world_factor.name}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentDetail.real_world_factor.explanation}
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-center font-mono min-w-[140px]">
            <span className="text-[10px] text-slate-400 block">Nilai Terkini</span>
            <span className="text-xl font-black text-amber-300">
              {currentDetail.real_world_factor.current_value}{" "}
              {currentDetail.real_world_factor.unit}
            </span>
            <span className="block text-[11px] text-slate-400 mt-0.5">
              Prev: {currentDetail.real_world_factor.previous_value}{" "}
              {currentDetail.real_world_factor.unit} (
              {currentDetail.real_world_factor.change_pct > 0 ? "+" : ""}
              {currentDetail.real_world_factor.change_pct}%)
            </span>
          </div>
        </div>

        {/* 3 Street-Level US Citizen Indicators */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Gas Pump Price */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                <Fuel className="h-4 w-4 text-amber-400" />
                <span>Harga Bensin SPBU AS</span>
              </span>
              <span className="font-mono text-xs font-bold text-emerald-400">
                {pulse?.gas_pump_price?.change_pct ?? -1.91}%
              </span>
            </div>
            <div className="font-mono text-lg font-black text-white">
              ${pulse?.gas_pump_price?.current ?? 3.08}
              <span className="text-xs font-normal text-slate-400">/galon</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {pulse?.gas_pump_price?.impact_note ??
                "Penurunan harga BBM di pompa SPBU mengurangi tekanan inflasi energi warga AS."}
            </p>
          </div>

          {/* Consumer Labor Sentiment */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                <Users className="h-4 w-4 text-cyan-400" />
                <span>Kesulitan Cari Kerja Warga AS</span>
              </span>
              <span className="font-mono text-xs font-bold text-cyan-400">
                {pulse?.consumer_labor_sentiment?.change_pct ?? -7.03}%
              </span>
            </div>
            <div className="font-mono text-lg font-black text-white">
              {pulse?.consumer_labor_sentiment?.current ?? 17.2}%
              <span className="text-xs font-normal text-slate-400"> (Solid)</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {pulse?.consumer_labor_sentiment?.impact_note ??
                "Lebih sedikit warga AS yang mengeluh sulit mencari kerja → Ekonomi masih kuat → Cenderung menekan XAUUSD."}
            </p>
          </div>

          {/* UMich Inflation Expectation */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                <Flame className="h-4 w-4 text-rose-400" />
                <span>Ekspektasi Inflasi Warga AS</span>
              </span>
              <span className="font-mono text-xs font-bold text-slate-300">
                1-Yr UMich
              </span>
            </div>
            <div className="font-mono text-lg font-black text-white">
              {pulse?.inflation_expectation?.current ?? 3.0}%
              <span className="text-xs font-normal text-slate-400"> / thn</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {pulse?.inflation_expectation?.impact_note ??
                "Ekspektasi inflasi konsumen AS stabil di kisaran 3.0%, membuat The Fed tidak terburu-buru memangkas suku bunga."}
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 6. PLAYBOOK KHUSUS XAUUSD (GOLD)                          */}
      {/* ========================================================= */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
          <Coins className="h-5 w-5 text-amber-400" />
          <div>
            <h3 className="text-base font-black text-white uppercase tracking-wide">
              Skenario Trading Khusus XAUUSD (Gold)
            </h3>
            <p className="text-xs text-slate-400">
              Panduan reaksi harga Emas saat berita {currentDetail.category} dirilis ({meta.schedule}).
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-cyan-950 bg-cyan-950/30 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
            Kesimpulan Analisis Model:
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            {currentDetail.executive_summary}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Scenario 1: Primary */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-amber-300">
              📌 Skenario Utama (Sesuai Bias Model)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentDetail.trading_playbook["XAUUSD (Gold)"] ||
                (isXauBearish
                  ? "Jika Aktual lebih tinggi dari Konsensus (Beat), USD menguat dan XAUUSD berpotensi turun tajam mencari area support terdekat."
                  : "Jika Aktual lebih rendah dari Konsensus (Miss), USD melemah dan XAUUSD berpotensi rally naik menembus resistance.")}
            </p>
          </div>

          {/* Scenario 2: Alternative */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-cyan-300">
              🔄 Skenario Kejutan (Jika Data Berlawanan)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isXauBearish
                ? `Jika angka rilis ternyata meleset jauh di bawah konsensus (< ${currentDetail.consensus_numeric}${currentDetail.unit}), XAUUSD berpotensi berbalik arah naik (spike bullish) akibat pelemahan Dolar.`
                : `Jika angka rilis ternyata jauh lebih kuat dari konsensus (> ${currentDetail.consensus_numeric}${currentDetail.unit}), XAUUSD berpotensi mengalami tekanan jual (spike bearish) karena penguatan Dolar.`}
            </p>
          </div>
        </div>

        {currentDetail.trading_playbook["Rekomendasi"] && (
          <div className="flex items-start space-x-2 rounded-xl bg-amber-950/30 border border-amber-900/40 p-3 text-xs text-amber-300/90">
            <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Manajemen Risiko XAUUSD:</strong> {currentDetail.trading_playbook["Rekomendasi"]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
