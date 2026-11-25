import { PredictionDetail, RealWorldPulseResponse, EconomicEvent, EventCategory, MacroCalendarEvent } from "@/types";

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
    console.warn("Backend not reached for macro calendar, using fallback:", err);
  }
  return FALLBACK_MACRO_CALENDAR;
}

export async function fetchAllPredictions(includeRealWorld: boolean = false): Promise<PredictionDetail[]> {
  try {
    const res = await fetch(`${API_BASE}/predictions/all?include_real_world=${includeRealWorld}`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend not reached, using pre-calculated intelligence data:", err);
  }
  return FALLBACK_PREDICTIONS;
}

export async function fetchRealWorldPulse(): Promise<RealWorldPulseResponse> {
  try {
    const res = await fetch(`${API_BASE}/real-world-pulse`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend not reached for pulse, using fallback:", err);
  }
  return FALLBACK_PULSE;
}

export async function fetchUpcomingEvents(): Promise<EconomicEvent[]> {
  try {
    const res = await fetch(`${API_BASE}/events?only_major=true`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Backend not reached for events, using fallback:", err);
  }
  return FALLBACK_EVENTS;
}

export async function simulatePrediction(payload: {
  category: EventCategory;
  consensus_val: number;
  custom_precursors: Record<string, number>;
  real_world_change_pct?: number;
}): Promise<PredictionDetail> {
  const res = await fetch(`${API_BASE}/predict/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to simulate scenario");
  }
  return await res.json();
}

// Fallback baseline data
const FALLBACK_PREDICTIONS: PredictionDetail[] = [
  {
    event_id: "nfp_2026",
    event_title: "Non-Farm Employment Change (NFP)",
    category: "NFP",
    target_period: "Data Ketenagakerjaan Bulan November 2026",
    scheduled_datetime: "2026-12-04T13:30:00Z",
    consensus_raw: "175K",
    consensus_numeric: 175.0,
    model_predicted_val: 181.8,
    model_range_low: 160.8,
    model_range_high: 202.8,
    unit: "K",
    prob_beat: 67,
    prob_meet_or_neutral: 4,
    prob_miss: 29,
    dominant_bias: "BULLISH_USD",
    bias_strength: "Moderat",
    official_precursors_score: 17.9,
    real_world_modifier_score: 70.3,
    composite_score: 25.8,
    precursors: [
      {
        name: "ADP Non-Farm Employment Change",
        category: "Private Payrolls",
        data_period: "Bulan Nov 2026",
        weight: 0.35,
        previous_val: 143.0,
        consensus_val: 150.0,
        actual_val: 165.0,
        unit: "K",
        is_inverse: false,
        surprise_pct: 10.0,
        signal: "BULLISH_USD",
        status_label: "Bullish USD (+15.0 K)",
        note: "Indikator gaji sektor swasta langsung sebelum NFP.",
      },
      {
        name: "ISM Services PMI - Employment",
        category: "Service Sector Employment",
        data_period: "Bulan Nov 2026",
        weight: 0.25,
        previous_val: 50.2,
        consensus_val: 50.8,
        actual_val: 51.5,
        unit: "pts",
        is_inverse: false,
        surprise_pct: 1.38,
        signal: "NEUTRAL",
        status_label: "Netral (+0.7 pts)",
        note: "Ketenagakerjaan sektor jasa (>50 = ekspansi, menopang 75% ekonomi AS).",
      },
      {
        name: "Initial Jobless Claims (4-Wk Moving Avg)",
        category: "Labor Slack / Layoffs",
        data_period: "4 Minggu Terakhir Nov 2026",
        weight: 0.15,
        previous_val: 222.0,
        consensus_val: 220.0,
        actual_val: 218.0,
        unit: "K",
        is_inverse: true,
        surprise_pct: 0.91,
        signal: "NEUTRAL",
        status_label: "Netral (-2.0 K)",
        note: "Rata-rata klaim mingguan pengangguran baru.",
      },
      {
        name: "ISM Manufacturing PMI - Employment",
        category: "Factory Employment",
        data_period: "Bulan Nov 2026",
        weight: 0.1,
        previous_val: 44.4,
        consensus_val: 46.0,
        actual_val: 45.2,
        unit: "pts",
        is_inverse: false,
        surprise_pct: -1.74,
        signal: "NEUTRAL",
        status_label: "Netral (-0.8 pts)",
        note: "Ketenagakerjaan sektor pabrik/manufaktur.",
      },
    ],
    real_world_factor: {
      name: "Real-World Labor Pulse (Consumer 'Jobs Hard-to-Get')",
      data_period: "Survei Harian Nov 2026",
      current_value: 17.2,
      previous_value: 18.5,
      change_pct: -7.03,
      unit: "%",
      weight: 0.15,
      signal: "BULLISH_USD",
      headline: "Persepsi Lapangan Pekerja AS",
      explanation:
        "Survei rumah tangga harian: proporsi pekerja yang merasa 'mencari pekerjaan itu sulit' turun dari 18.5% ke 17.2%. Pasar kerja riil masih solid.",
    },
    executive_summary:
      "Analisis Pre-Release menunjukkan probabilitas sebesar 67% bahwa rilis NFP akan melampaui estimasi pasar (175K). Model memproyeksikan angka berada pada kisaran 181.8K dengan bias Bullish USD (Moderat). Dorongan utama datang dari ADP Non-Farm Employment Change.",
    trading_playbook: {
      EURUSD: "Cenderung tertekan ke bawah. Cari area Resistance kuat untuk Sell-on-Rally menjelang rilis.",
      USDJPY: "Didukung kenaikan imbal hasil obligasi AS. Potensi uji level Resistance terdekat.",
      "XAUUSD (Gold)": "Emas rentan koreksi jika USD menguat tajam. Waspadai false breakout di level Support.",
      Rekomendasi: "Pertimbangkan menunggu volatilitas 5 menit pertama pasca rilis sebelum eksekusi lanjutan.",
    },
  },
  {
    event_id: "cpi_2026",
    event_title: "Consumer Price Index (CPI MoM & YoY)",
    category: "CPI",
    scheduled_datetime: "2026-12-10T13:30:00Z",
    consensus_raw: "0.3%",
    consensus_numeric: 0.3,
    model_predicted_val: 0.33,
    model_range_low: 0.24,
    model_range_high: 0.42,
    unit: "%",
    prob_beat: 68,
    prob_meet_or_neutral: 4,
    prob_miss: 28,
    dominant_bias: "BULLISH_USD",
    bias_strength: "Moderat",
    official_precursors_score: 34.9,
    real_world_modifier_score: -19.2,
    composite_score: 26.8,
    precursors: [
      {
        name: "ISM Manufacturing Prices Paid",
        category: "Input Cost Pressure",
        weight: 0.25,
        previous_val: 54.8,
        consensus_val: 55.0,
        actual_val: 56.2,
        unit: "pts",
        is_inverse: false,
        surprise_pct: 2.18,
        signal: "NEUTRAL",
        status_label: "Netral (+1.2 pts)",
        note: "Biaya bahan baku pabrik; mendahului harga barang ritel.",
      },
      {
        name: "ISM Services Prices Paid",
        category: "Services Cost Pressure",
        weight: 0.25,
        previous_val: 58.1,
        consensus_val: 58.0,
        actual_val: 57.5,
        unit: "pts",
        is_inverse: false,
        surprise_pct: -0.86,
        signal: "NEUTRAL",
        status_label: "Netral (-0.5 pts)",
        note: "Biaya input jasa; pendorong utama Core Services Inflation.",
      },
      {
        name: "Average Hourly Earnings (Wage Inflation)",
        category: "Wage-Push Inflation",
        weight: 0.2,
        previous_val: 0.4,
        consensus_val: 0.3,
        actual_val: 0.35,
        unit: "%",
        is_inverse: false,
        surprise_pct: 16.67,
        signal: "BULLISH_USD",
        status_label: "Bullish USD (+0.05 %)",
        note: "Kenaikan upah pekerja mendorong daya beli.",
      },
    ],
    real_world_factor: {
      name: "Harga Bensin Eceran SPBU AS (AAA / EIA Weekly)",
      current_value: 3.06,
      previous_value: 3.12,
      change_pct: -1.92,
      unit: "$/gal",
      weight: 0.15,
      signal: "BEARISH_USD",
      headline: "Harga Bensin di SPBU Pinggir Jalan AS",
      explanation:
        "Bensin eceran turun -1.92% bulan ini. Menjadi faktor pendukung nyata yang meredam Headline CPI energi.",
    },
    executive_summary:
      "Model memperkirakan CPI MoM berada di 0.33% dengan probabilitas 68% melampaui estimasi 0.3%. Penurunan harga bensin SPBU (-1.9%) memberikan bantalan penahan.",
    trading_playbook: {
      EURUSD: "Jika Core CPI lebih panas dari 0.3%, EURUSD berpotensi drop tajam 40-70 pips.",
      USDJPY: "Sensitif terhadap imbal hasil US 10Y. Potensi reli kuat.",
      "XAUUSD (Gold)": "Sangat volatil. Waspada penurunan mendadak jika inflasi tetap bandel.",
      Rekomendasi: "Fokus pada angka Core CPI dibanding Headline.",
    },
  },
  {
    event_id: "ppi_2026",
    event_title: "Producer Price Index (PPI MoM & YoY)",
    category: "PPI",
    scheduled_datetime: "2026-12-11T13:30:00Z",
    consensus_raw: "0.2%",
    consensus_numeric: 0.2,
    model_predicted_val: 0.28,
    model_range_low: 0.16,
    model_range_high: 0.4,
    unit: "%",
    prob_beat: 80,
    prob_meet_or_neutral: 5,
    prob_miss: 15,
    dominant_bias: "BULLISH_USD",
    bias_strength: "Sangat Kuat",
    official_precursors_score: 61.8,
    real_world_modifier_score: 16.9,
    composite_score: 55.1,
    precursors: [
      {
        name: "ISM Manufacturing Prices Paid",
        category: "Raw Material Costs",
        weight: 0.35,
        previous_val: 54.8,
        consensus_val: 55.0,
        actual_val: 56.0,
        unit: "pts",
        is_inverse: false,
        surprise_pct: 1.82,
        signal: "NEUTRAL",
        status_label: "Netral (+1.0 pts)",
        note: "Korelasi tertinggi dengan angka PPI final industri.",
      },
      {
        name: "WTI Crude Oil Monthly Change",
        category: "Commodity Energy Input",
        weight: 0.25,
        previous_val: -2.1,
        consensus_val: 1.0,
        actual_val: 1.8,
        unit: "%",
        is_inverse: false,
        surprise_pct: 80.0,
        signal: "BULLISH_USD",
        status_label: "Bullish USD (+0.8 %)",
        note: "Fluktuasi harga minyak mentah langsung memukul PPI.",
      },
    ],
    real_world_factor: {
      name: "Biaya Solar Truk Logistik (Diesel National Avg)",
      current_value: 3.61,
      previous_value: 3.55,
      change_pct: 1.69,
      unit: "$/gal",
      weight: 0.15,
      signal: "BULLISH_USD",
      headline: "Tarif Bahan Bakar Logistik Truk AS",
      explanation: "Kenaikan harga solar sebesar +1.7% menekan margin transportasi produsen.",
    },
    executive_summary:
      "PPI diproyeksikan melonjak kuat dengan probabilitas 80% Beat Forecast. Dorongan kenaikan minyak mentah (+1.8%) dan biaya solar logistik mengangkat harga grosir produsen.",
    trading_playbook: {
      EURUSD: "Bias Bearish. Potensi tekanan lanjutan sebelum pembukaan sesi New York.",
      USDJPY: "Bullish kontinyu.",
      "XAUUSD (Gold)": "Tekanan jual kuat pada emas.",
      Rekomendasi: "PPI adalah indikator awal menuju CPI berikutnya.",
    },
  },
  {
    event_id: "fomc_2026",
    event_title: "Federal Reserve Interest Rate Decision (FOMC)",
    category: "FOMC",
    scheduled_datetime: "2026-12-04T19:00:00Z",
    consensus_raw: "4.75%",
    consensus_numeric: 4.75,
    model_predicted_val: 4.85,
    model_range_low: 4.7,
    model_range_high: 5.0,
    unit: "%",
    prob_beat: 79,
    prob_meet_or_neutral: 5,
    prob_miss: 16,
    dominant_bias: "BULLISH_USD",
    bias_strength: "Sangat Kuat",
    official_precursors_score: 48.1,
    real_world_modifier_score: 69.0,
    composite_score: 51.2,
    precursors: [
      {
        name: "Core PCE Price Index YoY (Fed's Target)",
        category: "The Fed Inflation Benchmark",
        weight: 0.3,
        previous_val: 2.7,
        consensus_val: 2.6,
        actual_val: 2.8,
        unit: "%",
        is_inverse: false,
        surprise_pct: 7.69,
        signal: "BULLISH_USD",
        status_label: "Bullish USD (+0.2 %)",
        note: "Indikator inflasi resmi rujukan utama Jerome Powell.",
      },
      {
        name: "US Unemployment Rate",
        category: "Fed Maximum Employment Mandate",
        weight: 0.25,
        previous_val: 4.1,
        consensus_val: 4.1,
        actual_val: 4.0,
        unit: "%",
        is_inverse: true,
        surprise_pct: 2.44,
        signal: "NEUTRAL",
        status_label: "Netral (-0.1 %)",
        note: "Pengangguran tetap stabil di 4.0%.",
      },
    ],
    real_world_factor: {
      name: "Ekspektasi Inflasi 1-Tahun Konsumen (Univ of Michigan)",
      current_value: 3.1,
      previous_value: 2.9,
      change_pct: 6.9,
      unit: "%",
      weight: 0.15,
      signal: "BULLISH_USD",
      headline: "Psikologi Inflasi Rumah Tangga AS",
      explanation:
        "Konsumen mengantisipasi inflasi berada di 3.1%. The Fed enggan memangkas suku bunga terlalu cepat.",
    },
    executive_summary:
      "Keputusan FOMC memiliki bias Hawkish yang sangat kuat (79% Bullish USD). Core PCE 2.8% dan ekspektasi inflasi publik 3.1% menahan agresivitas pemotongan suku bunga The Fed.",
    trading_playbook: {
      EURUSD: "Sangat rentan terhadap pernyataan Powell di konferensi pers.",
      USDJPY: "Spread imbal hasil AS-Jepang tetap menguntungkan USD.",
      "XAUUSD (Gold)": "Perhatikan arah Dot Plot The Fed.",
      Rekomendasi: "Waspadai pergerakan ganda: Statement pukul 02:00 WIB dan Press Conference 02:30 WIB.",
    },
  },
];

const FALLBACK_PULSE: RealWorldPulseResponse = {
  last_updated: new Date().toISOString(),
  gas_pump_price: {
    current: 3.08,
    previous_week: 3.14,
    change_pct: -1.91,
    unit: "$/gallon",
    source: "U.S. Energy Information Administration (EIA) / AAA Weekly Average",
    trend: "MELANDAI (Dovish / Menekan Inflasi)",
    impact_note: "Harga bensin SPBU terus melandai di bawah $3.10/gal. Ini menahan lonjakan inflasi energi jangka pendek.",
  },
  consumer_labor_sentiment: {
    current: 17.2,
    previous_month: 18.5,
    change_pct: -7.03,
    unit: "% responden",
    source: "Conference Board Labor Differential ('Jobs Hard-to-Get')",
    trend: "POSITIF / SOLID",
    impact_note: "Persentase masyarakat yang mengeluhkan susahnya mencari pekerjaan menurun dari 18.5% ke 17.2%. Pasar kerja riil masih menyerap tenaga kerja.",
  },
  inflation_expectation: {
    current: 3.0,
    previous_month: 2.9,
    change_pct: 3.45,
    unit: "%",
    source: "University of Michigan 1-Year Inflation Expectations",
    trend: "STABIL TERKENDALI",
    impact_note: "Ekspektasi inflasi 1 tahun ke depan konsumen berada di kisaran 3.0%, tidak terjadi kepanikan inflasi liar (unanchored).",
  },
  street_macro_summary:
    "Indikator kehidupan sehari-hari masyarakat AS menunjukkan penurunan tekanan harga energi harian (bensin $3.08/gal) dan stabilitas penyerapan tenaga kerja. Faktor lapangan ini memberikan konfirmasi positif terhadap NFP dan meredam lonjakan inflasi mendadak pada CPI.",
};

const FALLBACK_EVENTS: EconomicEvent[] = [
  {
    id: "usd_pce_upcoming",
    title: "Core PCE Price Index m/m",
    country: "USD",
    category: "OTHER",
    date: "2026-11-25",
    time: "13:30",
    impact: "High",
    forecast: "0.3%",
    previous: "0.3%",
    actual: "",
  },
  {
    id: "usd_nfp_upcoming",
    title: "Non-Farm Employment Change (NFP)",
    country: "USD",
    category: "NFP",
    date: "2026-12-04",
    time: "13:30",
    impact: "High",
    forecast: "175K",
    previous: "142K",
    actual: "",
  },
  {
    id: "usd_cpi_upcoming",
    title: "CPI m/m (Consumer Price Index)",
    country: "USD",
    category: "CPI",
    date: "2026-12-10",
    time: "13:30",
    impact: "High",
    forecast: "0.3%",
    previous: "0.2%",
    actual: "",
  },
  {
    id: "usd_ppi_upcoming",
    title: "PPI m/m (Producer Price Index)",
    country: "USD",
    category: "PPI",
    date: "2026-12-11",
    time: "13:30",
    impact: "High",
    forecast: "0.2%",
    previous: "0.2%",
    actual: "",
  },
  {
    id: "usd_fomc_upcoming",
    title: "Federal Funds Rate (FOMC Statement)",
    country: "USD",
    category: "FOMC",
    date: "2026-12-16",
    time: "19:00",
    impact: "High",
    forecast: "4.75%",
    previous: "5.00%",
    actual: "",
  },
];

export const FALLBACK_MACRO_CALENDAR: MacroCalendarEvent[] = [
  {
    id: "event_2026-11-25_pce",
    title: "Core PCE Price Index MoM",
    date: "2026-11-25",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: "0.3%",
    forecast: "0.3%",
    previous: "0.3%",
    status: "IN_LINE",
    category: "INFLASI (CPI / PPI)"
  },
  {
    id: "event_2026-11-25_gdp",
    title: "GDP Growth Rate QoQ 2nd Est",
    date: "2026-11-25",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: "4.3%",
    forecast: "3.5%",
    previous: "1.5%",
    status: "BEAT",
    category: "AKTIVITAS / GDP"
  },
  {
    id: "event_2026-11-25_claims",
    title: "Initial Jobless Claims",
    date: "2026-11-25",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "MEDIUM",
    actual: "189K",
    forecast: "200K",
    previous: "202K",
    status: "BEAT",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-11-30_chicago",
    title: "Chicago PMI",
    date: "2026-11-30",
    time_wib: "21:45",
    time_utc: "14:45",
    country: "USD",
    impact: "MEDIUM",
    actual: null,
    forecast: null,
    previous: "55.3",
    status: "PENDING",
    category: "AKTIVITAS / GDP"
  },
  {
    id: "event_2026-12-01_ism_mfg",
    title: "ISM Manufacturing PMI",
    date: "2026-12-01",
    time_wib: "22:00",
    time_utc: "15:00",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "55.2",
    previous: "55.5",
    status: "PENDING",
    category: "AKTIVITAS / GDP"
  },
  {
    id: "event_2026-12-02_adp",
    title: "ADP Non-Farm Employment Change",
    date: "2026-12-02",
    time_wib: "20:15",
    time_utc: "13:15",
    country: "USD",
    impact: "MEDIUM",
    actual: null,
    forecast: "150K",
    previous: "86K",
    status: "PENDING",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-12-03_claims",
    title: "Initial Jobless Claims",
    date: "2026-12-03",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "MEDIUM",
    actual: null,
    forecast: "195K",
    previous: "189K",
    status: "PENDING",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-12-03_ism_services",
    title: "ISM Services PMI",
    date: "2026-12-03",
    time_wib: "22:00",
    time_utc: "15:00",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "54.5",
    previous: "54.5",
    status: "PENDING",
    category: "AKTIVITAS / GDP"
  },
  {
    id: "event_2026-12-04_nfp",
    title: "Non Farm Payrolls (NFP)",
    date: "2026-12-04",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "175K",
    previous: "165K",
    status: "PENDING",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-12-04_unemployment",
    title: "Unemployment Rate",
    date: "2026-12-04",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "4.1%",
    previous: "4.1%",
    status: "PENDING",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-12-04_earnings",
    title: "Average Hourly Earnings MoM",
    date: "2026-12-04",
    time_wib: "20:30",
    time_utc: "13:30",
    country: "USD",
    impact: "MEDIUM",
    actual: null,
    forecast: "0.3%",
    previous: "0.4%",
    status: "PENDING",
    category: "NFP / KETENAGAKERJAAN"
  },
  {
    id: "event_2026-12-09_interest_rate",
    title: "Fed Interest Rate Decision (FOMC)",
    date: "2026-12-09",
    time_wib: "02:00",
    time_utc: "19:00",
    country: "USD",
    impact: "HIGH",
    actual: null,
    forecast: "4.75%",
    previous: "5.00%",
    status: "PENDING",
    category: "FOMC / SUKU BUNGA"
  }
];
