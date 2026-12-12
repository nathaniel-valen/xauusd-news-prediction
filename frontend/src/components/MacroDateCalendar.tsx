"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { EventCategory, MacroCalendarEvent, MacroImpact } from "@/types";
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

interface MacroDateCalendarProps {
  events: MacroCalendarEvent[];
  onSelectCategory?: (category: EventCategory) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

type MajorTag = "NFP" | "CPI" | "PPI" | "FOMC";
type DateWindow = "RECENT" | "TODAY" | "ALL";

function detectMajorTag(ev: MacroCalendarEvent): MajorTag | null {
  const t = ev.title.toLowerCase();
  if (t === "non farm payrolls" || t === "unemployment rate" || t.includes("adp employment")) {
    return "NFP";
  }
  if (t === "core inflation rate mom" || t === "inflation rate mom" || t === "inflation rate yoy") {
    return "CPI";
  }
  if (t === "ppi mom" || t === "core ppi mom") {
    return "PPI";
  }
  if (t === "interest rate" || t.includes("fomc")) {
    return "FOMC";
  }
  return null;
}

function hasActualValue(ev: MacroCalendarEvent): boolean {
  if (ev.actual === null || ev.actual === undefined) return false;
  const trimmed = String(ev.actual).trim();
  return trimmed !== "" && trimmed !== "-" && trimmed.toLowerCase() !== "none";
}

function addDaysYmd(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export const MacroDateCalendar: React.FC<MacroDateCalendarProps> = ({
  events,
  onSelectCategory,
  onRefresh,
  refreshing = false,
}) => {
  const [todayWib, setTodayWib] = useState<string>("");
  const [dateWindow, setDateWindow] = useState<DateWindow>("RECENT");
  const [selectedDate, setSelectedDate] = useState<string>("ALL");
  const [impactFilter, setImpactFilter] = useState<"ALL" | MacroImpact>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "RELEASED" | "PENDING">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const dateStripRef = useRef<HTMLDivElement>(null);
  const todayPillRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const ymd = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
      setTodayWib(ymd);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (todayWib && todayPillRef.current) {
      todayPillRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [todayWib, events.length]);

  const scrollDateStrip = (direction: "left" | "right") => {
    if (!dateStripRef.current) return;
    const offset = direction === "left" ? -280 : 280;
    dateStripRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  // Strictly USD events only
  const usdEvents = useMemo(
    () =>
      events.filter((ev) => {
        const c = (ev.country || "USD").toUpperCase();
        return c === "USD" || c === "US";
      }),
    [events]
  );

  const counts = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    let released = 0;
    usdEvents.forEach((ev) => {
      if (ev.impact === "HIGH") high += 1;
      else if (ev.impact === "MEDIUM") medium += 1;
      else low += 1;
      if (hasActualValue(ev)) released += 1;
    });
    return { total: usdEvents.length, high, medium, low, released };
  }, [usdEvents]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    usdEvents.forEach((ev) => {
      if (ev.category) set.add(ev.category);
    });
    return Array.from(set);
  }, [usdEvents]);

  const dateGroups = useMemo(() => {
    const map = new Map<string, MacroCalendarEvent[]>();
    usdEvents.forEach((ev) => {
      if (!map.has(ev.date)) map.set(ev.date, []);
      map.get(ev.date)!.push(ev);
    });

    return Array.from(map.keys())
      .sort()
      .map((dateStr) => {
        const dayEvents = map.get(dateStr) || [];
        let dateLabel = dateStr;
        let dayName = "";
        try {
          const [y, m, d] = dateStr.split("-").map(Number);
          const dt = new Date(y, m - 1, d);
          dayName = dt.toLocaleDateString("id-ID", { weekday: "short" });
          dateLabel = dt.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
        } catch {
          dateLabel = dateStr;
        }

        const majors = new Set<MajorTag>();
        dayEvents.forEach((ev) => {
          const tag = detectMajorTag(ev);
          if (tag) majors.add(tag);
        });

        return {
          dateStr,
          dayName,
          dateLabel,
          total: dayEvents.length,
          majors: Array.from(majors),
        };
      });
  }, [usdEvents]);

