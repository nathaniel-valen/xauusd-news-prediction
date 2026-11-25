"use client";

import React from "react";
import { RealWorldConfluence } from "@/types";
import { Fuel, Users, Eye, Sparkles } from "lucide-react";

interface RealWorldConfluenceCardProps {
  factor: RealWorldConfluence;
  modifierScore: number;
}

export const RealWorldConfluenceCard: React.FC<RealWorldConfluenceCardProps> = ({
  factor,
  modifierScore,
}) => {
  const isBull = factor.signal === "BULLISH_USD";
  const isBear = factor.signal === "BEARISH_USD";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-900/40 bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 p-5 shadow-xl">
      {/* Decorative accent */}
      <div className="absolute right-0 top-0 h-28 w-28 bg-amber-500/5 blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="rounded bg-amber-950 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-800">
                FAKTOR PENDUKUNG (15%)
              </span>
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Real-World Ground Confluence
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 text-xs">
          <span className="text-slate-400">Modifier Score:</span>
          <span
            className={`font-mono font-bold ${
              modifierScore > 0 ? "text-emerald-400" : modifierScore < 0 ? "text-rose-400" : "text-slate-300"
            }`}
          >
            {modifierScore > 0 ? `+${modifierScore}` : modifierScore} pts
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5">
          <div className="text-[11px] text-slate-400">Indikator Lapangan AS</div>
          <div className="mt-1 font-bold text-white text-sm">{factor.name}</div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="font-mono text-xl font-black text-amber-300">
              {factor.current_value} {factor.unit}
            </span>
            <span
              className={`font-mono text-xs font-semibold ${
                factor.change_pct > 0 ? "text-emerald-400" : factor.change_pct < 0 ? "text-rose-400" : "text-slate-400"
              }`}
            >
              {factor.change_pct > 0 ? `+${factor.change_pct}%` : `${factor.change_pct}%`}
            </span>
          </div>
        </div>

        <div className="sm:col-span-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 flex flex-col justify-between">
          <div>
            <div className="text-[11px] text-slate-400">Headline Lapangan</div>
            <div className="mt-0.5 font-bold text-slate-200 text-xs">{factor.headline}</div>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              {factor.explanation}
            </p>
          </div>
          <div className="mt-2 text-[10px] text-amber-400/90 font-medium">
            💡 Prinsip: Hanya berperan 15% sebagai filter penentu & konfirmasi deviasi, tanpa mendominasi data resmi.
          </div>
        </div>
      </div>
    </div>
  );
};
