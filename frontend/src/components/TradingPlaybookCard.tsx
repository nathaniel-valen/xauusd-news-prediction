"use client";

import React from "react";
import { Compass, ShieldAlert, Coins } from "lucide-react";

interface TradingPlaybookCardProps {
  playbook: Record<string, string>;
  executiveSummary: string;
}

export const TradingPlaybookCard: React.FC<TradingPlaybookCardProps> = ({
  playbook,
  executiveSummary,
}) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
          <Compass className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Trading Action Playbook & Analisis Institusional
          </h3>
          <p className="text-[11px] text-slate-400">
            Panduan reaksi mata uang utama (EURUSD, USDJPY, XAUUSD) menjelang dan sesaat pasca rilis data.
          </p>
        </div>
      </div>

      {/* Executive Summary Box */}
      <div className="mt-4 rounded-xl border border-cyan-950 bg-cyan-950/30 p-3.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
          Executive Intelligence Summary:
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">{executiveSummary}</p>
      </div>

      {/* Pairs Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {["EURUSD", "USDJPY", "XAUUSD (Gold)"].map((pairKey) => {
          const text = playbook[pairKey] || "Konsolidasi teknikal.";
          return (
            <div
              key={pairKey}
              className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white tracking-wider">
                    {pairKey}
                  </span>
                  <Coins className="h-3.5 w-3.5 text-slate-500" />
                </div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pro Risk Warning */}
      {playbook["Rekomendasi"] && (
        <div className="mt-3.5 flex items-start space-x-2 rounded-lg bg-amber-950/30 border border-amber-900/40 p-2.5 text-xs text-amber-300/90">
          <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Pro Tip:</strong> {playbook["Rekomendasi"]}
          </span>
        </div>
      )}
    </div>
  );
};
