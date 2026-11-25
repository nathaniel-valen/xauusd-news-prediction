export type SentimentDirection = "BULLISH_USD" | "BEARISH_USD" | "NEUTRAL";
export type EventCategory = "NFP" | "CPI" | "PPI" | "FOMC" | "OTHER";
export type ImpactLevel = "High" | "Medium" | "Low";

export interface PrecursorItem {
  name: string;
  category: string;
  data_period?: string; // Periode data (e.g. "Bulan Nov 2026")
  release_date?: string; // Tanggal rilis prekursor
  is_released?: boolean; // True jika data aktual sudah rilis
  weight: number;
  previous_val: number;
  consensus_val: number;
  actual_val: number | null;
  unit: string;
  is_inverse: boolean;
  surprise_pct: number;
  signal: SentimentDirection;
  status_label: string;
  note: string;
}

export interface RealWorldConfluence {
  name: string;
  data_period?: string; // e.g. "Rata-rata Nov 2026"
  current_value: number;
  previous_value: number;
  change_pct: number;
  unit: string;
  weight: number;
  signal: SentimentDirection;
  headline: string;
  explanation: string;
}

export interface PredictionDetail {
  event_id: string;
  event_title: string;
  category: EventCategory;
  target_period?: string; // Periode berita yang diprediksi (e.g. "Data Ketenagakerjaan Bulan November 2026")
  scheduled_datetime: string;
  consensus_raw?: string;
  previous_raw?: string;
  consensus_numeric: number;
  model_predicted_val: number;
  model_range_low: number;
  model_range_high: number;
  unit: string;
  prob_beat: number;
  prob_meet_or_neutral: number;
  prob_miss: number;
  dominant_bias: SentimentDirection;
  bias_strength: string;
  official_precursors_score: number;
  real_world_modifier_score: number;
  composite_score: number;
  precursors: PrecursorItem[];
  real_world_factor: RealWorldConfluence;
  executive_summary: string;
  trading_playbook: Record<string, string>;
}

export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  category: EventCategory;
  date: string;
  time: string;
  impact: ImpactLevel;
  forecast?: string;
  previous?: string;
  actual?: string;
}

export interface MacroCalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  date_raw?: string;
  time_wib: string; // HH:mm WIB
  time_utc: string; // HH:mm UTC
  country: string; // "USD"
  impact: "HIGH" | "MEDIUM";
  actual: string | null;
  forecast: string | null;
  previous: string | null;
  status: "BEAT" | "MISS" | "IN_LINE" | "PENDING";
  category: string;
}

export interface RealWorldPulseResponse {
  last_updated: string;
  gas_pump_price: {
    current: number;
    previous_week: number;
    change_pct: number;
    unit: string;
    source: string;
    trend: string;
    impact_note: string;
  };
  consumer_labor_sentiment: {
    current: number;
    previous_month: number;
    change_pct: number;
    unit: string;
    source: string;
    trend: string;
    impact_note: string;
  };
  inflation_expectation: {
    current: number;
    previous_month: number;
    change_pct: number;
    unit: string;
    source: string;
    trend: string;
    impact_note: string;
  };
  street_macro_summary: string;
}
