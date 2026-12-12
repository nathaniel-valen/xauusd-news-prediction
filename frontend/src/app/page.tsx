"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { MacroDateCalendar } from "@/components/MacroDateCalendar";
import { XauusdPredictionView } from "@/components/XauusdPredictionView";
import { fetchAllPredictions, fetchMacroCalendar } from "@/services/api";
import { EventCategory, MacroCalendarEvent, PredictionDetail } from "@/types";
import { ArrowRight } from "lucide-react";

function pickNextUpcomingCategory(preds: PredictionDetail[]): EventCategory {
  const upcoming = preds
    .filter((p) => !p.is_target_released)
    .sort((a, b) => a.scheduled_datetime.localeCompare(b.scheduled_datetime));
  if (upcoming.length > 0) {
    return upcoming[0].category;
  }
  return preds[0]?.category || "FOMC";
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"calendar" | "predictions">("calendar");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>("FOMC");
  const [macroEvents, setMacroEvents] = useState<MacroCalendarEvent[]>([]);
  const [predictions, setPredictions] = useState<PredictionDetail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const applyLoadedData = useCallback(
    (preds: PredictionDetail[], mEvents: MacroCalendarEvent[]) => {
      setPredictions(preds);
      setMacroEvents(mEvents);
      setSelectedCategory((prev) =>
        preds.some((p) => p.category === prev && !p.is_target_released)
          ? prev
          : pickNextUpcomingCategory(preds)
      );
    },
    []
  );

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllPredictions(), fetchMacroCalendar()])
      .then(([preds, mEvents]) => {
        if (!active) return;
        applyLoadedData(preds, mEvents);
      })
      .catch((e) => {
        console.error("Error loading data:", e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyLoadedData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [preds, mEvents] = await Promise.all([
        fetchAllPredictions(),
        fetchMacroCalendar(),
      ]);
      applyLoadedData(preds, mEvents);
    } catch (e) {
      console.error("Error refreshing data:", e);
    } finally {
      setRefreshing(false);
    }
  }, [applyLoadedData]);

  const handleOpenPrediction = (cat: EventCategory) => {
    if (cat === "OTHER") return;
    setSelectedCategory(cat);
    setActiveTab("predictions");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#090C12] text-slate-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {loading && macroEvents.length === 0 ? (
          <div className="space-y-4">
            <div className="h-36 rounded-2xl border border-slate-800/80 bg-[#0F141E] animate-pulse" />
            <div className="h-72 rounded-2xl border border-slate-800/80 bg-[#0F141E] animate-pulse" />
          </div>
        ) : (
          <>
            {activeTab === "calendar" && (
              <div className="space-y-6 animate-fadeIn">
                {/* Balanced Quick-Access Strip for All 4 Major Targets */}
                {predictions.length > 0 && (
                  <section className="rounded-2xl border border-slate-800/90 bg-[#0F141E] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Ringkasan Prediksi Pre-Release XAU/USD
                      </span>
                      <button
                        onClick={() => setActiveTab("predictions")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                      >
                        <span>Buka Analisis Lengkap</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                      {predictions.map((pred) => {
                        const bias =
                          pred.xau_bias ||
                          (pred.dominant_bias === "BULLISH_USD"
                            ? "BEARISH_XAU"
                            : pred.dominant_bias === "BEARISH_USD"
                            ? "BULLISH_XAU"
                            : "NEUTRAL");

                        return (
                          <button
                            key={pred.category}
                            onClick={() => handleOpenPrediction(pred.category)}
                            className="group rounded-xl border border-slate-800 bg-[#090C12] p-3 text-left transition-colors hover:border-amber-500/40 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-white">
                                {pred.category}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                  bias === "BULLISH_XAU"
                                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                                    : bias === "BEARISH_XAU"
                                    ? "bg-rose-500/10 text-rose-300 border border-rose-500/30"
                                    : "bg-slate-800 text-slate-300 border border-slate-700"
                                }`}
                              >
                                {bias === "BULLISH_XAU"
                                  ? "Bullish XAU"
                                  : bias === "BEARISH_XAU"
                                  ? "Bearish XAU"
                                  : "Netral"}
                              </span>
                            </div>
                            <div className="mt-2 font-mono text-[11px] text-slate-400 tabular-nums">
                              {pred.consensus_raw ? (
                                <span>
                                  Konsensus:{" "}
                                  <strong className="text-slate-200">{pred.consensus_raw}</strong>
                                </span>
                              ) : pred.is_estimated_schedule ? (
                                <span>
                                  Prev:{" "}
                                  <strong className="text-slate-200">
                                    {pred.previous_raw || pred.last_released_actual_raw || "—"}
                                  </strong>{" "}
                                  · Siklus Baru
                                </span>
                              ) : (
                                <span>
                                  Konsensus:{" "}
                                  <strong className="text-slate-200">
                                    {`${pred.consensus_numeric}${pred.unit}`}
                                  </strong>
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                <MacroDateCalendar
                  events={macroEvents}
                  onSelectCategory={handleOpenPrediction}
                  onRefresh={handleRefresh}
                  refreshing={refreshing}
                />
              </div>
            )}

            {activeTab === "predictions" && (
              <XauusdPredictionView
                predictions={predictions}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onBackToCalendar={() => setActiveTab("calendar")}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#090C12] py-5 text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>XAU Macro Desk · Kalender Ekonomi Khusus USD (High, Medium, Low)</span>
          <span className="font-mono text-[11px] text-slate-600">
            Pre-Release Analysis: NFP · CPI · PPI · FOMC
          </span>
        </div>
      </footer>
    </div>
  );
}
