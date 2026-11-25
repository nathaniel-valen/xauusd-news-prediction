from typing import List, Optional, Dict, Any
from enum import Enum
from pydantic import BaseModel, Field

class ImpactLevel(str, Enum):
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"

class SentimentDirection(str, Enum):
    BULLISH_USD = "BULLISH_USD"
    BEARISH_USD = "BEARISH_USD"
    NEUTRAL = "NEUTRAL"

class EventCategory(str, Enum):
    NFP = "NFP"
    CPI = "CPI"
    PPI = "PPI"
    FOMC = "FOMC"
    OTHER = "OTHER"

class EconomicEvent(BaseModel):
    id: str
    title: str
    country: str = "USD"
    category: EventCategory
    date: str
    time: str
    impact: ImpactLevel
    forecast: Optional[str] = None
    previous: Optional[str] = None
    actual: Optional[str] = None

class PrecursorItem(BaseModel):
    name: str
    category: str
    data_period: str = "Nov 2026"  # Periode data yang diukur (misal: "Nov 2026")
    release_date: str = "Rabu, 2 Des 2026"  # Tanggal & jam rilis berita prekursor
    is_released: bool = False  # True jika sudah rilis s.d. hari ini (25 Nov 2026)
    weight: float
    previous_val: float
    consensus_val: float
    actual_val: Optional[float] = None
    unit: str = ""
    is_inverse: bool = False  # E.g. Jobless claims: higher = worse for USD
    surprise_pct: float
    signal: SentimentDirection
    status_label: str  # e.g., "Bullish (+15K)", "Netral"
    note: str

class RealWorldConfluence(BaseModel):
    name: str
    data_period: str = "Nov 2026"
    release_date: str = "Update Mingguan (Senin)"
    current_value: float
    previous_value: float
    change_pct: float
    unit: str
    weight: float = 0.15
    signal: SentimentDirection
    headline: str
    explanation: str

class PredictionDetail(BaseModel):
    event_id: str
    event_title: str
    category: EventCategory
    target_period: str = "Periode November 2026"  # Periode ekonomi yang diprediksi
    scheduled_datetime: str
    consensus_raw: Optional[str] = None
    previous_raw: Optional[str] = None
    
    # Quantitative estimates
    consensus_numeric: float
    model_predicted_val: float
    model_range_low: float
    model_range_high: float
    unit: str
    
    # Probability distribution
    prob_beat: int  # 0 to 100%
    prob_meet_or_neutral: int
    prob_miss: int  # 0 to 100%
    
    dominant_bias: SentimentDirection
    bias_strength: str  # "Sangat Kuat", "Moderat", "Netral"
    
    # Component breakdown scores (-100 to +100)
    official_precursors_score: float
    real_world_modifier_score: float
    composite_score: float
    
    precursors: List[PrecursorItem]
    real_world_factor: RealWorldConfluence
    
    # Institutional analysis summary
    executive_summary: str
    trading_playbook: Dict[str, str]

class SimulationRequest(BaseModel):
    category: EventCategory
    consensus_val: float
    custom_precursors: Dict[str, float]  # Name -> Actual Value
    real_world_change_pct: Optional[float] = None

class RealWorldPulseResponse(BaseModel):
    last_updated: str
    gas_pump_price: Dict[str, Any]
    consumer_labor_sentiment: Dict[str, Any]
    inflation_expectation: Dict[str, Any]
    street_macro_summary: str
