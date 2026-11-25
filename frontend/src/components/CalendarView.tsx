"use client";

import React from "react";
import { EconomicEvent } from "@/types";
import { CalendarDays, AlertTriangle, ArrowRight } from "lucide-react";

interface CalendarViewProps {
  events: EconomicEvent[];
  onSelectCategory: (category: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ events, onSelectCategory }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      <div className="flex flex-col justify-between border-b border-slate-800 bg-slate-950/40 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <CalendarDays className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-white">Live High-Impact Economic Calendar (USD)</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Daftar rilis data ekonomi berdampak tinggi yang sedang dipantau oleh engine prediksi kami.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800/80 bg-slate-950/60 font-semibold text-slate-400">
            <tr>
              <th className="py-3 px-4">Tanggal & Waktu</th>
              <th className="py-3 px-3">Mata Uang</th>
              <th className="py-3 px-3">Dampak</th>
              <th className="py-3 px-4">Nama Berita Ekonomi</th>
              <th className="py-3 px-3 text-right">Konsensus (Forecast)</th>
              <th className="py-3 px-3 text-right">Previous</th>
              <th className="py-3 px-4 text-center">Tindakan Model</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {events.map((ev, idx) => (
              <tr key={idx} className="transition-colors hover:bg-slate-800/30">
                <td className="py-3.5 px-4 font-mono text-slate-300">
                  <div className="font-semibold text-white">{ev.date}</div>
                  <div className="text-[11px] text-slate-500">{ev.time || "13:30"} WIB / EST</div>
                </td>

                <td className="py-3.5 px-3">
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-200">
                    {ev.country}
                  </span>
                </td>

                <td className="py-3.5 px-3">
                  <span className="inline-flex items-center space-x-1 rounded bg-rose-950/80 border border-rose-800 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                    <AlertTriangle className="h-3 w-3 text-rose-400" />
                    <span>HIGH</span>
                  </span>
                </td>

                <td className="py-3.5 px-4">
                  <div className="font-bold text-white text-sm">{ev.title}</div>
                  <div className="text-[11px] text-cyan-400/90 font-mono">
                    Kategori: {ev.category}
                  </div>
                </td>

                <td className="py-3.5 px-3 text-right font-mono font-bold text-white">
                  {ev.forecast || "--"}
                </td>

                <td className="py-3.5 px-3 text-right font-mono text-slate-400">
                  {ev.previous || "--"}
                </td>

                <td className="py-3.5 px-4 text-center">
                  {ev.category !== "OTHER" ? (
                    <button
                      onClick={() => onSelectCategory(ev.category)}
                      className="inline-flex items-center space-x-1 rounded-lg bg-cyan-950 border border-cyan-800 px-3 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-900 transition-colors"
                    >
                      <span>Lihat Prediksi</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">Mendukung FOMC</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
