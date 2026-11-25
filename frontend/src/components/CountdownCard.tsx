"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, Zap, Calendar } from "lucide-react";
import { PredictionDetail } from "@/types";

interface CountdownCardProps {
  event: PredictionDetail;
  onExplore: (category: string) => void;
}

export const CountdownCard: React.FC<CountdownCardProps> = ({ event, onExplore }) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTime = () => {
      // Default to December 4, 2026 13:30:00 UTC if event datetime is missing or passed
      const targetTime = event.scheduled_datetime
        ? new Date(event.scheduled_datetime).getTime()
        : new Date("2026-12-04T13:30:00Z").getTime();

      const now = new Date().getTime();
      const diff = Math.max(0, targetTime - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [event.scheduled_datetime]);

  // Format date display for Indonesian users
  const formattedDate = "Jumat, 4 Desember 2026 • 20:30 WIB (08:30 EST)";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-cyan-900/50 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 shadow-2xl shadow-cyan-950/20">
      {/* Background ambient glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        {/* Left Section: Event Info */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2.5">
            <span className="flex items-center space-x-1.5 rounded-full bg-cyan-950/80 border border-cyan-800 px-3 py-1 text-xs font-semibold text-cyan-400">
              <Zap className="h-3 w-3 text-cyan-400 animate-pulse" />
              <span>BERITA MEGA UTAMA BERIKUTNYA</span>
            </span>
            <span className="rounded-full bg-rose-950 border border-rose-800 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
              HIGH IMPACT (USD)
            </span>
          </div>

          <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            {event.event_title}
          </h2>

          <div className="flex items-center space-x-2 text-xs font-mono text-cyan-300">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" />
            <span>Jadwal Resmi: <strong>{formattedDate}</strong></span>
          </div>

          <p className="max-w-2xl text-xs text-slate-300 leading-relaxed sm:text-sm">
            Model saat ini mengindikasikan peluang <strong className="text-emerald-400 font-bold">{event.prob_beat}% Beat Forecast</strong>.
            Konsensus analis berada di <strong className="text-white">{event.consensus_numeric}{event.unit}</strong> vs Proyeksi Model <strong className="text-cyan-400">{event.model_predicted_val}{event.unit}</strong>.
          </p>
        </div>

        {/* Right Section: Digital Countdown & Action */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:items-end">
          <div className="flex items-center space-x-2">
            {[
              { label: "HARI", val: timeLeft.days },
              { label: "JAM", val: timeLeft.hours },
              { label: "MENIT", val: timeLeft.minutes },
              { label: "DETIK", val: timeLeft.seconds },
            ].map((unit, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 min-w-[58px] shadow-inner"
              >
                <span className="font-mono text-xl font-black text-cyan-300 sm:text-2xl" suppressHydrationWarning>
                  {String(unit.val).padStart(2, "0")}
                </span>
                <span className="text-[9px] font-bold tracking-wider text-slate-500">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => onExplore(event.category)}
            className="group flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02] hover:brightness-110"
          >
            <span>Buka Precursor Detail</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
