"""
Test API endpoints using Starlette TestClient (no open socket needed).
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))

from starlette.testclient import TestClient
from app.main import app

def run_api_tests():
    client = TestClient(app)
    
    print("1. Testing GET /api/health ...")
    resp = client.get("/api/health")
    assert resp.status_code == 200, f"Health check failed: {resp.text}"
    print("   -> Success:", resp.json()["status"], "| Weights:", resp.json()["weights"])

    print("2. Testing GET /api/predictions/all ...")
    resp = client.get("/api/predictions/all")
    assert resp.status_code == 200, f"Predictions failed: {resp.text}"
    data = resp.json()
    assert len(data) == 4, f"Expected 4 major predictions, got {len(data)}"
    for p in data:
        print(f"   -> [{p['category']}] Bias: {p['dominant_bias']} | Beat Prob: {p['prob_beat']}% | Score: {p['composite_score']}")

    print("3. Testing GET /api/real-world-pulse ...")
    resp = client.get("/api/real-world-pulse")
    assert resp.status_code == 200
    pulse = resp.json()
    print("   -> Gas Pump Price:", pulse["gas_pump_price"]["current"], pulse["gas_pump_price"]["unit"])

    print("4. Testing POST /api/predict/simulate (What-if scenario) ...")
    payload = {
        "category": "NFP",
        "consensus_val": 175.0,
        "custom_precursors": {
            "adp_employment": 225.0
        },
        "real_world_change_pct": -5.0
    }
    resp = client.post("/api/predict/simulate", json=payload)
    assert resp.status_code == 200
    sim = resp.json()
    print(f"   -> Simulated NFP Beat Prob: {sim['prob_beat']}% | Predicted: {sim['model_predicted_val']}K")

    print("\nALL FASTAPI ENDPOINTS VERIFIED & WORKING FLAWLESSLY!")

if __name__ == "__main__":
    run_api_tests()
