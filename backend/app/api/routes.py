import re
from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.models.schemas import (
    EconomicEvent,
    PredictionDetail,
    EventCategory,
    SimulationRequest,
    RealWorldPulseResponse
)
from app.services.calendar_service import calendar_service
from app.services.market_data_service import market_data_service
from app.engine.calculator import PredictionCalculator
from app.engine.precursors_config import EVENT_PRECURSORS_CONFIG

router = APIRouter()

def _extract_number(val_str: Optional[str], default: float) -> float:
    if not val_str:
        return default
    # Extract numeric portion like '175K' -> 175.0, '0.3%' -> 0.3
    clean = re.sub(r"[^\d.-]", "", val_str)
    try:
        return float(clean)
    except ValueError:
        return default

@router.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": "Forex News Pre-Release Intelligence API",
        "version": "1.0.0",
        "weights": {"official_precursors": "85%", "real_world_confluence": "15%"},
        "timestamp": datetime.utcnow().isoformat()
    }

@router.get("/events", response_model=List[EconomicEvent], tags=["Calendar"])
async def get_upcoming_events(only_major: bool = Query(True, description="Filter for NFP, CPI, PPI, FOMC")):
    """
    Returns live economic calendar events with categorized USD high-impact events.
    """
    return await calendar_service.get_filtered_events(only_major=only_major)

@router.get("/calendar/macro", tags=["Calendar"])
async def get_macro_calendar():
    """
    Returns complete clean macroeconomic calendar (Medium and High impact)
    with dates, WIB times, Actual, Forecast, Previous, and status.
    """
    return calendar_service.get_live_macro_calendar()

@router.get("/predictions/all", response_model=List[PredictionDetail], tags=["Predictions"])
async def get_all_major_predictions(
    include_real_world: bool = Query(False, description="Sertakan 15% data kondisi riil warga AS ke skor utama")
):
    """
    Returns automated pre-release predictions for all 4 major news events (NFP, CPI, PPI, FOMC).
    Default is 100% pure official calendar precursors; set include_real_world=true to blend 85%/15%.
    """
    results: List[PredictionDetail] = []
    for category in ["NFP", "CPI", "PPI", "FOMC"]:
        target_info = calendar_service.get_next_major_target(category)
        pred = PredictionCalculator.evaluate_event(
            category_str=category,
            consensus_val=target_info["consensus"],
            scheduled_datetime=target_info["scheduled_datetime"],
            include_real_world=include_real_world
        )
        results.append(pred)

    return results

@router.get("/prediction/{category}", response_model=PredictionDetail, tags=["Predictions"])
async def get_prediction_by_category(
    category: EventCategory,
    consensus: Optional[float] = Query(None, description="Optional custom consensus value")
):
    """
    Returns detailed pre-release analysis & probability distribution for a specific major event.
    """
    if category == EventCategory.OTHER:
        raise HTTPException(status_code=400, detail="Only major categories (NFP, CPI, PPI, FOMC) support nowcasting.")

    target_info = calendar_service.get_next_major_target(category.value)
    target_consensus = consensus if consensus is not None else target_info["consensus"]
    sched_dt = target_info["scheduled_datetime"]

    return PredictionCalculator.evaluate_event(
        category_str=category.value,
        consensus_val=target_consensus,
        scheduled_datetime=sched_dt
    )

@router.get("/precursors/config/{category}", tags=["Precursors"])
async def get_precursor_config(category: EventCategory):
    """
    Returns the exact precursor definition and weights (85% official + 15% real world) for a category.
    """
    cfg = EVENT_PRECURSORS_CONFIG.get(category.value)
    if not cfg:
        raise HTTPException(status_code=404, detail="Category not found.")
    return cfg

@router.get("/real-world-pulse", response_model=RealWorldPulseResponse, tags=["Real-World Data"])
async def get_real_world_pulse():
    """
    Returns the real-world ground-level pulse (Gas pump prices, consumer labor sentiment, inflation expectations).
    """
    return market_data_service.get_real_world_pulse()

@router.post("/predict/simulate", response_model=PredictionDetail, tags=["Interactive Sandbox"])
async def simulate_custom_scenario(req: SimulationRequest):
    """
    Interactive 'What-If' Simulation endpoint:
    Allows user to test: "What if ADP comes in at 210K instead of 150K?"
    The model recalculates the weighted score, gauge probability, and bias in real-time.
    """
    if req.category == EventCategory.OTHER:
        raise HTTPException(status_code=400, detail="Category must be NFP, CPI, PPI, or FOMC.")

    now_str = datetime.utcnow().isoformat()
    return PredictionCalculator.evaluate_event(
        category_str=req.category.value,
        consensus_val=req.consensus_val,
        scheduled_datetime=now_str,
        custom_precursors=req.custom_precursors,
        custom_real_world_val=req.real_world_change_pct
    )
