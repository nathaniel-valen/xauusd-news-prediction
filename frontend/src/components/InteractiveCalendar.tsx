"use client";

import React from "react";
import { EconomicEvent, EventCategory } from "@/types";
import { Calendar, ChevronRight, AlertTriangle, Sparkles, Clock, CheckCircle } from "lucide-react";

interface InteractiveCalendarProps {
  events: (EconomicEvent & {
    target_period?: string;
    beat_prob?: number;
    dominant_bias?: string;
  })[];
  selectedCategory: EventCategory;
  onSelectEvent: (category: EventCategory, eventId: string) => void;
}

export const InteractiveCalendar: React.FC<InteractiveCalendarProps> = ({
  events,
  selectedCategory,
  onSelectEvent,
}) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col justify-between border-b border-slate-800 bg-slate-950/70 px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-white uppercase tracking-tight">
                KALENDER BERITA EKONOMI & TIMELINE PREDIKSI
              </h2>
              <p className="text-xs text-slate-400">
                Pilih tanggal berita di bawah untuk membuka <strong className="text-cyan-400">Deep-Dive Precursor & Data Penunjang</strong> secara instan.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center space-x-2 text-xs text-slate-400 sm:mt-0">
          <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-mono text-cyan-300">Klik baris event untuk bedah mendalam</span>
        </div>
      </div>

      {/* Events List / Timeline */}
      <div className="divide-y divide-slate-800/60">
        {events.map((ev, idx) => {
          const isSelected = selectedCategory === ev.category;
          const isMega = ["NFP", "CPI", "PPI", "FOMC"].includes(ev.category);

          return (
            <div
              key={`${ev.id}-${idx}`}
              onClick={() => {
                if (isMega) {
                  onSelectEvent(ev.category, ev.id);
                }
              }}
              className={`group flex flex-col justify-between p-4 transition-all duration-200 sm:flex-row sm:items-center cursor-pointer ${
                isSelected
                  ? "bg-cyan-950/40 border-l-4 border-cyan-400 pl-5"
                  : "hover:bg-slate-800/40 border-l-4 border-transparent"
              }`}
            >
              {/* Left: Date, Time, Title & Reporting Period */}
              <div className="flex items-start space-x-4">
                {/* Date Box */}
                <div
                  className={`flex flex-col items-center justify-center rounded-xl px-3 py-2 min-w-[70px] border font-mono transition-colors ${
                    isSelected
                      ? "bg-cyan-950 border-cyan-700 text-cyan-300"
                      : "bg-slate-950 border-slate-800 text-slate-300 group-hover:border-slate-700"
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    {new Date(ev.date).toLocaleDateString("id-ID", { month: "short" })}
                  </span>
                  <span className="text-lg font-black text-white">
                    {new Date(ev.date).getDate()}
                  </span>
                  <span className="text-[9px] text-slate-500 font-medium">
                    {ev.time || "20:30"}
                  </span>
                </div>

                {/* News Information */}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-800 border border-slate-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      {ev.country}
                    </span>

                    <span className="inline-flex items-center space-x-1 rounded bg-rose-950 border border-rose-800 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                      <AlertTriangle className="h-3 w-3 text-rose-400" />
                      <span>HIGH IMPACT</span>
                    </span>

                    {/* Periode Pelaporan (Target Reference Period) */}
                    <span className="rounded-md bg-cyan-950/70 border border-cyan-800 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300 font-mono">
                      {ev.target_period || "Periode Nov 2026"}
                    </span>
                  </div>

                  <h3
                    className={`text-base font-bold transition-colors ${
                      isSelected ? "text-cyan-300" : "text-white group-hover:text-cyan-400"
                    }`}
                  >
                    {ev.title}
                  </h3>

                  <div className="flex items-center space-x-4 text-xs text-slate-400 font-mono">
                    <span>
                      Konsensus: <strong className="text-slate-200">{ev.forecast || "--"}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Previous: <strong className="text-slate-400">{ev.previous || "--"}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Intelligence Status & CTA */}
              <div className="mt-3 flex items-center justify-between sm:mt-0 sm:justify-end sm:space-x-4">
                {isMega && ev.beat_prob ? (
                  <div className="flex items-center space-x-3 text-right">
                    <div className="hidden sm:block">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        Peluang Beat
                      </div>
                      <div className="font-mono text-sm font-bold text-emerald-400">
                        {ev.beat_prob}% Prob
                      </div>
                    </div>

                    <div
                      className={`flex items-center space-x-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-md ${
                        isSelected
                          ? "bg-cyan-500 text-white shadow-cyan-500/25 ring-2 ring-cyan-400"
                          : "bg-slate-800 text-slate-200 group-hover:bg-cyan-600 group-hover:text-white"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{isSelected ? "Sedang Dibedah ↓" : "Buka Deep Dive"}</span>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 font-mono italic">
                    Data Pendukung FOMC
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
