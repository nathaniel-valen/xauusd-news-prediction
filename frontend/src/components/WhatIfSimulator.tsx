"use client";

import React, { useState } from "react";
import { Sliders, RefreshCw, Sparkles, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { ProbabilityGauge } from "./ProbabilityGauge";
import { EventCategory, PredictionDetail } from "@/types";
import { simulatePrediction } from "@/services/api";

interface WhatIfSimulatorProps {
  initialPredictions: PredictionDetail[];
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ initialPredictions }) => {
  const [selectedCat, setSelectedCat] = useState<EventCategory>("NFP");
  
  // Custom slider states for NFP
  const [adpVal, setAdpVal] = useState<number>(185.0);
  const [ismServicesVal, setIsmServicesVal] = useState<number>(51.8);
  const [joblessClaimsVal, setJoblessClaimsVal] = useState<number>(215.0);
  const [realWorldChange, setRealWorldChange] = useState<number>(-5.0);

  // Local simulated result
  const basePrediction = initialPredictions.find((p) => p.category === selectedCat) || initialPredictions[0];
  const [simulatedResult, setSimulatedResult] = useState<PredictionDetail>(basePrediction);
  const [loading, setLoading] = useState<boolean>(false);

  // Handle recalculate
  const handleRecalculate = async () => {
    setLoading(true);
    try {
      if (selectedCat === "NFP") {
        const res = await simulatePrediction({
          category: "NFP",
          consensus_val: basePrediction.consensus_numeric,
          custom_precursors: {
            adp_employment: adpVal,
            ism_services_emp: ismServicesVal,
            jobless_claims_4wk: joblessClaimsVal,
          },
          real_world_change_pct: realWorldChange,
        });
        setSimulatedResult(res);
      }
    } catch (e) {
      // Local client fallback calculation if backend server is not running
      const adpSurprise = (adpVal - 150.0) * 0.4;
      const ismSurprise = (ismServicesVal - 50.8) * 10.0;
      const claimsSurprise = -(joblessClaimsVal - 220.0) * 0.5;
      const rwScore = -realWorldChange * 4.0;
      const compScore = Math.max(-100, Math.min(100, (adpSurprise + ismSurprise + claimsSurprise) * 0.85 + rwScore * 0.15));
      const beatP = Math.round(1 / (1 + Math.exp(-compScore / 25)) * 85 + 7.5);

      setSimulatedResult({
        ...basePrediction,
        prob_beat: beatP,
        prob_miss: 100 - beatP,
        model_predicted_val: Math.round((basePrediction.consensus_numeric + (compScore / 100) * 20) * 10) / 10,
        dominant_bias: compScore >= 20 ? "BULLISH_USD" : compScore <= -20 ? "BEARISH_USD" : "NEUTRAL",
        bias_strength: Math.abs(compScore) >= 45 ? "Sangat Kuat" : "Moderat",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col justify-between border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Sliders className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-white">Interactive &quot;What-If&quot; Simulator Sandbox</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Uji hipotesis Anda: geser nilai rilis prekursor dan amati perubahan probabilitas NFP secara instan!
          </p>
        </div>

        {/* Category Pill Switcher */}
        <div className="mt-3 flex items-center space-x-1.5 rounded-lg border border-slate-800 bg-slate-950 p-1 sm:mt-0">
          {(["NFP", "CPI", "PPI", "FOMC"] as EventCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCat(cat);
                const found = initialPredictions.find((p) => p.category === cat);
                if (found) setSimulatedResult(found);
              }}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-all ${
                selectedCat === cat
                  ? "bg-cyan-500 text-white shadow-md shadow-cyan-500/20"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Simulator Content Grid */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Side: Sliders (7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {selectedCat === "NFP" ? (
            <>
              {/* Slider 1: ADP */}
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    ADP Non-Farm Employment Change (Bobot 35%)
                  </span>
                  <span className="font-mono text-sm font-bold text-cyan-400">
                    {adpVal} K
                  </span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="280"
                  step="5"
                  value={adpVal}
                  onChange={(e) => setAdpVal(parseFloat(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>80K (Pesimis)</span>
                  <span>Konsensus: 150K</span>
                  <span>280K (Sangat Kuat)</span>
                </div>
              </div>

              {/* Slider 2: ISM Services */}
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    ISM Services PMI – Employment (Bobot 25%)
                  </span>
                  <span className="font-mono text-sm font-bold text-cyan-400">
                    {ismServicesVal} pts
                  </span>
                </div>
                <input
                  type="range"
                  min="42"
                  max="58"
                  step="0.2"
                  value={ismServicesVal}
                  onChange={(e) => setIsmServicesVal(parseFloat(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>42.0 (Kontraksi)</span>
                  <span>Ambang: 50.0</span>
                  <span>58.0 (Ekspansi Kuat)</span>
                </div>
              </div>

              {/* Slider 3: Jobless Claims */}
              <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    Jobless Claims 4-Wk Avg (Bobot 15% - Inverse)
                  </span>
                  <span className="font-mono text-sm font-bold text-cyan-400">
                    {joblessClaimsVal} K
                  </span>
                </div>
                <input
                  type="range"
                  min="190"
                  max="260"
                  step="2"
                  value={joblessClaimsVal}
                  onChange={(e) => setJoblessClaimsVal(parseFloat(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>190K (Klaim Sedikit / Bagus)</span>
                  <span>260K (Klaim Tinggi / Buruk)</span>
                </div>
              </div>

              {/* Slider 4: Real-World */}
              <div className="rounded-xl border border-amber-900/30 bg-amber-950/10 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-amber-300">
                    Real-World Labor Difficulty Sentiment (Bobot 15%)
                  </span>
                  <span className="font-mono text-sm font-bold text-amber-400">
                    {realWorldChange > 0 ? `+${realWorldChange}%` : `${realWorldChange}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-20"
                  max="20"
                  step="1"
                  value={realWorldChange}
                  onChange={(e) => setRealWorldChange(parseFloat(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-20% (Pekerja Makin Mudah Cari Kerja)</span>
                  <span>+20% (Sulit Cari Kerja)</span>
                </div>
              </div>

              <button
                onClick={handleRecalculate}
                disabled={loading}
                className="flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110 active:scale-[0.99]"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                <span>Hitung Ulang Model Sekarang</span>
              </button>
            </>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-8 text-center text-slate-400 text-xs">
              Simulator interaktif saat ini dikonfigurasi penuh untuk skenario <strong>NFP</strong>. Pilih tab NFP di atas untuk mencoba slider live.
            </div>
          )}
        </div>

        {/* Right Side: Real-Time Calculated Gauge (5 cols) */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/70 p-6 lg:col-span-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            HASIL SIMULASI PROYEKSI
          </div>

          <ProbabilityGauge
            probBeat={simulatedResult.prob_beat}
            probMiss={simulatedResult.prob_miss}
            consensus={simulatedResult.consensus_numeric}
            predicted={simulatedResult.model_predicted_val}
            rangeLow={simulatedResult.model_range_low}
            rangeHigh={simulatedResult.model_range_high}
            unit={simulatedResult.unit}
            dominantBias={simulatedResult.dominant_bias}
            biasStrength={simulatedResult.bias_strength}
            size="lg"
          />

          <div className="mt-6 w-full rounded-xl border border-slate-800/60 bg-slate-900/60 p-3 text-center text-xs text-slate-300 leading-relaxed">
            {simulatedResult.dominant_bias === "BULLISH_USD" ? (
              <span className="text-emerald-300 font-medium">
                🚀 Skenario ini menghasilkan dorongan kuat <strong>BULLISH USD</strong>. Bias penurunan pada pair EURUSD & Emas (XAUUSD).
              </span>
            ) : simulatedResult.dominant_bias === "BEARISH_USD" ? (
              <span className="text-rose-300 font-medium">
                🔻 Skenario ini memicu pelemahan <strong>BEARISH USD</strong>. Peluang reli pembalikan arah pada EURUSD & Gold.
              </span>
            ) : (
              <span className="text-amber-300 font-medium">
                ⚖️ Skenario netral. Data saling meniadakan, berpotensi konsolidasi whipsaw.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
