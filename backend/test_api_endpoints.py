"""
Test API endpoints using Starlette TestClient (no open socket needed).
"""
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from starlette.testclient import TestClient
from app.main import app


def run_api_tests():
    client = TestClient(app)

    print("1. Testing GET /api/health ...")
    resp = client.get("/api/health")
    assert resp.status_code == 200, f"Health check failed: {resp.text}"
    print("   -> Success:", resp.json()["status"], "| Weights:", resp.json()["weights"])

    print("2. Testing GET /api/calendar/macro ...")
    resp = client.get("/api/calendar/macro")
    assert resp.status_code == 200, f"Macro calendar failed: {resp.text}"
    cal = resp.json()
    assert len(cal) > 0, "Expected macro calendar events"
    impacts = {ev["impact"] for ev in cal}
    countries = {ev["country"] for ev in cal}
    assert countries == {"USD"}, f"Expected only USD, got {countries}"
    assert {"HIGH", "MEDIUM", "LOW"}.issubset(impacts), f"Expected all impacts, got {impacts}"
    released_no_fc = [ev for ev in cal if ev["actual"] is not None and ev["forecast"] is None]
    assert all(ev["status"] != "PENDING" for ev in released_no_fc), "Released events without forecast must not be PENDING"
    print(f"   -> Events: {len(cal)} | Impacts: {sorted(impacts)} | Countries: {countries}")
    print(f"   -> Released w/o forecast verified non-pending: {len(released_no_fc)}")

    print("3. Testing GET /api/events ...")
    resp = client.get("/api/events?only_major=true")
    assert resp.status_code == 200, f"Events failed: {resp.text}"
    print("   -> Major events count:", len(resp.json()))

    print("4. Testing GET /api/predictions/all ...")
    resp = client.get("/api/predictions/all")
    assert resp.status_code == 200, f"Predictions failed: {resp.text}"
    data = resp.json()
    assert len(data) == 4, f"Expected 4 major predictions, got {len(data)}"
    for p in data:
        assert len(p["precursors"]) == 8, f"Expected 8 balanced precursors for {p['category']}, got {len(p['precursors'])}"
        total_w = round(sum(pre["weight"] for pre in p["precursors"]), 4)
        assert total_w == 1.0, f"Expected weights to sum to 1.0 for {p['category']}, got {total_w}"
        assert all(bool(pre["fundamental_reason"]) for pre in p["precursors"]), "Every precursor must have fundamental_reason"
        print(
            f"   -> [{p['category']}] XAU: {p['xau_bias']} | Beat: {p['prob_beat']}% | Miss: {p['prob_miss']}% | "
            f"Released: {p['is_target_released']} ({p['target_actual_raw']}) | Score: {p['composite_score']}"
        )

    print("5. Verifying /api/predict/simulate is removed ...")
    resp = client.post("/api/predict/simulate", json={})
    assert resp.status_code in (404, 405), f"Expected /predict/simulate to be removed, got {resp.status_code}"
    print("   -> Confirmed removed:", resp.status_code)

    print("\nALL FASTAPI ENDPOINTS VERIFIED!")


if __name__ == "__main__":
    run_api_tests()
