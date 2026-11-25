"use client";

import React from "react";
import { PredictionDetail } from "@/types";
import { ArrowUpRight, TrendingUp, TrendingDown, Minus, Clock, ExternalLink } from "lucide-react";

interface EventOverviewCardProps {
  prediction: PredictionDetail;
  onSelect: (category: string) => void;
}

export const EventOverviewCard: React.FC<EventOverviewCardProps> = ({
  prediction,
  onSelect,
}) => {
  const isBull = prediction.dominant_bias === "BULLISH_USD";
  const isBear = prediction.dominant_bias === "BEARISH_USD";

  return (
    <div
      onClick={() => onSelect(prediction.category)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl transition-all duration-300 hover:border-cyan-500/50 hover:bg-slate-900/90 hover:shadow-cyan-500/10"
    >
      {/* Top row: Category tag & Bias pill */}
      <div className="flex items-center justify-between">
        <span className="rounded-lg bg-slate-800/80 px-2.5 py-1 font-mono text-xs font-bold text-white border border-slate-700">
          {prediction.category}
        </span>

        <span
          className={`inline-flex items-center space-x-1 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
            isBull
              ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
              : isBear
              ? "bg-rose-950 text-rose-300 border border-rose-800"
              : "bg-amber-950 text-amber-300 border border-amber-800"
          }`}
        >
          {isBull ? (
            <TrendingUp className="h-3 w-3" />
          ) : isBear ? (
            <TrendingDown className="h-3 w-3" />
          ) : (
            <Minus className="h-3 w-3" />
          )}
          <span>{prediction.dominant_bias.replace("_", " ")}</span>
        </span>
      </div>

      {/* Title */}
      <h3 className="mt-3 text-base font-bold text-white transition-colors group-hover:text-cyan-300">
        {prediction.event_title}
      </h3>
      <div className="text-[11px] font-mono text-cyan-400 mt-0.5">
        {prediction.target_period || "Periode November 2026"}
      </div>

      {/* Prediction Metrics Box */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
            Konsensus Pasar
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-slate-300">
            {prediction.consensus_numeric} {prediction.unit}
          </div>
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-medium">
            Proyeksi Model
          </div>
          <div className="mt-0.5 font-mono text-base font-extrabold text-cyan-300">
            {prediction.model_predicted_val} {prediction.unit}
          </div>
        </div>
      </div>

      {/* Probability Progress Bar */}
      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-slate-400 font-medium">Probabilitas Beat Forecast:</span>
          <span className="font-mono font-bold text-emerald-400">
            {prediction.prob_beat}%
          </span>
        </div>

        {/* Dual color progress track */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800 flex">
          <div
            style={{ width: `${prediction.prob_beat}%` }}
            className="h-full bg-emerald-500 transition-all duration-500"
          />
          <div
            style={{ width: `${prediction.prob_miss}%` }}
            className="h-full bg-rose-500 transition-all duration-500"
          />
        </div>

        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>Beat: {prediction.prob_beat}%</span>
          <span>Miss: {prediction.prob_miss}%</span>
        </div>
      </div>

      {/* Bottom info link */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3 text-xs text-slate-400">
        <span className="text-[11px] text-slate-400">
          Range: <strong className="text-slate-300 font-mono">{prediction.model_range_low} - {prediction.model_range_high}{prediction.unit}</strong>
        </span>
        <span className="flex items-center space-x-1 text-cyan-400 font-semibold group-hover:translate-x-0.5 transition-transform">
          <span>Bedah Prekursor</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
};
