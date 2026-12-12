export type SentimentDirection = "BULLISH_USD" | "BEARISH_USD" | "NEUTRAL";
export type XauBiasDirection = "BULLISH_XAU" | "BEARISH_XAU" | "NEUTRAL";
export type EventCategory = "NFP" | "CPI" | "PPI" | "FOMC" | "OTHER";
export type ImpactLevel = "High" | "Medium" | "Low";
export type MacroImpact = "HIGH" | "MEDIUM" | "LOW";

export interface PrecursorItem {
  name: string;
  category: string;
  impact_level?: MacroImpact | string;
  data_period?: string;
  release_date?: string;
  next_upcoming_date?: string | null;
  last_released_ref?: string | null;
  is_released?: boolean;
  weight: number;
  previous_val: number;
  consensus_val: number;
  actual_val: number | null;
  unit: string;
  is_inverse: boolean;
  surprise_pct: number;
  signal: SentimentDirection;
  xau_impact?: XauBiasDirection | string;
  status_label: string;
  note: string;
  fundamental_reason?: string;
}

export interface PredictionDetail {
  event_id: string;
  event_title: string;
  category: EventCategory;
  target_period?: string;
  scheduled_datetime: string;
  consensus_raw?: string | null;
  previous_raw?: string | null;
  is_target_released?: boolean;
  is_estimated_schedule?: boolean;
  target_actual_raw?: string | null;
  target_actual_numeric?: number | null;
  target_status?: string | null;
  last_released_actual_raw?: string | null;
  last_released_forecast_raw?: string | null;
  last_released_date?: string | null;
  last_released_status?: string | null;
  consensus_numeric: number;
  model_predicted_val: number;
  model_range_low: number;
  model_range_high: number;
  unit: string;
  prob_beat: number;
  prob_meet_or_neutral: number;
  prob_miss: number;
  dominant_bias: SentimentDirection;
  xau_bias?: XauBiasDirection | string;
  bias_strength: string;
  official_precursors_score: number;
  real_world_modifier_score: number;
  composite_score: number;
  precursors: PrecursorItem[];
  executive_summary: string;
  trading_playbook: Record<string, string>;
}

export interface MacroCalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (WIB)
  date_raw?: string;
  time_wib: string;
  time_utc: string;
  country: string; // "USD"
  impact: MacroImpact;
  actual: string | null;
  forecast: string | null;
  previous: string | null;
  status: "BEAT" | "MISS" | "IN_LINE" | "RELEASED" | "PENDING";
  category: string;
}
