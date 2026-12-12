"use client";

import React, { useMemo } from "react";
import { EventCategory, PredictionDetail } from "@/types";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Minus,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface XauusdPredictionViewProps {
  predictions: PredictionDetail[];
  selectedCategory: EventCategory;
  onSelectCategory: (cat: EventCategory) => void;
  onBackToCalendar: () => void;
}

const formatScheduleWIB = (isoStr?: string, fallback: string = "-") => {
  if (!isoStr) return fallback;
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return fallback;
    const datePart = d.toLocaleDateString("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d
      .toLocaleTimeString("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
      .replace(".", ":");
    return `${datePart} · ${timePart} WIB`;
  } catch {
    return fallback;
  }
};

const TARGET_META: Record<
  "NFP" | "CPI" | "PPI" | "FOMC",
  { label: string; focus: string }
> = {
  NFP: { label: "Non-Farm Payrolls", focus: "Tenaga Kerja" },
  CPI: { label: "Consumer Price Index", focus: "Inflasi Konsumen" },
  PPI: { label: "Producer Price Index", focus: "Inflasi Produsen" },
  FOMC: { label: "FOMC Rate Decision", focus: "Suku Bunga The Fed" },
};

function fmtVal(val: number | null, unit: string): string {
  if (val === null || val === undefined) return "—";
  return unit === "%" ? `${val}%` : unit ? `${val} ${unit}` : `${val}`;
}

export const XauusdPredictionView: React.FC<XauusdPredictionViewProps> = ({
  predictions,
  selectedCategory,
  onSelectCategory,
  onBackToCalendar,
}) => {
  const currentDetail =
    predictions.find((p) => p.category === selectedCategory) || predictions[0];

  const xauBias = useMemo(() => {
    if (!currentDetail) return "NEUTRAL";
    if (currentDetail.xau_bias) return currentDetail.xau_bias;
    if (currentDetail.dominant_bias === "BULLISH_USD") return "BEARISH_XAU";
    if (currentDetail.dominant_bias === "BEARISH_USD") return "BULLISH_XAU";
    return "NEUTRAL";
  }, [currentDetail]);

  if (!currentDetail) return null;

  const isXauBearish = xauBias === "BEARISH_XAU";
  const isXauBullish = xauBias === "BULLISH_XAU";
  const probXauDown = currentDetail.prob_beat;
  const probXauUp = currentDetail.prob_miss;
  const scheduleWib = formatScheduleWIB(currentDetail.scheduled_datetime);

  const releasedPrecursors = currentDetail.precursors.filter(
    (item) => item.is_released !== false && item.actual_val !== null
  );
  const pendingPrecursors = currentDetail.precursors.filter(
    (item) => item.is_released === false || item.actual_val === null
  );

  const renderXauBadge = (xauImpact?: string) => {
    if (xauImpact === "BULLISH_XAU") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
          <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
          <span>Bias Bullish XAU/USD</span>
        </span>
      );
    }
    if (xauImpact === "BEARISH_XAU") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-300">
          <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
          <span>Bias Bearish XAU/USD</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-300">
        <Minus className="h-3.5 w-3.5 text-slate-400" />
        <span>Netral XAU/USD</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBackToCalendar}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Kalender USD</span>
        </button>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span>Model: 100% Indikator Ekonomi Resmi AS</span>
          <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-bold text-amber-300">
            Acuan: XAU/USD
          </span>
        </div>
      </div>

      {/* Balanced 4-Pillar Event Selector */}
      <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {(["NFP", "CPI", "PPI", "FOMC"] as const).map((cat) => {
          const pred = predictions.find((p) => p.category === cat);
          const isSelected = selectedCategory === cat;
          const meta = TARGET_META[cat];
          const itemBias =
            pred?.xau_bias ||
            (pred?.dominant_bias === "BULLISH_USD"
              ? "BEARISH_XAU"
              : pred?.dominant_bias === "BEARISH_USD"
              ? "BULLISH_XAU"
              : "NEUTRAL");

          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`flex flex-col justify-between rounded-2xl border p-3.5 sm:p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? "border-amber-500/60 bg-[#141B29] ring-1 ring-amber-500/30"
                  : "border-slate-800/90 bg-[#0F141E] hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${
                    isSelected
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-800 text-slate-200"
                  }`}
                >
                  {cat}
                </span>

                {pred?.is_target_released ? (
                  <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                    Rilis: {pred.target_actual_raw}
                  </span>
                ) : (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      itemBias === "BULLISH_XAU"
                        ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : itemBias === "BEARISH_XAU"
                        ? "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                        : "border border-slate-700 bg-slate-800/70 text-slate-300"
                    }`}
                  >
                    {itemBias === "BULLISH_XAU"
                      ? "Bullish XAU"
                      : itemBias === "BEARISH_XAU"
                      ? "Bearish XAU"
                      : "Netral"}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <div className="text-sm font-bold text-white truncate">{meta.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{meta.focus}</div>
                <div className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-slate-400 truncate">
                  <Calendar className="h-3 w-3 text-amber-400 shrink-0" />
                  <span className="truncate">
                    {formatScheduleWIB(pred?.scheduled_datetime)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Spotlight Overview & Probability Split */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0F141E] p-4 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Bias & Executive Summary */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-bold text-amber-300">
                {currentDetail.category}
              </span>
              <span className="rounded-md border border-slate-800 bg-[#090C12] px-2.5 py-0.5 text-slate-300">
                {currentDetail.is_estimated_schedule ? `Estimasi Jadwal: ${scheduleWib}` : scheduleWib}
              </span>
              {currentDetail.target_period && (
                <span className="rounded-md border border-slate-800 bg-[#090C12] px-2.5 py-0.5 text-slate-400">
                  {currentDetail.target_period}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {currentDetail.event_title}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {currentDetail.executive_summary}
              </p>
            </div>

            {/* Previous Cycle Release Reference (when rolled forward or for context) */}
            {currentDetail.last_released_actual_raw && (
              <div className="rounded-xl border border-slate-800 bg-[#090C12] p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>
                    Rilis Siklus Terakhir ({currentDetail.last_released_date})
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                  <span>
                    Aktual:{" "}
                    <strong className="text-white">{currentDetail.last_released_actual_raw}</strong>
                  </span>
                  {currentDetail.last_released_forecast_raw && (
                    <span className="text-slate-400">
                      Konsensus: {currentDetail.last_released_forecast_raw}
                    </span>
                  )}
                  {currentDetail.last_released_status && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        currentDetail.last_released_status === "BEAT"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : currentDetail.last_released_status === "MISS"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {currentDetail.last_released_status}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Directional Verdict Box */}
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                isXauBullish
                  ? "border-emerald-500/35 bg-emerald-500/10"
                  : isXauBearish
                  ? "border-rose-500/35 bg-rose-500/10"
                  : "border-slate-700/80 bg-[#090C12]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                    isXauBullish
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                      : isXauBearish
                      ? "border-rose-500/40 bg-rose-500/15 text-rose-400"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                  }`}
                >
                  {isXauBullish ? (
                    <TrendingUp className="h-5 w-5" />
                  ) : isXauBearish ? (
                    <TrendingDown className="h-5 w-5" />
                  ) : (
                    <Minus className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Bias Fundamental XAU/USD
                  </div>
                  <div
                    className={`text-base sm:text-lg font-bold ${
                      isXauBullish
                        ? "text-emerald-300"
                        : isXauBearish
                        ? "text-rose-300"
                        : "text-white"
                    }`}
                  >
                    {isXauBullish
                      ? "Bullish XAU/USD (Cenderung Menguat)"
                      : isXauBearish
                      ? "Bearish XAU/USD (Cenderung Tertekan)"
                      : "Netral / Berimbang"}
                  </div>
                </div>
              </div>

              <div className="font-mono text-left sm:text-right">
                <span className="text-[10px] uppercase text-slate-400 block">Keyakinan</span>
                <span className="text-xs font-bold text-white">{currentDetail.bias_strength}</span>
              </div>
            </div>
          </div>

          {/* Right: Quantitative Forecast & Probability */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#090C12] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Distribusi Probabilitas
              </span>
              <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                Skor Agregat:{" "}
                <span
                  className={
                    currentDetail.composite_score < 0
                      ? "text-emerald-400"
                      : currentDetail.composite_score > 0
                      ? "text-rose-400"
                      : "text-slate-200"
                  }
                >
                  {currentDetail.composite_score > 0
                    ? `+${currentDetail.composite_score}`
                    : currentDetail.composite_score}
                </span>
              </span>
            </div>

            {/* Probability Bar */}
            <div className="space-y-2">
              <div className="flex justify-between gap-2 font-mono text-[11px] font-semibold tabular-nums">
                <span className="text-rose-400">Beat · XAU Turun {probXauDown}%</span>
                <span className="text-emerald-400">Miss · XAU Naik {probXauUp}%</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-rose-500 transition-all duration-500"
                  style={{ width: `${probXauDown}%` }}
                />
                <div
                  className="bg-slate-600 transition-all duration-500"
                  style={{ width: `${currentDetail.prob_meet_or_neutral}%` }}
                />
                <div
                  className="bg-emerald-500 transition-all duration-500"
                  style={{ width: `${probXauUp}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 font-mono tabular-nums">
                <span>Beat Konsensus: {probXauDown}%</span>
                <span>Netral: {currentDetail.prob_meet_or_neutral}%</span>
                <span>Miss Konsensus: {probXauUp}%</span>
              </div>
            </div>

            {/* Numeric Estimates */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono tabular-nums">
              <div className="rounded-lg border border-slate-800 bg-[#0F141E] p-2.5 text-center">
                <div className="text-[10px] text-slate-400">Konsensus</div>
                <div className="mt-1 text-xs sm:text-sm font-bold text-white">
                  {currentDetail.consensus_raw
                    ? currentDetail.consensus_raw
                    : currentDetail.is_estimated_schedule
                    ? "Menunggu"
                    : `${currentDetail.consensus_numeric}${currentDetail.unit}`}
                </div>
              </div>
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-center">
                <div className="text-[10px] text-amber-300 font-semibold">Estimasi Model</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {currentDetail.is_estimated_schedule && releasedPrecursors.length === 0
                    ? "Menunggu"
                    : `${currentDetail.model_predicted_val}${currentDetail.unit}`}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0F141E] p-2.5 text-center">
                <div className="text-[10px] text-slate-400">
                  {currentDetail.is_estimated_schedule ? "Prev (Aktual Lalu)" : "Rentang"}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-200">
                  {currentDetail.is_estimated_schedule && currentDetail.previous_raw
                    ? currentDetail.previous_raw
                    : `${currentDetail.model_range_low}–${currentDetail.model_range_high}${currentDetail.unit}`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supporting Indicators + Logical/Fundamental Reasoning */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0F141E] overflow-hidden shadow-sm">
        <div className="border-b border-slate-800/80 bg-[#0B0F17] px-4 py-4 sm:px-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Indikator Pendukung &amp; Alasan Fundamental ({currentDetail.category})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Menampilkan indikator yang sudah masuk hitungan skor dan indikator yang masih menunggu rilis sebelum {currentDetail.category}.
              </p>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300">
                {releasedPrecursors.length} / {currentDetail.precursors.length} Rilis
              </span>
              {pendingPrecursors.length > 0 ? (
                <span className="rounded-md border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-300">
                  {pendingPrecursors.length} Belum Keluar
                </span>
              ) : (
                <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-slate-300">
                  Lengkap (0 Menunggu)
                </span>
              )}
            </div>
          </div>

          {/* Data Readiness Progress + Upcoming Alert */}
          <div className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${
                    currentDetail.precursors.length > 0
                      ? Math.round(
                          (releasedPrecursors.length / currentDetail.precursors.length) * 100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>

            {pendingPrecursors.length > 0 && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200">
                <strong className="text-amber-300">Belum keluar sebelum rilis {currentDetail.category}: </strong>
                <span>
                  {pendingPrecursors
                    .map((p) => `${p.name} (${p.release_date})`)
                    .join(" · ")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Pending Indicators Section (Belum Keluar) */}
        {pendingPrecursors.length > 0 && (
          <div className="border-b border-slate-800/80 bg-[#0C111A]">
            <div className="px-4 py-2.5 sm:px-6 border-b border-slate-800/60 flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>Indikator Belum Keluar (Menunggu Rilis Sebelum {currentDetail.category})</span>
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Belum masuk hitungan skor saat ini
              </span>
            </div>

            <div className="divide-y divide-slate-800/60">
              {pendingPrecursors.map((item, idx) => (
                <div key={`pending-${idx}`} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-bold text-white">
                          Bobot {Math.round(item.weight * 100)}%
                        </span>
                        <span className="rounded border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
                          Menunggu Rilis · {item.release_date}
                        </span>
                        {item.last_released_ref && (
                          <span className="rounded border border-slate-800 bg-[#090C12] px-2 py-0.5 text-slate-400">
                            {item.last_released_ref}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-white">{item.name}</h3>
                        <span className="text-[11px] text-slate-400">· {item.category}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-[#090C12] px-3.5 py-2 font-mono tabular-nums text-center shrink-0">
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Aktual</span>
                        <span className="text-xs font-semibold text-amber-300">Belum rilis</span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Konsensus</span>
                        <span className="text-xs font-semibold text-slate-200">
                          {fmtVal(item.consensus_val, item.unit)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Previous</span>
                        <span className="text-xs text-slate-400">
                          {fmtVal(item.previous_val, item.unit)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-r-xl border border-slate-800/80 border-l-2 border-l-amber-500/70 bg-[#0B1019] px-3.5 py-2.5">
                    <div className="flex items-start gap-2">
                      <Info className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-300 leading-relaxed">
                        <span className="font-semibold text-slate-200">Dampak yang Ditunggu: </span>
                        {item.fundamental_reason || item.note}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Released Indicators Section (Sudah Masuk Skor) */}
        <div className="px-4 py-2.5 sm:px-6 border-b border-slate-800/60 bg-[#0D121B] flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Indikator Sudah Rilis (Masuk Hitungan Skor {currentDetail.category})</span>
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {releasedPrecursors.length} Indikator
          </span>
        </div>

        <div className="divide-y divide-slate-800/70">
          {releasedPrecursors.length === 0 ? (
            <div className="px-4 py-6 sm:px-6 text-xs text-slate-400">
              Belum ada indikator pendukung yang rilis untuk siklus {currentDetail.target_period || currentDetail.category}. Skor prediksi akan otomatis terhitung begitu rilis indikator pertama keluar.
            </div>
          ) : (
            releasedPrecursors.map((item, idx) => {
            const released = item.is_released !== false && item.actual_val !== null;
            const impactColor =
              item.impact_level === "HIGH"
                ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                : item.impact_level === "LOW"
                ? "border-slate-700 bg-slate-800/80 text-slate-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300";

            const reasonBorder =
              item.xau_impact === "BULLISH_XAU"
                ? "border-l-emerald-500"
                : item.xau_impact === "BEARISH_XAU"
                ? "border-l-rose-500"
                : "border-l-slate-600";

            return (
              <div key={idx} className="p-4 sm:p-5 space-y-3.5">
                {/* Top Meta + Figures */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-bold text-white">
                        Bobot {Math.round(item.weight * 100)}%
                      </span>
                      <span className={`rounded border px-2 py-0.5 font-bold ${impactColor}`}>
                        {item.impact_level || "MEDIUM"}
                      </span>
                      <span className="rounded border border-slate-800 bg-[#090C12] px-2 py-0.5 text-slate-300 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{item.release_date}</span>
                      </span>
                      <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-300">
                        Sudah Rilis
                      </span>
                      {item.next_upcoming_date && (
                        <span className="rounded border border-slate-800 bg-[#090C12] px-2 py-0.5 text-slate-400">
                          Rilis berikutnya: {item.next_upcoming_date}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-white">{item.name}</h3>
                      <span className="text-[11px] text-slate-400">· {item.category}</span>
                    </div>
                  </div>

                  {/* Numeric Metrics + XAU Badge */}
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
                    <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-800 bg-[#090C12] px-3 py-2 font-mono tabular-nums text-center">
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Aktual</span>
                        <span
                          className={`text-xs sm:text-sm font-bold ${
                            released ? "text-white" : "text-slate-500"
                          }`}
                        >
                          {fmtVal(item.actual_val, item.unit)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Konsensus</span>
                        <span className="text-xs font-semibold text-slate-200">
                          {fmtVal(item.consensus_val, item.unit)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Previous</span>
                        <span className="text-xs text-slate-400">
                          {fmtVal(item.previous_val, item.unit)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[9px] uppercase text-slate-500">Deviasi</span>
                        <span
                          className={`text-xs font-bold ${
                            !released
                              ? "text-slate-500"
                              : item.xau_impact === "BULLISH_XAU"
                              ? "text-emerald-400"
                              : item.xau_impact === "BEARISH_XAU"
                              ? "text-rose-400"
                              : "text-slate-300"
                          }`}
                        >
                          {released
                            ? `${item.surprise_pct > 0 ? "+" : ""}${item.surprise_pct}%`
                            : "—"}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">{renderXauBadge(item.xau_impact)}</div>
                  </div>
                </div>

                {/* Logical / Fundamental Explanation Box */}
                <div
                  className={`rounded-r-xl border border-slate-800/80 border-l-2 ${reasonBorder} bg-[#0B1019] px-3.5 py-2.5`}
                >
                  <div className="flex items-start gap-2">
                    <Info className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-300 leading-relaxed">
                      <span className="font-semibold text-slate-200">Alasan Fundamental: </span>
                      {item.fundamental_reason || item.note}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
          )}
        </div>
      </section>

      {/* Concise Tactical XAU/USD Scenarios */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0F141E] p-4 sm:p-6 space-y-4 shadow-sm">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white">
            Skenario Reaksi XAU/USD ({currentDetail.category})
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Panduan arah pergerakan harga emas berdasarkan deviasi rilis terhadap konsensus pasar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#090C12] p-4 space-y-1.5">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Skenario Utama (Bias Model)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentDetail.trading_playbook["XAUUSD (Gold)"]}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090C12] p-4 space-y-1.5">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Skenario Berlawanan (Kejutan Data)
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentDetail.trading_playbook["Skenario Berlawanan"]}
            </p>
          </div>
        </div>

        {currentDetail.trading_playbook["Rekomendasi"] && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-200/90">
            <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-amber-300">Manajemen Risiko: </strong>
              {currentDetail.trading_playbook["Rekomendasi"]}
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
