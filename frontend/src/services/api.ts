import { MacroCalendarEvent, PredictionDetail } from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname !== "localhost"
    ? "/api"
    : "http://localhost:8000/api");

export async function fetchMacroCalendar(): Promise<MacroCalendarEvent[]> {
  try {
    const res = await fetch(`${API_BASE}/calendar/macro`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend unreachable for macro calendar, using fallback:", err);
  }
  return FALLBACK_MACRO_CALENDAR;
}

export async function fetchAllPredictions(): Promise<PredictionDetail[]> {
  try {
    const res = await fetch(`${API_BASE}/predictions/all`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend unreachable for predictions, using fallback:", err);
  }
  return FALLBACK_PREDICTIONS;
}

const FALLBACK_PREDICTIONS: PredictionDetail[] = [
  {
    event_id: "nfp_2026-12-04",
    event_title: "Non-Farm Payrolls (NFP)",
    category: "NFP",
    target_period: "Ketenagakerjaan November 2026",
    scheduled_datetime: "2026-12-04T13:30:00Z",
    consensus_raw: "90K",
    previous_raw: "144K",
    is_target_released: true,
    target_actual_raw: "-6K",
    target_actual_numeric: -6,
    target_status: "MISS",
    consensus_numeric: 90,
    model_predicted_val: 89.5,
    model_range_low: 62.5,
    model_range_high: 116.5,
    unit: "K",
    prob_beat: 46,
    prob_meet_or_neutral: 6,
    prob_miss: 48,
    dominant_bias: "NEUTRAL",
    xau_bias: "NEUTRAL",
    bias_strength: "Berimbang",
    official_precursors_score: -1.2,
    real_world_modifier_score: 0,
    composite_score: -1.2,
    precursors: [
      {
        name: "ADP Employment Change",
        category: "Private Payrolls",
        impact_level: "MEDIUM",
        data_period: "Bulanan",
        release_date: "2026-12-02 • 20:15 WIB",
        is_released: true,
        weight: 0.25,
        previous_val: 67,
        consensus_val: 80,
        actual_val: 76,
        unit: "K",
        is_inverse: false,
        surprise_pct: -5,
        signal: "BEARISH_USD",
        xau_impact: "BULLISH_XAU",
        status_label: "USD Melemah (-4 K)",
        note: "Mengukur penambahan tenaga kerja sektor swasta AS sebelum NFP resmi.",
        fundamental_reason:
          "Rilis aktual 76 K (vs estimasi 80 K). Perekrutan swasta yang lebih lambat memberi sinyal pendinginan pasar kerja dan mendukung bias Bullish pada XAU/USD.",
      },
      {
        name: "ISM Services Employment",
        category: "Tenaga Kerja Sektor Jasa",
        impact_level: "LOW",
        data_period: "Bulanan",
        release_date: "2026-12-03 • 22:00 WIB",
        is_released: true,
        weight: 0.15,
        previous_val: 51.4,
        consensus_val: 51.4,
        actual_val: 48.9,
        unit: "pts",
        is_inverse: false,
        surprise_pct: -25,
        signal: "BEARISH_USD",
        xau_impact: "BULLISH_XAU",
        status_label: "USD Melemah (-2.5 pts)",
        note: "Sub-indeks ketenagakerjaan sektor jasa (>75% ekonomi AS).",
        fundamental_reason:
          "Rilis aktual 48.9 pts berada di zona kontraksi (<50) vs acuan 51.4 pts, mengindikasikan pengurangan perekrutan jasa yang memberi bias Bullish pada XAU/USD.",
      },
    ],
    executive_summary:
      "Rilis NFP periode ini telah keluar pada -6K vs konsensus 90K (Miss). Indikator pendukung sebelumnya menunjukkan sinyal berimbang antara kontraksi jasa (48.9) dan klaim pengangguran rendah (181K).",
    trading_playbook: {
      "XAUUSD (Gold)":
        "Pasca rilis NFP -6K yang jauh di bawah estimasi, pelemahan USD menopang bias Bullish jangka pendek pada XAU/USD.",
      "Skenario Berlawanan":
        "Perhatikan reaksi lanjutan pada FOMC dan CPI agar tidak terjebak koreksi teknikal pasca reli.",
      Rekomendasi: "Konfirmasi penutupan candle H1 sebelum entry lanjutan.",
    },
  },
  {
    event_id: "fomc_2026-12-09",
    event_title: "Federal Reserve Interest Rate Decision (FOMC)",
    category: "FOMC",
    target_period: "Rapat FOMC Desember 2026",
    scheduled_datetime: "2026-12-09T19:00:00Z",
    consensus_raw: "4.25%",
    previous_raw: "-",
    is_target_released: false,
    consensus_numeric: 4.25,
    model_predicted_val: 4.24,
    model_range_low: 4.09,
    model_range_high: 4.39,
    unit: "%",
    prob_beat: 44,
    prob_meet_or_neutral: 6,
    prob_miss: 50,
    dominant_bias: "NEUTRAL",
    xau_bias: "NEUTRAL",
    bias_strength: "Berimbang",
    official_precursors_score: -3.8,
    real_world_modifier_score: 0,
    composite_score: -3.8,
    precursors: [
      {
        name: "Non Farm Payrolls (NFP)",
        category: "Mandat Tenaga Kerja Fed",
        impact_level: "HIGH",
        data_period: "Bulanan",
        release_date: "2026-12-04 • 20:30 WIB",
        is_released: true,
        weight: 0.2,
        previous_val: 144,
        consensus_val: 90,
        actual_val: -6,
        unit: "K",
        is_inverse: false,
        surprise_pct: -106.67,
        signal: "BEARISH_USD",
        xau_impact: "BULLISH_XAU",
        status_label: "USD Melemah (-96 K)",
        note: "Pilar utama mandat maximum employment The Fed.",
        fundamental_reason:
          "Rilis aktual -6 K (vs estimasi 90 K). Kontraksi lapangan kerja memperkuat argumen dovish di komite FOMC, menekan USD dan memberi bias Bullish kuat pada XAU/USD.",
      },
      {
        name: "GDP Growth Rate QoQ 2nd Est",
        category: "Pertumbuhan Ekonomi AS",
        impact_level: "HIGH",
        data_period: "Kuartalan",
        release_date: "2026-11-25 • 20:30 WIB",
        is_released: true,
        weight: 0.15,
        previous_val: 1.5,
        consensus_val: 3.5,
        actual_val: 4.3,
        unit: "%",
        is_inverse: false,
        surprise_pct: 22.86,
        signal: "BULLISH_USD",
        xau_impact: "BEARISH_XAU",
        status_label: "USD Menguat (+0.8 %)",
        note: "Laju pertumbuhan ekonomi agregat AS.",
        fundamental_reason:
          "Rilis aktual 4.3% (vs estimasi 3.5%) menandakan ekonomi masih ekspansif sehingga menahan The Fed dari pemangkasan agresif (Bearish XAU/USD).",
      },
    ],
    executive_summary:
      "Data pendukung FOMC terbagi seimbang: kontraksi NFP (-6K) mendorong sikap dovish, namun GDP kuat (4.3%) dan ISM Services (55.8) menahan nada hawkish.",
    trading_playbook: {
      "XAUUSD (Gold)":
        "Pasar menanti pernyataan Jerome Powell dan proyeksi Dot Plot. Nada dovish akan memicu reli XAU/USD.",
      "Skenario Berlawanan":
        "Penegasan suku bunga ditahan lebih lama dapat memicu koreksi cepat pada XAU/USD.",
      Rekomendasi: "Waspadai volatilitas ganda saat rilis statement 02:00 WIB dan konferensi pers 02:30 WIB.",
    },
  },
  {
    event_id: "cpi_2026-12-10",
    event_title: "Consumer Price Index (CPI)",
    category: "CPI",
    target_period: "Inflasi Konsumen November 2026",
    scheduled_datetime: "2026-12-10T13:30:00Z",
    consensus_raw: "0.2%",
    previous_raw: "0.3%",
    is_target_released: false,
    consensus_numeric: 0.2,
    model_predicted_val: 0.15,
    model_range_low: 0.06,
    model_range_high: 0.24,
    unit: "%",
    prob_beat: 23,
    prob_meet_or_neutral: 6,
    prob_miss: 71,
    dominant_bias: "BEARISH_USD",
    xau_bias: "BULLISH_XAU",
    bias_strength: "Kuat",
    official_precursors_score: -42.3,
    real_world_modifier_score: 0,
    composite_score: -42.3,
    precursors: [
      {
        name: "ISM Services Prices",
        category: "Biaya Input Sektor Jasa",
        impact_level: "LOW",
        data_period: "Bulanan",
        release_date: "2026-12-03 • 22:00 WIB",
        is_released: true,
        weight: 0.2,
        previous_val: 73,
        consensus_val: 73,
        actual_val: 68.5,
        unit: "pts",
        is_inverse: false,
        surprise_pct: -45,
        signal: "BEARISH_USD",
        xau_impact: "BULLISH_XAU",
        status_label: "USD Melemah (-4.5 pts)",
        note: "Biaya input jasa yang memandu Core Services CPI.",
        fundamental_reason:
          "Rilis aktual 68.5 pts turun tajam dari 73 pts, mengindikasikan tekanan harga sektor jasa mereda dan memberi bias Bullish pada XAU/USD.",
      },
    ],
    executive_summary:
      "Indikator pendukung CPI menunjukkan tekanan disinflasi yang konsisten dari biaya input jasa, manufaktur, serta pertumbuhan upah yang melambat, memberi bias Bullish pada XAU/USD.",
    trading_playbook: {
      "XAUUSD (Gold)":
        "Jika Core CPI rilis sesuai atau di bawah 0.2%, pelemahan USD berpotensi mendorong XAU/USD naik.",
      "Skenario Berlawanan":
        "Kejutan CPI di atas 0.2% dapat memicu tekanan jual cepat pada emas.",
      Rekomendasi: "Fokus pada deviasi Core CPI MoM terhadap konsensus 0.2%.",
    },
  },
  {
    event_id: "ppi_2026-12-15",
    event_title: "Producer Price Index (PPI)",
    category: "PPI",
    target_period: "Inflasi Produsen November 2026",
    scheduled_datetime: "2026-12-15T13:30:00Z",
    consensus_raw: "-0.1%",
    previous_raw: "0.3%",
    is_target_released: false,
    consensus_numeric: -0.1,
    model_predicted_val: -0.1,
    model_range_low: -0.21,
    model_range_high: 0.01,
    unit: "%",
    prob_beat: 46,
    prob_meet_or_neutral: 6,
    prob_miss: 48,
    dominant_bias: "NEUTRAL",
    xau_bias: "NEUTRAL",
    bias_strength: "Berimbang",
    official_precursors_score: -1.9,
    real_world_modifier_score: 0,
    composite_score: -1.9,
    precursors: [
      {
        name: "ISM Manufacturing Prices",
        category: "Harga Bahan Baku Pabrik",
        impact_level: "LOW",
        data_period: "Bulanan",
        release_date: "2026-12-01 • 22:00 WIB",
        is_released: true,
        weight: 0.25,
        previous_val: 75.2,
        consensus_val: 72,
        actual_val: 70.2,
        unit: "pts",
        is_inverse: false,
        surprise_pct: -18,
        signal: "BEARISH_USD",
        xau_impact: "BULLISH_XAU",
        status_label: "USD Melemah (-1.8 pts)",
        note: "Indeks harga bahan baku pabrik AS.",
        fundamental_reason:
          "Rilis aktual 70.2 pts di bawah konsensus 72 pts menandakan biaya input pabrik melandai sehingga menahan tekanan PPI (Bullish XAU/USD).",
      },
    ],
    executive_summary:
      "Indikator hulu PPI terbelah antara melandainya harga input ISM dan kenaikan pesanan pabrik serta harga impor.",
    trading_playbook: {
      "XAUUSD (Gold)":
        "Sinyal masih berimbang. Tunggu rilis aktual PPI MoM dan Core PPI MoM untuk arah tren.",
      "Skenario Berlawanan":
        "Angka di atas -0.1% memperkuat USD dan menekan emas; angka lebih rendah mendorong emas naik.",
      Rekomendasi: "Gunakan konfirmasi penutupan M5/M15 pasca rilis.",
    },
  },
];

export const FALLBACK_MACRO_CALENDAR: MacroCalendarEvent[] = [
  {
    id: "fallback_nfp_20261204",
    title: "Non Farm Payrolls",
    date: "2026-12-04",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: "-6K",
    forecast: "90K",
    previous: "144K",
    status: "MISS",
    category: "KETENAGAKERJAAN (NFP)",
  },
  {
    id: "fallback_fomc_20261210",
    title: "Interest Rate",
    date: "2026-12-10",
    time_wib: "02:00",
    time_utc: "19:00",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "4.25%",
    previous: null,
    status: "PENDING",
    category: "FOMC / SUKU BUNGA",
  },
  {
    id: "fallback_cpi_20261210",
    title: "Core Inflation Rate MoM",
    date: "2026-12-10",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "0.2%",
    previous: "0.3%",
    status: "PENDING",
    category: "INFLASI (CPI / PPI)",
  },
  {
    id: "fallback_ppi_20261215",
    title: "PPI MoM",
    date: "2026-12-15",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "-0.1%",
    previous: "0.3%",
    status: "PENDING",
    category: "INFLASI (CPI / PPI)",
  },
];
