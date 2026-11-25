import math
import re
from typing import Dict, Any, List, Optional
from app.models.schemas import (
    SentimentDirection,
    PrecursorItem,
    RealWorldConfluence,
    PredictionDetail,
    EventCategory
)
from app.engine.precursors_config import EVENT_PRECURSORS_CONFIG
from app.services.calendar_service import calendar_service

def _parse_num(val_str: Optional[str]) -> Optional[float]:
    if not val_str or val_str == "-":
        return None
    clean = re.sub(r"[^\d.-]", "", str(val_str))
    try:
        return float(clean)
    except ValueError:
        return None

class PredictionCalculator:
    @staticmethod
    def calculate_surprise(actual: float, consensus: float, previous: float, is_inverse: bool = False) -> tuple[float, float]:
        """
        Returns (raw_diff, surprise_pct).
        Positive surprise = positive for USD (unless is_inverse is True).
        """
        diff = actual - consensus
        base = abs(consensus) if abs(consensus) > 1e-4 else (abs(previous) if abs(previous) > 1e-4 else 1.0)
        pct = (diff / base) * 100.0
        
        if is_inverse:
            return -diff, -pct
        return diff, pct

    @classmethod
    def evaluate_event(
        cls,
        category_str: str,
        consensus_val: float,
        scheduled_datetime: str,
        custom_precursors: Optional[Dict[str, float]] = None,
        custom_real_world_val: Optional[float] = None,
        include_real_world: bool = False
    ) -> PredictionDetail:
        config = EVENT_PRECURSORS_CONFIG.get(category_str)
        if not config:
            raise ValueError(f"Category {category_str} is not configured.")

        # 1. Process Official Precursors (Total 85%) — synced with live/cached calendar
        macro_events = calendar_service.get_live_macro_calendar()
        processed_precursors: List[PrecursorItem] = []
        weighted_official_score = 0.0
        total_official_weight = config["official_weight_total"]  # 0.85
        released_weight = 0.0

        for item in config["official_precursors"]:
            item_id = item["id"]
            consensus = item["default_consensus"]
            previous = item["default_previous"]
            release_date = item.get("release_date", "Jadwal Rilis")
            actual = item.get("default_actual")

            cal_match = item.get("calendar_match")
            if cal_match and macro_events:
                exact = item.get("exact_match", False)
                cal_l = cal_match.lower()
                matched = [
                    ev for ev in macro_events
                    if (ev.get("title", "").lower() == cal_l if exact else cal_l in ev.get("title", "").lower())
                ]
                released_evs = [ev for ev in matched if _parse_num(ev.get("actual")) is not None]
                pending_evs = [ev for ev in matched if _parse_num(ev.get("actual")) is None]

                if released_evs:
                    latest = released_evs[-1]  # Most recent released event
                    actual = _parse_num(latest.get("actual"))
                    prev_parsed = _parse_num(latest.get("previous"))
                    fc_parsed = _parse_num(latest.get("forecast"))
                    previous = prev_parsed if prev_parsed is not None else previous
                    consensus = fc_parsed if fc_parsed is not None else previous
                    release_date = f"{latest.get('date')} • {latest.get('time_wib')} WIB"
                elif pending_evs:
                    upcoming = pending_evs[0]  # Earliest upcoming scheduled event
                    actual = None
                    prev_parsed = _parse_num(upcoming.get("previous"))
                    fc_parsed = _parse_num(upcoming.get("forecast"))
                    previous = prev_parsed if prev_parsed is not None else previous
                    consensus = fc_parsed if fc_parsed is not None else previous
                    release_date = f"{upcoming.get('date')} • {upcoming.get('time_wib')} WIB"

            if custom_precursors and item_id in custom_precursors:
                actual = custom_precursors[item_id]

            is_inv = item.get("is_inverse", False)
            weight = item["weight"]
            is_released = actual is not None

            if is_released:
                diff, pct = cls.calculate_surprise(actual, consensus, previous, is_inv)
                # Map surprise into a bounded score [-100, +100]
                sub_score = max(-100.0, min(100.0, pct * 4.0))

                if sub_score > 15:
                    sig = SentimentDirection.BULLISH_USD
                    status_lbl = f"Bullish USD ({'+' if diff > 0 else ''}{diff:.1f} {item['unit']})"
                elif sub_score < -15:
                    sig = SentimentDirection.BEARISH_USD
                    status_lbl = f"Bearish USD ({'-' if diff < 0 else ''}{abs(diff):.1f} {item['unit']})"
                else:
                    sig = SentimentDirection.NEUTRAL
                    status_lbl = f"Netral ({diff:+.1f} {item['unit']})"

                weighted_official_score += weight * sub_score
                released_weight += weight
            else:
                pct = 0.0
                sub_score = 0.0
                sig = SentimentDirection.NEUTRAL
                status_lbl = "Menunggu Rilis"

            processed_precursors.append(
                PrecursorItem(
                    name=item["name"],
                    category=item["category"],
                    data_period=item.get("data_period", "Nov 2026"),
                    release_date=release_date,
                    is_released=is_released,
                    weight=weight,
                    previous_val=previous,
                    consensus_val=consensus,
                    actual_val=actual,
                    unit=item["unit"],
                    is_inverse=is_inv,
                    surprise_pct=round(pct, 2),
                    signal=sig,
                    status_label=status_lbl,
                    note=item["note"]
                )
            )

        # Normalize official score across released precursors so far
        if released_weight > 0:
            official_score = max(-100.0, min(100.0, weighted_official_score / released_weight))
        else:
            official_score = 0.0

        # 2. Process Real-World Confluence Factor (15%)
        rw_cfg = config["real_world_factor"]
        rw_prev = rw_cfg["default_previous"]
        rw_curr = custom_real_world_val if custom_real_world_val is not None else rw_cfg["default_current"]
        rw_weight = config["real_world_weight_total"]  # 0.15
        rw_inv = rw_cfg.get("is_inverse", False)

        rw_diff = rw_curr - rw_prev
        rw_pct = (rw_diff / abs(rw_prev)) * 100.0 if abs(rw_prev) > 0 else 0.0
        
        # Invert if applicable
        effective_rw_pct = -rw_pct if rw_inv else rw_pct
        rw_score = max(-100.0, min(100.0, effective_rw_pct * 10.0))

        if rw_score > 10:
            rw_sig = SentimentDirection.BULLISH_USD
        elif rw_score < -10:
            rw_sig = SentimentDirection.BEARISH_USD
        else:
            rw_sig = SentimentDirection.NEUTRAL

        real_world_obj = RealWorldConfluence(
            name=rw_cfg["name"],
            data_period=rw_cfg.get("data_period", "Nov 2026"),
            current_value=rw_curr,
            previous_value=rw_prev,
            change_pct=round(rw_pct, 2),
            unit=rw_cfg["unit"],
            weight=rw_weight,
            signal=rw_sig,
            headline=rw_cfg["headline"],
            explanation=rw_cfg["explanation"]
        )

        # 3. Composite Calculation:
        # Default (include_real_world=False): 100% Pure Official Calendar Data
        # Optional (include_real_world=True): 85% Official + 15% Real-World
        if include_real_world:
            composite_score = (official_score * total_official_weight) + (rw_score * rw_weight)
        else:
            composite_score = official_score
        composite_score = max(-100.0, min(100.0, composite_score))

        # 4. Probability Mapping (Sigmoid calibration)
        # 0 score = 50% beat / 50% miss (with neutral band)
        prob_beat_raw = 1.0 / (1.0 + math.exp(-composite_score / 25.0))
        prob_beat = int(round(prob_beat_raw * 85.0 + 7.5))  # Keep between ~10% and ~90%
        prob_miss = int(round((1.0 - prob_beat_raw) * 85.0 + 7.5))
        prob_neutral = max(5, 100 - (prob_beat + prob_miss))

        # Recalibrate to sum 100
        total_p = prob_beat + prob_miss + prob_neutral
        prob_beat = int(round((prob_beat / total_p) * 100))
        prob_miss = int(round((prob_miss / total_p) * 100))
        prob_neutral = 100 - (prob_beat + prob_miss)

        # 5. Point Estimate & Range
        std_dev = config.get("historical_std_dev", 1.0)
        point_delta = (composite_score / 100.0) * (std_dev * 0.75)
        model_pred_val = consensus_val + point_delta
        range_spread = std_dev * 0.6
        model_low = model_pred_val - range_spread
        model_high = model_pred_val + range_spread

        # 6. Direction & Bias
        if composite_score >= 20.0:
            dominant_bias = SentimentDirection.BULLISH_USD
            bias_strength = "Sangat Kuat" if composite_score >= 45.0 else "Moderat"
        elif composite_score <= -20.0:
            dominant_bias = SentimentDirection.BEARISH_USD
            bias_strength = "Sangat Kuat" if composite_score <= -45.0 else "Moderat"
        else:
            dominant_bias = SentimentDirection.NEUTRAL
            bias_strength = "Netral / Mixed"

        # 7. Qualitative Executive Summary & Playbook in Indonesian
        summary, playbook = cls._generate_insights(
            category_str,
            dominant_bias,
            bias_strength,
            composite_score,
            prob_beat,
            consensus_val,
            model_pred_val,
            config["unit"],
            processed_precursors,
            real_world_obj
        )

        # Compute dynamic target_period from scheduled_datetime
        bulan_id = [
            "", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember"
        ]
        try:
            year = int(scheduled_datetime[:4])
            month = int(scheduled_datetime[5:7])
            if category_str != "FOMC":
                month -= 1
                if month == 0:
                    month = 12
                    year -= 1
            period_label = {
                "NFP": f"Data Ketenagakerjaan Bulan {bulan_id[month]} {year}",
                "CPI": f"Data Inflasi Konsumen Bulan {bulan_id[month]} {year}",
                "PPI": f"Data Inflasi Produsen Bulan {bulan_id[month]} {year}",
                "FOMC": f"Keputusan Suku Bunga Bulan {bulan_id[month]} {year}",
            }.get(category_str, f"Periode {bulan_id[month]} {year}")
        except Exception:
            period_label = config.get("target_period", "Periode Berjalan")

        return PredictionDetail(
            event_id=f"{category_str.lower()}_{scheduled_datetime[:10]}",
            event_title=config["title"],
            category=EventCategory(category_str),
            target_period=period_label,
            scheduled_datetime=scheduled_datetime,
            consensus_raw=f"{consensus_val}{config['unit']}",
            consensus_numeric=consensus_val,
            model_predicted_val=round(model_pred_val, 2 if category_str != "NFP" else 1),
            model_range_low=round(model_low, 2 if category_str != "NFP" else 1),
            model_range_high=round(model_high, 2 if category_str != "NFP" else 1),
            unit=config["unit"],
            prob_beat=prob_beat,
            prob_meet_or_neutral=prob_neutral,
            prob_miss=prob_miss,
            dominant_bias=dominant_bias,
            bias_strength=bias_strength,
            official_precursors_score=round(official_score, 1),
            real_world_modifier_score=round(rw_score, 1),
            composite_score=round(composite_score, 1),
            precursors=processed_precursors,
            real_world_factor=real_world_obj,
            executive_summary=summary,
            trading_playbook=playbook
        )

    @staticmethod
    def _generate_insights(
        category: str,
        bias: SentimentDirection,
        strength: str,
        score: float,
        prob_beat: int,
        consensus: float,
        predicted: float,
        unit: str,
        precursors: List[PrecursorItem],
        rw: RealWorldConfluence
    ) -> tuple[str, Dict[str, str]]:
        top_positive = [p.name for p in precursors if p.signal == SentimentDirection.BULLISH_USD]
        top_negative = [p.name for p in precursors if p.signal == SentimentDirection.BEARISH_USD]
        
        pos_text = ", ".join(top_positive[:2]) if top_positive else "tidak ada faktor pendorong signifikan"
        neg_text = ", ".join(top_negative[:2]) if top_negative else "minim hambatan"

        bias_indonesian = "Bullish USD (Peluang Data Menguat)" if bias == SentimentDirection.BULLISH_USD else (
            "Bearish USD (Peluang Data Melemah)" if bias == SentimentDirection.BEARISH_USD else "Netral / Konsolidasi"
        )

        summary = (
            f"Analisis Pre-Release menunjukkan probabilitas sebesar {prob_beat}% bahwa rilis {category} akan melampaui estimasi pasar "
            f"({consensus}{unit}). Model memproyeksikan angka berada pada kisaran {predicted:.1f}{unit} dengan bias {bias_indonesian} ({strength}). "
            f"Dorongan utama datang dari {pos_text}. Sementara itu, faktor riil lapangan ({rw.headline}) mencatat perubahan {rw.change_pct:+}%, "
            f"yang memberikan konfirmasi 15% terhadap stabilitas proyeksi."
        )

        if bias == SentimentDirection.BULLISH_USD:
            playbook = {
                "EURUSD": "Cenderung tertekan ke bawah. Cari area Resistance kuat untuk Sell-on-Rally menjelang rilis.",
                "USDJPY": "Didukung kenaikan imbal hasil obligasi AS. Potensi uji level Resistance terdekat.",
                "XAUUSD (Gold)": "Emas rentan koreksi jika USD menguat tajam. Waspadai false breakout di level Support.",
                "Rekomendasi": "Pertimbangkan menunggu volatilitas 5 menit pertama pasca rilis sebelum eksekusi lanjutan."
            }
        elif bias == SentimentDirection.BEARISH_USD:
            playbook = {
                "EURUSD": "Peluang rebound ke atas. Menembus batas Resistance terdekat jika data resmi rilis di bawah estimasi.",
                "USDJPY": "Tekanan jual pada pasangan mata uang ini cukup tinggi. Potensi Sell momentum.",
                "XAUUSD (Gold)": "Sangat bullish untuk Emas (Gold) seiring melemahnya DXY dan turunnya yield US 10Y.",
                "Rekomendasi": "Pasang trailing stop ketat jika memegang posisi long USD."
            }
        else:
            playbook = {
                "EURUSD": "Pergerakan sideways/konsolidasi. Data berisiko menghasilkan 'whipsaw' dua arah.",
                "USDJPY": "Rentang terbatas. Tunggu rilis deviasi aktual terhadap konsensus.",
                "XAUUSD (Gold)": "Emas bergerak reaktif dalam range teknikal saat ini.",
                "Rekomendasi": "Hindari entry sebelum news. Tunggu kepastian angka resmi."
            }

        return summary, playbook
