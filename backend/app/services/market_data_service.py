from datetime import datetime, timezone
from typing import Dict, Any
from app.models.schemas import RealWorldPulseResponse

class MarketDataService:
    def __init__(self):
        # Default calibrated ground-level real-world data points
        self._gas_price = {
            "current": 3.08,
            "previous_week": 3.14,
            "change_pct": -1.91,
            "unit": "$/gallon",
            "source": "U.S. Energy Information Administration (EIA) / AAA Weekly Average",
            "trend": "MELANDAI (Dovish / Menekan Inflasi)",
            "impact_note": "Harga bensin SPBU terus melandai di bawah $3.10/gal. Ini menahan lonjakan inflasi energi jangka pendek."
        }

        self._consumer_labor = {
            "current": 17.2,
            "previous_month": 18.5,
            "change_pct": -7.03,
            "unit": "% responden",
            "source": "Conference Board Labor Differential ('Jobs Hard-to-Get')",
            "trend": "POSITIF / SOLID",
            "impact_note": "Persentase masyarakat yang mengeluhkan susahnya mencari pekerjaan menurun dari 18.5% ke 17.2%. Pasar kerja riil masih menyerap tenaga kerja."
        }

        self._inflation_expectation = {
            "current": 3.0,
            "previous_month": 2.9,
            "change_pct": +3.45,
            "unit": "%",
            "source": "University of Michigan 1-Year Inflation Expectations",
            "trend": "STABIL TERKENDALI",
            "impact_note": "Ekspektasi inflasi 1 tahun ke depan konsumen berada di kisaran 3.0%, tidak terjadi kepanikan inflasi liar (unanchored)."
        }

    def get_real_world_pulse(self) -> RealWorldPulseResponse:
        return RealWorldPulseResponse(
            last_updated=datetime.now(timezone.utc).isoformat(),
            gas_pump_price=self._gas_price,
            consumer_labor_sentiment=self._consumer_labor,
            inflation_expectation=self._inflation_expectation,
            street_macro_summary=(
                "Indikator kehidupan sehari-hari masyarakat AS menunjukkan penurunan tekanan harga energi harian (bensin $3.08/gal) "
                "dan stabilitas penyerapan tenaga kerja. Faktor lapangan ini memberikan dorongan konfirmasi positif terhadap "
                "data NFP dan meredam kekhawatiran lonjakan inflasi mendadak pada CPI."
            )
        )

market_data_service = MarketDataService()
