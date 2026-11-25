"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { SentimentDirection } from "@/types";

interface ProbabilityGaugeProps {
  probBeat: number;
  probMiss: number;
  probNeutral?: number;
  consensus: number;
  predicted: number;
  rangeLow: number;
  rangeHigh: number;
  unit: string;
  dominantBias: SentimentDirection;
  biasStrength: string;
  size?: "sm" | "md" | "lg";
}

export const ProbabilityGauge: React.FC<ProbabilityGaugeProps> = ({
  probBeat,
  probMiss,
  consensus,
  predicted,
  rangeLow,
  rangeHigh,
  unit,
  dominantBias,
  biasStrength,
  size = "md",
}) => {
  const isBullish = dominantBias === "BULLISH_USD";
  const isBearish = dominantBias === "BEARISH_USD";

  // Arc calculation for semi-circle
  // Value from 0 to 100 maps to 180 degrees
  const radius = size === "lg" ? 80 : size === "md" ? 64 : 45;
  const strokeWidth = size === "lg" ? 14 : size === "md" ? 11 : 8;
  const center = radius + strokeWidth + 4;
  const circumference = Math.PI * radius;
  const beatStrokeDash = (probBeat / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      {/* SVG Semi-Circle Gauge */}
      <div className="relative flex items-center justify-center">
        <svg
          width={center * 2}
          height={center + strokeWidth + 4}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="beatGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>

          {/* Background track (semi circle from 180 to 0 degrees) */}
          <path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${
              center + radius
            } ${center}`}
            fill="none"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active Probability Stroke */}
          <path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${
              center + radius
            } ${center}`}
            fill="none"
            stroke={isBullish ? "url(#beatGradient)" : isBearish ? "#F43F5E" : "#F59E0B"}
            strokeWidth={strokeWidth}
            strokeDasharray={`${beatStrokeDash} ${circumference}`}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center overlay text */}
        <div className="absolute top-10 flex flex-col items-center text-center">
          <span className="font-mono text-2xl font-black tracking-tight text-white sm:text-3xl">
            {predicted}
            <span className="text-xs font-normal text-slate-400 ml-0.5">{unit}</span>
          </span>
          <span className="text-[11px] text-slate-400">
            Konsensus: <strong className="text-slate-200">{consensus}{unit}</strong>
          </span>
        </div>
      </div>

      {/* Probabilities Row */}
      <div className="mt-2 flex w-full max-w-[220px] items-center justify-between text-xs">
        <div className="flex flex-col items-start">
          <span className="text-[10px] uppercase tracking-wider text-rose-400 font-semibold">
            Miss Prob
          </span>
          <span className="font-mono text-sm font-bold text-rose-400">{probMiss}%</span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
            Beat Prob
          </span>
          <span className="font-mono text-sm font-bold text-emerald-400">{probBeat}%</span>
        </div>
      </div>

      {/* Confidence Range */}
      <div className="mt-3 flex items-center space-x-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-[11px] text-slate-300">
        <span className="text-slate-500">Model Range:</span>
        <span className="font-mono font-medium text-cyan-300">
          {rangeLow}{unit} – {rangeHigh}{unit}
        </span>
      </div>

      {/* Bias Pill */}
      <div className="mt-2.5">
        <span
          className={`inline-flex items-center space-x-1.5 rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider shadow-sm ${
            isBullish
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : isBearish
              ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
              : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
          }`}
        >
          {isBullish ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : isBearish ? (
            <TrendingDown className="h-3.5 w-3.5" />
          ) : (
            <Minus className="h-3.5 w-3.5" />
          )}
          <span>
            {dominantBias.replace("_", " ")} ({biasStrength})
          </span>
        </span>
      </div>
    </div>
  );
};
