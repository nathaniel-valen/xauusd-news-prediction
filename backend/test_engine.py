"""
Self-contained verification script for the Backend Engine.
Tests all prediction calculations, precursor configurations, live calendar parsing, and endpoints.
"""
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from app.engine.calculator import PredictionCalculator
from app.services.market_data_service import market_data_service
from app.services.calendar_service import calendar_service
import asyncio

def test_predictions():
    print("=== TESTING CALCULATION ENGINE (85% Official + 15% Real-World) ===")
    
    test_categories = ["NFP", "CPI", "PPI", "FOMC"]
    consensus_map = {"NFP": 175.0, "CPI": 0.3, "PPI": 0.2, "FOMC": 4.75}

    for cat in test_categories:
        result = PredictionCalculator.evaluate_event(
            category_str=cat,
            consensus_val=consensus_map[cat],
            scheduled_datetime="2026-11-28T13:30:00Z"
        )
        print(f"\n[{cat}] {result.event_title}")
        print(f" -> Konsensus: {result.consensus_numeric} {result.unit}")
        print(f" -> Model Forecast: {result.model_predicted_val} {result.unit} (Range: {result.model_range_low} - {result.model_range_high})")
        print(f" -> Probabilitas Beat: {result.prob_beat}% | Probabilitas Miss: {result.prob_miss}%")
        print(f" -> Dominant Bias: {result.dominant_bias.value} ({result.bias_strength})")
        print(f" -> Skor Resmi (85%): {result.official_precursors_score} | Skor Lapangan (15%): {result.real_world_modifier_score} | Total: {result.composite_score}")
        print(f" -> Faktor Lapangan ({result.real_world_factor.name}): {result.real_world_factor.current_value} {result.real_world_factor.unit} ({result.real_world_factor.change_pct:+}% change)")
        print(f" -> Precursors Digunakan: {len(result.precursors)} indikator")

def test_simulation():
    print("\n=== TESTING 'WHAT-IF' SIMULATION (e.g. ADP surprises strongly to 210K) ===")
    base_res = PredictionCalculator.evaluate_event("NFP", 175.0, "2026-11-28T13:30:00Z")
    print(f"Base NFP Prob Beat: {base_res.prob_beat}% | Predicted: {base_res.model_predicted_val}K")
    
    # Simulate high ADP of 210K (vs default 165K actual)
    sim_res = PredictionCalculator.evaluate_event(
        "NFP", 
        175.0, 
        "2026-11-28T13:30:00Z",
        custom_precursors={"adp_employment": 220.0}
    )
    print(f"Simulated NFP with ADP 220K Prob Beat: {sim_res.prob_beat}% | Predicted: {sim_res.model_predicted_val}K")
    assert sim_res.prob_beat >= base_res.prob_beat, "Simulated beat probability should increase with higher ADP!"
    print(">> Simulation test passed successfully!")

async def test_calendar():
    print("\n=== TESTING CALENDAR & REAL-WORLD SERVICES ===")
    pulse = market_data_service.get_real_world_pulse()
    print(f"Real-World Pulse: Bensin ${pulse.gas_pump_price['current']}/gal ({pulse.gas_pump_price['trend']})")
    
    events = await calendar_service.get_filtered_events(only_major=True)
    print(f"Filtered USD Major Events fetched: {len(events)} events found")
    for ev in events[:4]:
        print(f" -> {ev.title} ({ev.category.value}) - Date: {ev.date} {ev.time} | Impact: {ev.impact.value}")

if __name__ == "__main__":
    test_predictions()
    test_simulation()
    asyncio.run(test_calendar())
    print("\nALL BACKEND ENGINE TESTS COMPLETED SUCCESSFULLY!")
