from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query

from app.engine.calculator import PredictionCalculator
from app.engine.precursors_config import EVENT_PRECURSORS_CONFIG
from app.models.schemas import (
    EconomicEvent,
    EventCategory,
    PredictionDetail,
    RealWorldPulseResponse,
)
from app.services.calendar_service import calendar_service
from app.services.market_data_service import market_data_service

router = APIRouter()


@router.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "service": "Forex News Pre-Release Intelligence API",
        "version": "2.0.0",
        "weights": {"official_precursors": "100%"},
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/events", response_model=List[EconomicEvent], tags=["Calendar"])
async def get_upcoming_events(
    only_major: bool = Query(True, description="Filter for NFP, CPI, PPI, FOMC"),
):
    """Returns live USD economic calendar events."""
    return await calendar_service.get_filtered_events(only_major=only_major)


@router.get("/calendar/macro", tags=["Calendar"])
async def get_macro_calendar():
    """
    Returns complete USD-only macroeconomic calendar across ALL impact levels
    (HIGH, MEDIUM, LOW) with WIB/UTC times, Actual, Forecast, Previous, and status.
    """
    return calendar_service.get_live_macro_calendar()


@router.get("/predictions/all", response_model=List[PredictionDetail], tags=["Predictions"])
async def get_all_major_predictions():
    """
    Returns balanced pre-release predictions for all 4 major USD news events
    (NFP, CPI, PPI, FOMC) calculated from official macroeconomic indicators.
    """
    results: List[PredictionDetail] = []
    for category in ["NFP", "CPI", "PPI", "FOMC"]:
        target_info = calendar_service.get_next_major_target(category)
        pred = PredictionCalculator.evaluate_event(
            category_str=category,
            consensus_val=target_info["consensus"],
            scheduled_datetime=target_info["scheduled_datetime"],
            target_info=target_info,
        )
        results.append(pred)

    return results


@router.get("/prediction/{category}", response_model=PredictionDetail, tags=["Predictions"])
async def get_prediction_by_category(
    category: EventCategory,
    consensus: Optional[float] = Query(None, description="Optional custom consensus value"),
):
    """Returns detailed pre-release analysis for a specific major event."""
    if category == EventCategory.OTHER:
        raise HTTPException(
            status_code=400,
            detail="Only major categories (NFP, CPI, PPI, FOMC) support pre-release analysis.",
        )

    target_info = calendar_service.get_next_major_target(category.value)
    target_consensus = consensus if consensus is not None else target_info["consensus"]

    return PredictionCalculator.evaluate_event(
        category_str=category.value,
        consensus_val=target_consensus,
        scheduled_datetime=target_info["scheduled_datetime"],
        target_info=target_info,
    )


@router.get("/precursors/config/{category}", tags=["Precursors"])
async def get_precursor_config(category: EventCategory):
    """Returns the precursor definition and weights for a category."""
    cfg = EVENT_PRECURSORS_CONFIG.get(category.value)
    if not cfg:
        raise HTTPException(status_code=404, detail="Category not found.")
    return cfg


@router.get("/real-world-pulse", response_model=RealWorldPulseResponse, tags=["Real-World Data"])
async def get_real_world_pulse():
    """Returns supplemental macro context pulse."""
    return market_data_service.get_real_world_pulse()
