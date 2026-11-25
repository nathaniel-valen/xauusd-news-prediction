"use client";

import React, { useState, useMemo } from "react";
import { MacroCalendarEvent, EventCategory } from "@/types";
import {
  Calendar,
  Clock,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Hourglass,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Sparkles,
  Search,
  Filter,
  Layers,
} from "lucide-react";

interface MacroDateCalendarProps {
  events: MacroCalendarEvent[];
  onSelectCategory?: (category: EventCategory) => void;
}

export const MacroDateCalendar: React.FC<MacroDateCalendarProps> = ({
  events,
  onSelectCategory,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>("ALL");
  const [impactFilter, setImpactFilter] = useState<"ALL" | "HIGH" | "MEDIUM">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "RELEASED" | "PENDING">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract unique dates and group events
  const dateGroups = useMemo(() => {
    const map = new Map<string, MacroCalendarEvent[]>();
    events.forEach((ev) => {
      const d = ev.date;
      if (!map.has(d)) {
        map.set(d, []);
      }
      map.get(d)!.push(ev);
    });

    // Sort dates ascending
    const sortedDates = Array.from(map.keys()).sort();
    return sortedDates.map((dateStr) => {
      const dayEvents = map.get(dateStr) || [];
      const highCount = dayEvents.filter((e) => e.impact === "HIGH").length;
      const releasedCount = dayEvents.filter((e) => e.status !== "PENDING").length;

      // Format date label (e.g. "Rabu, 25 Nov")
      let dateLabel = dateStr;
      let dayName = "";
      try {
        const parts = dateStr.split("-");
        if (parts.length === 3) {
          const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
          dayName = d.toLocaleDateString("id-ID", { weekday: "short" });
          dateLabel = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
        }
      } catch {
        dateLabel = dateStr;
      }

      const isNFPDay = dayEvents.some((e) => e.title.toLowerCase().includes("non farm payrolls"));
      const isFOMCDay = dayEvents.some((e) => e.title.toLowerCase() === "interest rate");

      return {
        dateStr,
        dayName,
        dateLabel,
        total: dayEvents.length,
        highCount,
        releasedCount,
        isNFPDay,
        isFOMCDay,
        events: dayEvents,
      };
    });
  }, [events]);

  // Filter events based on active filters
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (selectedDate !== "ALL" && ev.date !== selectedDate) {
        return false;
      }
      if (impactFilter !== "ALL" && ev.impact !== impactFilter) {
        return false;
      }
      if (statusFilter === "RELEASED" && ev.status === "PENDING") {
        return false;
      }
      if (statusFilter === "PENDING" && ev.status !== "PENDING") {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchTitle = ev.title.toLowerCase().includes(q);
        const matchCat = ev.category.toLowerCase().includes(q);
        if (!matchTitle && !matchCat) return false;
      }
      return true;
    });
  }, [events, selectedDate, impactFilter, statusFilter, searchQuery]);

  // Group filtered events by date for clean display
  const displayGroups = useMemo(() => {
    const groups: { dateStr: string; dateFormatted: string; isNFP: boolean; items: MacroCalendarEvent[] }[] = [];
    const map = new Map<string, MacroCalendarEvent[]>();

    filteredEvents.forEach((ev) => {
      if (!map.has(ev.date)) {
        map.set(ev.date, []);
      }
      map.get(ev.date)!.push(ev);
    });

    Array.from(map.keys()).sort().forEach((dateStr) => {
      let formatted = dateStr;
      try {
        const parts = dateStr.split("-");
        if (parts.length === 3) {
          const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
          formatted = d.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          });
        }
      } catch {
        formatted = dateStr;
      }

      groups.push({
        dateStr,
        dateFormatted: formatted,
        isNFP: (map.get(dateStr) || []).some((e) => e.title.toLowerCase().includes("non farm payrolls")),
        items: map.get(dateStr) || [],
      });
    });

    return groups;
  }, [filteredEvents]);

  return (
    <div className="space-y-6">
      {/* ========================================================= */}
      {/* HEADER SECTION                                            */}
      {/* ========================================================= */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-inner">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  KALENDER NEWS EKONOMI & PREKURSOR
                </h2>
                <p className="text-xs text-slate-400">
                  Data Makroekonomi AS (Medium & High Impact): Pantau nilai <strong className="text-emerald-400">Aktual</strong>, <strong className="text-cyan-400">Forecast</strong>, dan <strong className="text-slate-300">Previous</strong> sebagai data pendukung prediksi target news.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-slate-300 flex items-center space-x-1.5">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>Total: <strong className="text-white">{events.length} Berita</strong></span>
            </span>
            <span className="rounded-lg bg-rose-950/80 border border-rose-800/80 px-3 py-1.5 text-rose-300 flex items-center space-x-1.5">
              <Flame className="h-3.5 w-3.5 text-rose-400" />
              <span>High Impact: <strong className="text-white">{events.filter(e => e.impact === "HIGH").length}</strong></span>
            </span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* DATE SELECTOR STRIP ("HANYA TANGGAL AJA")                 */}
        {/* ========================================================= */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center space-x-1.5">
              <span>📅 Pilih Tanggal Berita:</span>
            </span>
            {selectedDate !== "ALL" && (
              <button
                onClick={() => setSelectedDate("ALL")}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-mono underline underline-offset-2"
              >
                Reset (Lihat Semua Tanggal)
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-thin">
            {/* "Semua Tanggal" Button */}
            <button
              onClick={() => setSelectedDate("ALL")}
              className={`flex flex-col items-center justify-center rounded-xl px-4 py-2.5 min-w-[85px] border font-mono transition-all duration-200 shrink-0 ${
                selectedDate === "ALL"
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-400/50"
                  : "bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span className="text-[10px] uppercase font-bold">SEMUA</span>
              <span className="text-base font-black text-white">{events.length}</span>
              <span className="text-[9px] text-slate-500">Berita</span>
            </button>

            {/* Individual Date Buttons */}
            {dateGroups.map((dg) => {
              const isSelected = selectedDate === dg.dateStr;

              return (
                <button
                  key={dg.dateStr}
                  onClick={() => setSelectedDate(dg.dateStr)}
                  className={`relative flex flex-col items-center justify-center rounded-xl px-3.5 py-2.5 min-w-[95px] border font-mono transition-all duration-200 shrink-0 ${
                    isSelected
                      ? "bg-cyan-950 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/60"
                      : dg.isNFPDay
                      ? "bg-gradient-to-b from-amber-950/40 to-slate-950 border-amber-600/60 text-amber-200 hover:border-amber-400"
                      : "bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  {/* Glowing NFP / Special Badge */}
                  {dg.isNFPDay && (
                    <span className="absolute -top-2.5 rounded-full bg-amber-500 px-1.5 py-0.2 text-[8px] font-black uppercase text-slate-950 shadow-md">
                      NFP DAY ⭐
                    </span>
                  )}
                  {dg.isFOMCDay && (
                    <span className="absolute -top-2.5 rounded-full bg-purple-500 px-1.5 py-0.2 text-[8px] font-black uppercase text-white shadow-md">
                      FOMC 🔥
                    </span>
                  )}

                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    {dg.dayName}
                  </span>
                  <span className="text-base font-black text-white">
                    {dg.dateLabel}
                  </span>

                  {/* Badges Count */}
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="text-[9px] text-slate-400">{dg.total} News</span>
                    {dg.highCount > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" title={`${dg.highCount} High Impact`} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* FILTER & SEARCH BAR                                       */}
        {/* ========================================================= */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita (misal: PCE, Claims, NFP, ISM)..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          {/* Impact Filter Buttons */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] font-mono text-slate-500 mr-1 hidden sm:inline">Dampak:</span>
            {(["ALL", "HIGH", "MEDIUM"] as const).map((imp) => (
              <button
                key={imp}
                onClick={() => setImpactFilter(imp)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold transition-all ${
                  impactFilter === imp
                    ? imp === "HIGH"
                      ? "bg-rose-950 border border-rose-600 text-rose-300"
                      : imp === "MEDIUM"
                      ? "bg-amber-950 border border-amber-600 text-amber-300"
                      : "bg-cyan-950 border border-cyan-600 text-cyan-300"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {imp === "ALL" ? "Semua" : imp === "HIGH" ? "🔥 High" : "⚡ Medium"}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] font-mono text-slate-500 mr-1 hidden sm:inline">Status:</span>
            {(["ALL", "RELEASED", "PENDING"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold transition-all ${
                  statusFilter === st
                    ? "bg-slate-800 border border-slate-600 text-white"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {st === "ALL" ? "Semua" : st === "RELEASED" ? "✓ Rilis" : "⏳ Mendatang"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* EVENTS DISPLAY GROUPED BY DATE                            */}
      {/* ========================================================= */}
      {displayGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-sm font-bold text-white">Tidak ada data berita untuk filter ini</h3>
          <p className="mt-1 text-xs text-slate-400">Coba ubah tanggal atau bersihkan kata kunci pencarian.</p>
          <button
            onClick={() => {
              setSelectedDate("ALL");
              setImpactFilter("ALL");
              setStatusFilter("ALL");
              setSearchQuery("");
            }}
            className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {displayGroups.map((group) => (
            <div
              key={group.dateStr}
              className={`overflow-hidden rounded-2xl border transition-all ${
                group.isNFP
                  ? "border-amber-600/60 bg-gradient-to-b from-amber-950/20 via-slate-900/90 to-slate-950 shadow-2xl"
                  : "border-slate-800 bg-slate-900/60 shadow-xl"
              }`}
            >
              {/* Date Header Strip */}
              <div
                className={`flex flex-wrap items-center justify-between border-b px-5 py-3.5 ${
                  group.isNFP
                    ? "border-amber-700/50 bg-amber-950/40 text-amber-200"
                    : "border-slate-800 bg-slate-950/80 text-slate-200"
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-black ${
                      group.isNFP
                        ? "bg-amber-500/20 border-amber-500 text-amber-300"
                        : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                    }`}
                  >
                    📅
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white sm:text-base">
                      {group.dateFormatted}
                    </h3>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {group.items.length} Rilis Berita Ekonomi AS
                    </span>
                  </div>
                </div>

                {group.isNFP && (
                  <span className="rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 py-1 font-mono text-xs font-bold text-amber-300 flex items-center space-x-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    <span>TARGET UTAMA PREDIKSI: NON-FARM PAYROLLS</span>
                  </span>
                )}
              </div>

              {/* News Items Table / Card List */}
              <div className="divide-y divide-slate-800/60">
                {group.items.map((ev) => {
                  const isHigh = ev.impact === "HIGH";
                  const isPending = ev.status === "PENDING" || !ev.actual;

                  return (
                    <div
                      key={ev.id}
                      className="p-4 sm:p-5 transition-colors hover:bg-slate-800/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                    >
                      {/* Left: Time, Impact, and Title */}
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Time */}
                          <span className="rounded-md bg-slate-950 border border-slate-800 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300 flex items-center space-x-1">
                            <Clock className="h-3 w-3 text-cyan-400" />
                            <span>{ev.time_wib} WIB</span>
                            <span className="text-slate-500 text-[10px]">({ev.time_utc} UTC)</span>
                          </span>

                          {/* Country */}
                          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-200">
                            {ev.country}
                          </span>

                          {/* Impact */}
                          <span
                            className={`inline-flex items-center space-x-1 rounded px-2.5 py-0.5 text-[11px] font-bold ${
                              isHigh
                                ? "bg-rose-950 border border-rose-800 text-rose-300"
                                : "bg-amber-950/80 border border-amber-800/80 text-amber-300"
                            }`}
                          >
                            {isHigh ? (
                              <>
                                <Flame className="h-3 w-3 text-rose-400" />
                                <span>HIGH IMPACT</span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="h-3 w-3 text-amber-400" />
                                <span>MEDIUM IMPACT</span>
                              </>
                            )}
                          </span>

                          {/* Category Badge */}
                          <span className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                            {ev.category}
                          </span>
                        </div>

                        {/* Title */}
                        <div className="flex items-center space-x-2">
                          <h4 className="text-base font-bold text-white group-hover:text-cyan-300">
                            {ev.title}
                          </h4>

                          {/* Precursor indicator */}
                          {ev.category.includes("NFP") && (
                            <span className="rounded-md bg-cyan-950/80 border border-cyan-800 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300">
                              ⭐ Prekursor NFP
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right: ACTUAL, FORECAST, PREVIOUS, STATUS */}
                      <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:self-center">
                        {/* ACTUAL VALUE */}
                        <div className="flex flex-col items-center justify-center rounded-xl px-3.5 py-2 min-w-[90px] border bg-slate-950 text-center font-mono">
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            AKTUAL
                          </span>
                          <span
                            className={`text-base font-black ${
                              isPending
                                ? "text-slate-500 italic text-xs"
                                : ev.status === "BEAT"
                                ? "text-emerald-400"
                                : ev.status === "MISS"
                                ? "text-rose-400"
                                : "text-slate-200"
                            }`}
                          >
                            {isPending ? "Belum Rilis" : ev.actual}
                          </span>
                        </div>

                        {/* FORECAST VALUE */}
                        <div className="flex flex-col items-center justify-center rounded-xl px-3.5 py-2 min-w-[85px] border border-slate-800 bg-slate-950/80 text-center font-mono">
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            FORECAST
                          </span>
                          <span className="text-sm font-bold text-cyan-300">
                            {ev.forecast || "-"}
                          </span>
                        </div>

                        {/* PREVIOUS VALUE */}
                        <div className="flex flex-col items-center justify-center rounded-xl px-3.5 py-2 min-w-[85px] border border-slate-800 bg-slate-950/60 text-center font-mono">
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            PREVIOUS
                          </span>
                          <span className="text-sm font-semibold text-slate-300">
                            {ev.previous || "-"}
                          </span>
                        </div>

                        {/* STATUS BADGE */}
                        <div className="min-w-[120px] flex justify-center">
                          {isPending ? (
                            <span className="inline-flex items-center space-x-1.5 rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1.5 text-xs font-mono font-bold text-slate-300">
                              <Hourglass className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                              <span>Mendatang</span>
                            </span>
                          ) : ev.status === "BEAT" ? (
                            <span className="inline-flex items-center space-x-1 rounded-lg bg-emerald-950 border border-emerald-700 px-3 py-1.5 text-xs font-mono font-bold text-emerald-300 shadow-sm">
                              <ArrowUpRight className="h-4 w-4 text-emerald-400" />
                              <span>BEAT (Bullish)</span>
                            </span>
                          ) : ev.status === "MISS" ? (
                            <span className="inline-flex items-center space-x-1 rounded-lg bg-rose-950 border border-rose-700 px-3 py-1.5 text-xs font-mono font-bold text-rose-300 shadow-sm">
                              <ArrowDownRight className="h-4 w-4 text-rose-400" />
                              <span>MISS (Bearish)</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 rounded-lg bg-slate-800 border border-slate-600 px-3 py-1.5 text-xs font-mono font-bold text-slate-300">
                              <Minus className="h-3.5 w-3.5 text-slate-400" />
                              <span>IN-LINE</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
