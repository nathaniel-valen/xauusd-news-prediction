"use client";

import React from "react";
import { PrecursorItem } from "@/types";
import { CheckCircle2, AlertCircle, HelpCircle, ArrowUpRight, ArrowDownRight, Minus, Calendar } from "lucide-react";

interface PrecursorTableProps {
  precursors: PrecursorItem[];
  officialScore: number;
  targetPeriod?: string;
}

export const PrecursorTable: React.FC<PrecursorTableProps> = ({
  precursors,
  officialScore,
  targetPeriod,
}) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      {/* Header */}
      <div className="flex flex-col justify-between border-b border-slate-800 bg-slate-950/40 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[11px] font-bold text-cyan-400 border border-cyan-800">
              BOBOT 85%
            </span>
            <h3 className="text-base font-bold text-white">Matriks Prekursor Resmi (Official Leading Indicators)</h3>
          </div>
          <div className="flex items-center space-x-2 mt-1 text-xs">
            <span className="text-slate-400">Target Proyeksi:</span>
            <span className="font-mono font-bold text-cyan-300 flex items-center space-x-1">
              <Calendar className="h-3 w-3 text-cyan-400" />
              <span>{targetPeriod || "Data Ketenagakerjaan Bulan November 2026"}</span>
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center space-x-2 sm:mt-0">
          <span className="text-xs text-slate-400">Skor Gabungan Prekursor:</span>
          <span
            className={`font-mono text-sm font-bold ${
              officialScore > 0 ? "text-emerald-400" : officialScore < 0 ? "text-rose-400" : "text-slate-300"
            }`}
          >
            {officialScore > 0 ? `+${officialScore}` : officialScore} / 100
          </span>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800/80 bg-slate-950/60 font-semibold text-slate-400">
            <tr>
              <th className="py-3 px-4">Nama Indikator Prekursor</th>
              <th className="py-3 px-3 text-center">Periode Data</th>
              <th className="py-3 px-3">Kategori</th>
              <th className="py-3 px-3 text-center">Bobot</th>
              <th className="py-3 px-3 text-right">Previous</th>
              <th className="py-3 px-3 text-right">Konsensus</th>
              <th className="py-3 px-3 text-right">Aktual</th>
              <th className="py-3 px-3 text-right">Kejutan (Surprise)</th>
              <th className="py-3 px-4 text-center">Sinyal Bias USD</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {precursors.map((item, idx) => {
              const isBull = item.signal === "BULLISH_USD";
              const isBear = item.signal === "BEARISH_USD";

              return (
                <tr key={idx} className="transition-colors hover:bg-slate-800/30">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{item.name}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">{item.note}</div>
                  </td>

                  {/* Periode Data Badge */}
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <span className="font-mono text-[10px] font-semibold text-cyan-300 bg-cyan-950/70 border border-cyan-800/70 px-2 py-0.5 rounded-md">
                      {item.data_period || "Nov 2026"}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-slate-300 whitespace-nowrap">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {item.category}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-center font-mono font-medium text-cyan-400">
                    {Math.round(item.weight * 100)}%
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono text-slate-400 whitespace-nowrap">
                    {item.previous_val} {item.unit}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono text-slate-300 whitespace-nowrap">
                    {item.consensus_val} {item.unit}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono font-bold text-white whitespace-nowrap">
                    {item.actual_val} {item.unit}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono font-medium whitespace-nowrap">
                    <span
                      className={`inline-flex items-center space-x-0.5 ${
                        item.surprise_pct > 0
                          ? "text-emerald-400"
                          : item.surprise_pct < 0
                          ? "text-rose-400"
                          : "text-slate-400"
                      }`}
                    >
                      {item.surprise_pct > 0 ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : item.surprise_pct < 0 ? (
                        <ArrowDownRight className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                      <span>{item.surprise_pct > 0 ? `+${item.surprise_pct}%` : `${item.surprise_pct}%`}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center space-x-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isBull
                          ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                          : isBear
                          ? "bg-rose-950/80 text-rose-300 border border-rose-800"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {isBull ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      ) : isBear ? (
                        <AlertCircle className="h-3 w-3 text-rose-400" />
                      ) : (
                        <HelpCircle className="h-3 w-3 text-slate-400" />
                      )}
                      <span>{item.status_label}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
