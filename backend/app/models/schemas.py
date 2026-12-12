from typing import List, Optional, Dict, Any
from enum import Enum
from pydantic import BaseModel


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
    impact_level: str = "MEDIUM"
    data_period: str = "Nov 2026"
    release_date: str = ""
    next_upcoming_date: Optional[str] = None
    last_released_ref: Optional[str] = None
    is_released: bool = False
    weight: float
    previous_val: float
    consensus_val: float
    actual_val: Optional[float] = None
    unit: str = ""
    is_inverse: bool = False
    surprise_pct: float
    signal: SentimentDirection
    xau_impact: str = "NEUTRAL"  # BULLISH_XAU, BEARISH_XAU, NEUTRAL
    status_label: str
    note: str
    fundamental_reason: str = ""


class RealWorldConfluence(BaseModel):
    name: str
    data_period: str = "Nov 2026"
    release_date: str = "Update Mingguan"
    current_value: float
    previous_value: float
    change_pct: float
    unit: str
    weight: float = 0.0
    signal: SentimentDirection
    headline: str
    explanation: str


class PredictionDetail(BaseModel):
    event_id: str
    event_title: str
    category: EventCategory
    target_period: str = ""
    scheduled_datetime: str
    consensus_raw: Optional[str] = None
    previous_raw: Optional[str] = None

    # Target release status & previous cycle reference
    is_target_released: bool = False
    is_estimated_schedule: bool = False
    target_actual_raw: Optional[str] = None
    target_actual_numeric: Optional[float] = None
    target_status: Optional[str] = None
    last_released_actual_raw: Optional[str] = None
    last_released_forecast_raw: Optional[str] = None
    last_released_date: Optional[str] = None
    last_released_status: Optional[str] = None

    # Quantitative estimates
    consensus_numeric: float
    model_predicted_val: float
    model_range_low: float
    model_range_high: float
    unit: str

    # Probability distribution
    prob_beat: int
    prob_meet_or_neutral: int
    prob_miss: int

    dominant_bias: SentimentDirection
    xau_bias: str = "NEUTRAL"  # BULLISH_XAU, BEARISH_XAU, NEUTRAL
    bias_strength: str

    # Component breakdown scores (-100 to +100)
    official_precursors_score: float
    real_world_modifier_score: float
    composite_score: float

    precursors: List[PrecursorItem]
    real_world_factor: RealWorldConfluence

    # Institutional analysis summary
    executive_summary: str
    trading_playbook: Dict[str, str]


class RealWorldPulseResponse(BaseModel):
    last_updated: str
    gas_pump_price: Dict[str, Any]
    consumer_labor_sentiment: Dict[str, Any]
    inflation_expectation: Dict[str, Any]
    street_macro_summary: str