  const recentCutoffDate = useMemo(() => {
    if (!todayWib) return "";
    return addDaysYmd(todayWib, -7);
  }, [todayWib]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return usdEvents.filter((ev) => {
      if (selectedDate !== "ALL") {
        if (ev.date !== selectedDate) return false;
      } else if (todayWib) {
        if (dateWindow === "TODAY" && ev.date !== todayWib) return false;
        if (dateWindow === "RECENT" && recentCutoffDate && ev.date < recentCutoffDate) {
          return false;
        }
      }

      if (impactFilter !== "ALL" && ev.impact !== impactFilter) return false;
      const released = hasActualValue(ev);
      if (statusFilter === "RELEASED" && !released) return false;
      if (statusFilter === "PENDING" && released) return false;
      if (categoryFilter !== "ALL" && ev.category !== categoryFilter) return false;
      if (q) {
        const hitTitle = ev.title.toLowerCase().includes(q);
        const hitCat = ev.category.toLowerCase().includes(q);
        if (!hitTitle && !hitCat) return false;
      }
      return true;
    });
  }, [
    usdEvents,
    selectedDate,
    dateWindow,
    todayWib,
    recentCutoffDate,
    impactFilter,
    statusFilter,
    categoryFilter,
    searchQuery,
  ]);

  // Group filtered events by date
  const displayGroups = useMemo(() => {
    const map = new Map<string, MacroCalendarEvent[]>();
    filteredEvents.forEach((ev) => {
      if (!map.has(ev.date)) map.set(ev.date, []);
      map.get(ev.date)!.push(ev);
    });

    return Array.from(map.keys())
      .sort()
      .map((dateStr) => {
        const items = map.get(dateStr) || [];
        let formatted = dateStr;
        try {
          const [y, m, d] = dateStr.split("-").map(Number);
          formatted = new Date(y, m - 1, d).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          });
        } catch {
          formatted = dateStr;
        }

        const majors = new Set<MajorTag>();
        items.forEach((ev) => {
          const t = detectMajorTag(ev);
          if (t) majors.add(t);
        });

        return {
          dateStr,
          dateFormatted: formatted,
          isToday: todayWib !== "" && dateStr === todayWib,
          majors: Array.from(majors),
          items,
        };
      });
  }, [filteredEvents, todayWib]);

  const hasActiveFilters =
    selectedDate !== "ALL" ||
    dateWindow !== "RECENT" ||
    impactFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    categoryFilter !== "ALL" ||
    searchQuery.trim() !== "";

  const resetFilters = () => {
    setSelectedDate("ALL");
    setDateWindow("ALL");
    setImpactFilter("ALL");
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
    setSearchQuery("");
  };

  const renderImpactBadge = (impact: MacroImpact) => {
    if (impact === "HIGH") {
      return (
        <span className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
          HIGH
        </span>
      );
    }
    if (impact === "MEDIUM") {
      return (
        <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          MED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        LOW
      </span>
    );
  };

  const renderStatusBadge = (ev: MacroCalendarEvent) => {
    const released = hasActualValue(ev);
    if (!released) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-300">
          <Clock className="h-3 w-3 text-slate-400" />
          <span>Mendatang</span>
        </span>
      );
    }
    if (ev.status === "BEAT") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
          <span>Beat</span>
        </span>
      );
    }
    if (ev.status === "MISS") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-300">
          <ArrowDownRight className="h-3.5 w-3.5 text-rose-400" />
          <span>Miss</span>
        </span>
      );
    }
    if (ev.status === "IN_LINE") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-200">
          <Minus className="h-3 w-3 text-slate-400" />
          <span>In-Line</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-300">
        <CheckCircle2 className="h-3 w-3 text-sky-400" />
        <span>Rilis</span>
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Container */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0F141E] p-4 sm:p-6 shadow-sm space-y-5">
        {/* Title + Summary Metrics + Refresh */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Kalender Ekonomi Amerika Serikat
              </h1>
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                Khusus USD
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Seluruh tingkat dampak (High, Medium, Low) bergulir otomatis setiap bulan dengan nilai Aktual, Forecast, dan Previous dalam WIB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
            <span className="rounded-lg border border-slate-800 bg-[#090C12] px-2.5 py-1.5 text-slate-300">
              Total <strong className="text-white">{counts.total}</strong>
            </span>
            <span className="rounded-lg border border-slate-800 bg-[#090C12] px-2.5 py-1.5 text-emerald-300">
              Rilis <strong className="text-white">{counts.released}</strong>
            </span>
            <span className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-2.5 py-1.5 text-rose-300">
              High <strong>{counts.high}</strong>
            </span>
            <span className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-amber-300">
              Med <strong>{counts.medium}</strong>
            </span>
            <span className="rounded-lg border border-slate-800 bg-[#090C12] px-2.5 py-1.5 text-slate-300">
              Low <strong>{counts.low}</strong>
            </span>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-slate-200 hover:bg-slate-700 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            )}
          </div>
        </div>

        {/* Date Selector Strip */}
        <div className="border-t border-slate-800/80 pt-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-amber-400" />
                <span>Rentang &amp; Tanggal:</span>
              </span>

              <div className="flex items-center rounded-lg border border-slate-800 bg-[#090C12] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate("ALL");
                    setDateWindow("RECENT");
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                    selectedDate === "ALL" && dateWindow === "RECENT"
                      ? "bg-amber-500/20 text-amber-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  7 Hari &amp; Mendatang
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate("ALL");
                    setDateWindow("TODAY");
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                    selectedDate === "ALL" && dateWindow === "TODAY"
                      ? "bg-amber-500/20 text-amber-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate("ALL");
                    setDateWindow("ALL");
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                    selectedDate === "ALL" && dateWindow === "ALL"
                      ? "bg-amber-500/20 text-amber-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Semua ({usdEvents.length})
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollDateStrip("left")}
                  aria-label="Geser tanggal ke kiri"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-[#090C12] text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollDateStrip("right")}
                  aria-label="Geser tanggal ke kanan"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-[#090C12] text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div
            ref={dateStripRef}
            className="flex items-stretch gap-2 overflow-x-auto pb-2.5 calendar-scrollbar snap-x"
          >
            <button
              onClick={() => {
                setSelectedDate("ALL");
                setDateWindow("ALL");
              }}
              className={`snap-start shrink-0 flex flex-col items-center justify-center rounded-xl border px-3.5 py-2 min-w-[76px] font-mono transition-colors cursor-pointer ${
                selectedDate === "ALL" && dateWindow === "ALL"
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                  : "border-slate-800 bg-[#090C12] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span className="text-[10px] font-semibold uppercase">Semua</span>
              <span className="text-sm font-bold text-white tabular-nums">{usdEvents.length}</span>
            </button>

            {dateGroups.map((dg) => {
              const isSelected = selectedDate === dg.dateStr;
              const isToday = todayWib !== "" && dg.dateStr === todayWib;
              return (
                <button
                  key={dg.dateStr}
                  ref={isToday ? todayPillRef : undefined}
                  onClick={() => setSelectedDate(dg.dateStr)}
                  className={`snap-start shrink-0 flex flex-col items-center justify-center rounded-xl border px-3 py-2 min-w-[92px] font-mono transition-colors cursor-pointer ${
                    isSelected
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-100"
                      : isToday
                      ? "border-sky-500/50 bg-sky-500/10 text-sky-100"
                      : "border-slate-800 bg-[#090C12] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <span className="text-[10px] uppercase text-slate-400">
                    {isToday ? "Hari Ini" : dg.dayName}
                  </span>
                  <span className="text-xs font-bold text-white whitespace-nowrap">
                    {dg.dateLabel}
                  </span>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 tabular-nums">{dg.total}</span>
                    {dg.majors.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + Impact + Status + Category Filters */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-4 md:grid-cols-12 md:items-center">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita USD (NFP, CPI, PPI, ISM, Claims)..."
              className="w-full rounded-xl border border-slate-800 bg-[#090C12] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-amber-500/60 focus:outline-none"
            />
          </div>

          {/* Impact Segmented Filter */}
          <div className="flex flex-wrap items-center gap-1.5 md:col-span-4">
            {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((imp) => (
              <button
                key={imp}
                onClick={() => setImpactFilter(imp)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                  impactFilter === imp
                    ? imp === "HIGH"
                      ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                      : imp === "MEDIUM"
                      ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                      : imp === "LOW"
                      ? "border-slate-500/50 bg-slate-700/50 text-white"
                      : "border-slate-600 bg-slate-800 text-white"
                    : "border-slate-800 bg-[#090C12] text-slate-400 hover:text-slate-200"
                }`}
              >
                {imp === "ALL" ? "Semua Impact" : imp}
              </button>
            ))}
          </div>

          {/* Status & Category Filters */}
          <div className="flex flex-wrap items-center gap-2 md:col-span-4 md:justify-end">
            <div className="flex items-center rounded-lg border border-slate-800 bg-[#090C12] p-0.5">
              {(["ALL", "RELEASED", "PENDING"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    statusFilter === st
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {st === "ALL" ? "Semua" : st === "RELEASED" ? "Sudah Rilis" : "Mendatang"}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter kategori berita"
              className="rounded-lg border border-slate-800 bg-[#090C12] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 focus:border-amber-500/60 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Sektor</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Events List */}
      {displayGroups.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F141E] p-10 text-center">
          <Calendar className="mx-auto h-8 w-8 text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-white">
            Tidak ada berita USD yang cocok dengan filter
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Ubah filter tanggal, impact, atau kata kunci pencarian untuk melihat rilis lainnya.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 cursor-pointer"
          >
            Tampilkan Semua Berita USD
          </button>
        </div>
      ) : (
        <div className="space-y-4 md:max-h-[72vh] md:overflow-y-auto calendar-scrollbar md:pr-2">
          {displayGroups.map((group) => (
            <section
              key={group.dateStr}
              className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0F141E] shadow-sm"
            >
              {/* Date Group Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0B0F17] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      group.isToday ? "bg-sky-400" : "bg-amber-400"
                    }`}
                  />
                  <h2 className="text-sm font-bold text-white">{group.dateFormatted}</h2>
                  {group.isToday && (
                    <span className="rounded border border-sky-500/35 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                      HARI INI
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    ({group.items.length} rilis USD)
                  </span>
                </div>

                {group.majors.length > 0 && onSelectCategory && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {group.majors.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => onSelectCategory(tag)}
                        className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
                      >
                        Lihat Prediksi {tag} →
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Desktop Table Header */}
              <div className="hidden md:grid md:grid-cols-12 md:items-center md:gap-3 border-b border-slate-800/60 bg-[#0D121B] px-5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <div className="col-span-2">Waktu (WIB)</div>
                <div className="col-span-4">Indikator USD</div>
                <div className="col-span-1 text-center">Impact</div>
                <div className="col-span-1 text-right">Aktual</div>
                <div className="col-span-1 text-right">Forecast</div>
                <div className="col-span-1 text-right">Previous</div>
                <div className="col-span-2 text-right">Status</div>
              </div>

              {/* Event Rows */}
              <div className="divide-y divide-slate-800/60">
                {group.items.map((ev) => {
                  const released = hasActualValue(ev);
                  const majorTag = detectMajorTag(ev);

                  return (
                    <div
                      key={ev.id}
                      className="px-4 py-3.5 sm:px-5 transition-colors hover:bg-slate-800/25"
                    >
                      {/* Desktop Layout */}
                      <div className="hidden md:grid md:grid-cols-12 md:items-center md:gap-3">
                        <div className="col-span-2 font-mono text-xs tabular-nums">
                          <span className="font-semibold text-white">{ev.time_wib}</span>
                          <span className="ml-1.5 text-[10px] text-slate-500">
                            ({ev.time_utc} UTC)
                          </span>
                        </div>

                        <div className="col-span-4 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white truncate">
                              {ev.title}
                            </span>
                            {majorTag && onSelectCategory && (
                              <button
                                onClick={() => onSelectCategory(majorTag)}
                                className="shrink-0 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                              >
                                {majorTag}
                              </button>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="font-mono font-semibold text-slate-300">
                              {ev.country}
                            </span>
                            <span>·</span>
                            <span className="truncate">{ev.category}</span>
                          </div>
                        </div>

                        <div className="col-span-1 flex justify-center">
                          {renderImpactBadge(ev.impact)}
                        </div>

                        <div
                          className={`col-span-1 text-right font-mono text-sm font-bold tabular-nums ${
                            !released
                              ? "text-slate-500"
                              : ev.status === "BEAT"
                              ? "text-emerald-400"
                              : ev.status === "MISS"
                              ? "text-rose-400"
                              : "text-white"
                          }`}
                        >
                          {released ? ev.actual : "—"}
                        </div>

                        <div className="col-span-1 text-right font-mono text-xs font-medium text-slate-200 tabular-nums">
                          {ev.forecast || "—"}
                        </div>

                        <div className="col-span-1 text-right font-mono text-xs text-slate-400 tabular-nums">
                          {ev.previous || "—"}
                        </div>

                        <div className="col-span-2 flex justify-end">
                          {renderStatusBadge(ev)}
                        </div>
                      </div>

                      {/* Mobile Card Layout */}
                      <div className="space-y-3 md:hidden">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <span className="rounded bg-[#090C12] border border-slate-800 px-2 py-0.5 font-semibold text-white tabular-nums">
                              {ev.time_wib} WIB
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-bold text-slate-200">
                              USD
                            </span>
                            {renderImpactBadge(ev.impact)}
                          </div>
                          {renderStatusBadge(ev)}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-white leading-snug">
                              {ev.title}
                            </h3>
                            {majorTag && onSelectCategory && (
                              <button
                                onClick={() => onSelectCategory(majorTag)}
                                className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 cursor-pointer"
                              >
                                Prediksi {majorTag}
                              </button>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-400">{ev.category}</p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800/80 bg-[#090C12] p-2.5 font-mono tabular-nums">
                          <div>
                            <div className="text-[10px] uppercase text-slate-500">Aktual</div>
                            <div
                              className={`mt-0.5 text-sm font-bold ${
                                !released
                                  ? "text-slate-500 text-xs font-normal"
                                  : ev.status === "BEAT"
                                  ? "text-emerald-400"
                                  : ev.status === "MISS"
                                  ? "text-rose-400"
                                  : "text-white"
                              }`}
                            >
                              {released ? ev.actual : "Belum rilis"}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] uppercase text-slate-500">Forecast</div>
                            <div className="mt-0.5 text-xs font-semibold text-slate-200">
                              {ev.forecast || "—"}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] uppercase text-slate-500">Previous</div>
                            <div className="mt-0.5 text-xs text-slate-400">
                              {ev.previous || "—"}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
