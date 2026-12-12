import math
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from app.engine.precursors_config import EVENT_PRECURSORS_CONFIG
from app.models.schemas import (
    EventCategory,
    PrecursorItem,
    PredictionDetail,
    RealWorldConfluence,
    SentimentDirection,
)
from app.services.calendar_service import calendar_service


def _parse_num(val: Any) -> Optional[float]:
    if val is None:
        return None
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip()
    if not s or s == "-" or s.lower() == "none":
        return None
    clean = re.sub(r"[^\d.-]", "", s)
    if not clean or clean in ("-", ".", "-."):
        return None
    try:
        return float(clean)
    except ValueError:
        return None


def _fmt_num(val: Optional[float], unit: str) -> str:
    if val is None:
        return "-"
    u = f" {unit}" if unit and unit != "%" else (unit or "")
    if abs(val) >= 100 or float(val).is_integer():
        return f"{val:g}{u}"
    return f"{val:.2f}".rstrip("0").rstrip(".") + u


def _to_xau_bias(usd_signal: SentimentDirection) -> str:
    if usd_signal == SentimentDirection.BULLISH_USD:
        return "BEARISH_XAU"
    if usd_signal == SentimentDirection.BEARISH_USD:
        return "BULLISH_XAU"
    return "NEUTRAL"


def _ev_utc_dt(ev: Dict[str, Any]) -> Optional[datetime]:
    date_raw = ev.get("date_raw") or ev.get("date")
    time_utc = ev.get("time_utc") or "13:30"
    if not date_raw:
        return None
    try:
        return datetime.strptime(f"{date_raw} {time_utc}", "%Y-%m-%d %H:%M").replace(
            tzinfo=timezone.utc
        )
    except Exception:
        return None


def _parse_target_dt(scheduled_datetime: str) -> datetime:
    try:
        return datetime.fromisoformat(scheduled_datetime.replace("Z", "+00:00"))
    except Exception:
        return datetime.now(timezone.utc)


class PredictionCalculator:
    @staticmethod
    def calculate_surprise(
        actual: float,
        consensus: float,
        previous: float,
        is_inverse: bool = False,
        unit: str = "",
        item_id: str = "",
    ) -> tuple[float, float]:
        """
        Returns (raw_diff, surprise_pct).
        Positive surprise_pct = positive for USD (unless is_inverse is True).
        Uses unit-aware scaling so small percentage bases (~0.2%) don't explode
        and 50-centered PMI diffusion indices aren't underweighted.
        """
        diff = actual - consensus
        if unit == "pts":
            # Regional Fed diffusion indices (e.g. Philly Fed) swing ~15-25 pts vs ISM ~3-5 pts
            base = 20.0 if "philly" in item_id else 10.0
        elif unit == "%":
            # Prevent tiny MoM denominators (like 0.1% or 0.2%) from producing 300% spikes
            base = max(abs(consensus), abs(previous), 0.5)
        else:
            base = (
                abs(consensus)
                if abs(consensus) > 1e-4
                else (abs(previous) if abs(previous) > 1e-4 else 1.0)
            )
        pct = (diff / base) * 100.0

        if is_inverse:
            return diff, -pct
        return diff, pct

    @classmethod
    def evaluate_event(
        cls,
        category_str: str,
        consensus_val: float,
        scheduled_datetime: str,
        target_info: Optional[Dict[str, Any]] = None,
    ) -> PredictionDetail:
        config = EVENT_PRECURSORS_CONFIG.get(category_str)
        if not config:
            raise ValueError(f"Category {category_str} is not configured.")

        macro_events = calendar_service.get_live_macro_calendar()
        processed_precursors: List[PrecursorItem] = []
        weighted_official_score = 0.0
        released_weight = 0.0
        is_target_released = bool(target_info and target_info.get("is_released"))
        is_estimated_schedule = bool(target_info and target_info.get("is_estimated_schedule"))
        last_rel_date = target_info.get("last_released_date") if target_info else None
        last_rel_dt_str = target_info.get("last_released_dt_utc") if target_info else None
        last_rel_dt = _parse_target_dt(last_rel_dt_str) if last_rel_dt_str else None
        target_dt = _parse_target_dt(scheduled_datetime)
        now_utc = datetime.now(timezone.utc)

        for item in config["official_precursors"]:
            consensus = item["default_consensus"]
            previous = item["default_previous"]
            release_date = item.get("release_date", "Jadwal Kalender AS")
            next_upcoming_date: Optional[str] = None
            last_released_ref: Optional[str] = None
            actual = item.get("default_actual")
            impact_level = item.get("impact_level", "MEDIUM")
            data_period = item.get("data_period", "Bulanan")

            cal_match = item.get("calendar_match")
            if cal_match and macro_events:
                exact = item.get("exact_match", False)
                cal_l = cal_match.lower()
                matched = [
                    ev
                    for ev in macro_events
                    if (
                        ev.get("title", "").lower() == cal_l
                        if exact
                        else cal_l in ev.get("title", "").lower()
                    )
                ]
                released_evs_all = [
                    ev
                    for ev in matched
                    if _parse_num(ev.get("actual")) is not None
                    and (_ev_utc_dt(ev) is None or _ev_utc_dt(ev) <= target_dt)  # type: ignore[operator]
                ]
                # Exclude releases that happened on or before the previous cycle's target release
                # so prior-month prints (e.g. Dec 4 Hourly Earnings) don't bleed into the new cycle (e.g. Jan 8 NFP).
                if last_rel_dt is not None:
                    released_evs = [
                        ev
                        for ev in released_evs_all
                        if _ev_utc_dt(ev) is not None and _ev_utc_dt(ev) > last_rel_dt  # type: ignore[operator]
                    ]
                else:
                    released_evs = released_evs_all

                pending_evs = [
                    ev for ev in matched if _parse_num(ev.get("actual")) is None
                ]
                pending_before_target = [
                    ev
                    for ev in pending_evs
                    if _ev_utc_dt(ev) is not None
                    and now_utc - timedelta(days=1) <= _ev_utc_dt(ev) < target_dt  # type: ignore[operator]
                ]

                if not is_target_released and pending_before_target:
                    upcoming = pending_before_target[0]
                    actual = None
                    prev_parsed = _parse_num(upcoming.get("previous"))
                    fc_parsed = _parse_num(upcoming.get("forecast"))
                    previous = prev_parsed if prev_parsed is not None else previous
                    consensus = fc_parsed if fc_parsed is not None else previous
                    release_date = f"{upcoming.get('date')} • {upcoming.get('time_wib')} WIB"
                    next_upcoming_date = release_date
                    impact_level = upcoming.get("impact", impact_level)
                    if released_evs_all:
                        prev_rel = released_evs_all[-1]
                        last_released_ref = (
                            f"Rilis sebelumnya: {prev_rel.get('actual')} ({prev_rel.get('date')})"
                        )
                elif released_evs:
                    latest = released_evs[-1]
                    actual = _parse_num(latest.get("actual"))
                    prev_parsed = _parse_num(latest.get("previous"))
                    fc_parsed = _parse_num(latest.get("forecast"))
                    previous = prev_parsed if prev_parsed is not None else previous
                    consensus = fc_parsed if fc_parsed is not None else previous
                    release_date = f"{latest.get('date')} • {latest.get('time_wib')} WIB"
                    impact_level = latest.get("impact", impact_level)
                    future_evs = [
                        ev
                        for ev in pending_evs
                        if _ev_utc_dt(ev) is not None and _ev_utc_dt(ev) >= now_utc - timedelta(days=1)  # type: ignore[operator]
                    ]
                    if future_evs:
                        nxt = future_evs[0]
                        next_upcoming_date = f"{nxt.get('date')} • {nxt.get('time_wib')} WIB"
                elif pending_evs:
                    upcoming = pending_evs[0]
                    actual = None
                    prev_parsed = _parse_num(upcoming.get("previous"))
                    fc_parsed = _parse_num(upcoming.get("forecast"))
                    previous = prev_parsed if prev_parsed is not None else previous
                    consensus = fc_parsed if fc_parsed is not None else previous
                    release_date = f"{upcoming.get('date')} • {upcoming.get('time_wib')} WIB"
                    next_upcoming_date = release_date
                    impact_level = upcoming.get("impact", impact_level)
                elif released_evs_all:
                    # Next cycle slot for this indicator hasn't been published in the calendar feed yet
                    prev_rel = released_evs_all[-1]
                    actual = None
                    prev_val_num = _parse_num(prev_rel.get("actual"))
                    previous = prev_val_num if prev_val_num is not None else previous
                    consensus = previous
                    if category_str == "NFP" and item["id"] == "avg_hourly_earnings_nfp":
                        target_wib = target_dt + timedelta(hours=7)
                        release_date = f"{target_wib.strftime('%Y-%m-%d • %H:%M')} WIB"
                    else:
                        release_date = "Menunggu Jadwal Kalender"
                    next_upcoming_date = None
                    impact_level = prev_rel.get("impact", impact_level)
                    last_released_ref = (
                        f"Rilis sebelumnya: {prev_rel.get('actual')} ({prev_rel.get('date')})"
                    )

            is_inv = item.get("is_inverse", False)
            weight = item["weight"]
            is_released = actual is not None
            unit = item["unit"]

            if is_released and actual is not None:
                diff, pct = cls.calculate_surprise(actual, consensus, previous, is_inv, unit, item["id"])
                # Bounded score [-100, +100]
                sub_score = max(-100.0, min(100.0, pct * 2.5))

                if sub_score > 10:
                    sig = SentimentDirection.BULLISH_USD
                    status_lbl = f"USD Menguat ({diff:+.2g} {unit})".strip()
                    reason_prefix = (
                        f"Rilis aktual {_fmt_num(actual, unit)} (vs perkiraan/acuan {_fmt_num(consensus, unit)}). "
                    )
                    fundamental_reason = reason_prefix + item.get("bearish_xau_logic", item["note"])
                elif sub_score < -10:
                    sig = SentimentDirection.BEARISH_USD
                    status_lbl = f"USD Melemah ({diff:+.2g} {unit})".strip()
                    reason_prefix = (
                        f"Rilis aktual {_fmt_num(actual, unit)} (vs perkiraan/acuan {_fmt_num(consensus, unit)}). "
                    )
                    fundamental_reason = reason_prefix + item.get("bullish_xau_logic", item["note"])
                else:
                    sig = SentimentDirection.NEUTRAL
                    status_lbl = f"Sesuai Estimasi ({diff:+.2g} {unit})".strip()
                    fundamental_reason = (
                        f"Rilis aktual {_fmt_num(actual, unit)} relatif sejalan dengan perkiraan {_fmt_num(consensus, unit)}, "
                        "sehingga tidak memicu kejutan besar terhadap arah USD maupun XAU/USD."
                    )

                weighted_official_score += weight * sub_score
                released_weight += weight
            else:
                pct = 0.0
                sig = SentimentDirection.NEUTRAL
                status_lbl = "Menunggu Rilis"
                fundamental_reason = (
                    f"Dijadwalkan rilis {release_date} dengan estimasi {_fmt_num(consensus, unit)}. "
                    + item.get("pending_logic", item["note"])
                )

            processed_precursors.append(
                PrecursorItem(
                    name=item["name"],
                    category=item["category"],
                    impact_level=impact_level,
                    data_period=data_period,
                    release_date=release_date,
                    next_upcoming_date=next_upcoming_date,
                    last_released_ref=last_released_ref,
                    is_released=is_released,
                    weight=weight,
                    previous_val=previous,
                    consensus_val=consensus,
                    actual_val=actual,
                    unit=unit,
                    is_inverse=is_inv,
                    surprise_pct=round(pct, 2),
                    signal=sig,
                    xau_impact=_to_xau_bias(sig),
                    status_label=status_lbl,
                    note=item["note"],
                    fundamental_reason=fundamental_reason,
                )
            )

        if released_weight > 0:
            official_score = max(-100.0, min(100.0, weighted_official_score / released_weight))
        else:
            official_score = 0.0

        # Real-world field kept minimal for schema compatibility without skewing scores
        rw_cfg = config["real_world_factor"]
        rw_obj = RealWorldConfluence(
            name=rw_cfg["name"],
            data_period=rw_cfg.get("data_period", "Bulanan"),
            release_date=rw_cfg.get("release_date", "Update Berkala"),
            current_value=rw_cfg["default_current"],
            previous_value=rw_cfg["default_previous"],
            change_pct=0.0,
            unit=rw_cfg["unit"],
            weight=0.0,
            signal=SentimentDirection.NEUTRAL,
            headline=rw_cfg["headline"],
            explanation=rw_cfg["explanation"],
        )

        composite_score = max(-100.0, min(100.0, official_score))

        # Probability distribution via calibrated sigmoid
        prob_beat_raw = 1.0 / (1.0 + math.exp(-composite_score / 28.0))
        prob_beat = int(round(prob_beat_raw * 82.0 + 9.0))
        prob_miss = int(round((1.0 - prob_beat_raw) * 82.0 + 9.0))
        prob_neutral = max(6, 100 - (prob_beat + prob_miss))

        total_p = prob_beat + prob_miss + prob_neutral
        prob_beat = int(round((prob_beat / total_p) * 100))
        prob_miss = int(round((prob_miss / total_p) * 100))
        prob_neutral = 100 - (prob_beat + prob_miss)

        # Point Estimate & Reasonable Range
        std_dev = config.get("historical_std_dev", 1.0)
        point_delta = (composite_score / 100.0) * (std_dev * 0.75)
        model_pred_val = consensus_val + point_delta
        range_spread = std_dev * 0.6
        model_low = model_pred_val - range_spread
        model_high = model_pred_val + range_spread

        if composite_score >= 15.0:
            dominant_bias = SentimentDirection.BULLISH_USD
            bias_strength = "Kuat" if composite_score >= 40.0 else "Moderat"
        elif composite_score <= -15.0:
            dominant_bias = SentimentDirection.BEARISH_USD
            bias_strength = "Kuat" if composite_score <= -40.0 else "Moderat"
        else:
            dominant_bias = SentimentDirection.NEUTRAL
            bias_strength = "Berimbang"

        xau_bias = _to_xau_bias(dominant_bias)

        target_actual_raw = target_info.get("actual_raw") if target_info else None
        target_actual_num = target_info.get("actual_numeric") if target_info else None
        target_status = target_info.get("status") if target_info else "PENDING"
        consensus_raw = target_info.get("consensus_raw") if target_info else None
        previous_raw = target_info.get("previous_raw") if target_info else None
        last_rel_actual = target_info.get("last_released_actual_raw") if target_info else None
        last_rel_fc = target_info.get("last_released_forecast_raw") if target_info else None
        last_rel_status = target_info.get("last_released_status") if target_info else None

        summary, playbook = cls._generate_insights(
            category_str,
            dominant_bias,
            xau_bias,
            bias_strength,
            prob_beat,
            prob_miss,
            consensus_val,
            model_pred_val,
            config["unit"],
            processed_precursors,
            is_target_released,
            target_actual_raw,
            target_status,
        )

        # Target period label
        bulan_id = [
            "",
            "Januari",
            "Februari",
            "Maret",
            "April",
            "Mei",
            "Juni",
            "Juli",
            "Agustus",
            "September",
            "Oktober",
            "November",
            "Desember",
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
                "NFP": f"Ketenagakerjaan {bulan_id[month]} {year}",
                "CPI": f"Inflasi Konsumen {bulan_id[month]} {year}",
                "PPI": f"Inflasi Produsen {bulan_id[month]} {year}",
                "FOMC": f"Rapat FOMC {bulan_id[month]} {year}",
            }.get(category_str, f"{bulan_id[month]} {year}")
        except Exception:
            period_label = config.get("target_period", "Periode Berjalan")

        decimals = 1 if category_str == "NFP" else 2
        return PredictionDetail(
            event_id=f"{category_str.lower()}_{scheduled_datetime[:10]}",
            event_title=config["title"],
            category=EventCategory(category_str),
            target_period=period_label,
            scheduled_datetime=scheduled_datetime,
            consensus_raw=consensus_raw,
            previous_raw=previous_raw,
            is_target_released=is_target_released,
            is_estimated_schedule=is_estimated_schedule,
            target_actual_raw=target_actual_raw,
            target_actual_numeric=target_actual_num,
            target_status=target_status,
            last_released_actual_raw=last_rel_actual,
            last_released_forecast_raw=last_rel_fc,
            last_released_date=last_rel_date,
            last_released_status=last_rel_status,
            consensus_numeric=consensus_val,
            model_predicted_val=round(model_pred_val, decimals),
            model_range_low=round(model_low, decimals),
            model_range_high=round(model_high, decimals),
            unit=config["unit"],
            prob_beat=prob_beat,
            prob_meet_or_neutral=prob_neutral,
            prob_miss=prob_miss,
            dominant_bias=dominant_bias,
            xau_bias=xau_bias,
            bias_strength=bias_strength,
            official_precursors_score=round(official_score, 1),
            real_world_modifier_score=0.0,
            composite_score=round(composite_score, 1),
            precursors=processed_precursors,
            real_world_factor=rw_obj,
            executive_summary=summary,
            trading_playbook=playbook,
        )

    @staticmethod
    def _generate_insights(
        category: str,
        bias: SentimentDirection,
        xau_bias: str,
        strength: str,
        prob_beat: int,
        prob_miss: int,
        consensus: float,
        predicted: float,
        unit: str,
        precursors: List[PrecursorItem],
        is_target_released: bool,
        target_actual_raw: Optional[str],
        target_status: Optional[str],
    ) -> tuple[str, Dict[str, str]]:
        bullish_xau_items = [p.name for p in precursors if p.xau_impact == "BULLISH_XAU"]
        bearish_xau_items = [p.name for p in precursors if p.xau_impact == "BEARISH_XAU"]

        bull_text = ", ".join(bullish_xau_items[:2]) if bullish_xau_items else "belum ada pendorong dovish dominan"
        bear_text = ", ".join(bearish_xau_items[:2]) if bearish_xau_items else "belum ada tekanan hawkish dominan"

        released_count = sum(1 for p in precursors if p.is_released)

        if released_count == 0:
            summary = (
                f"Siklus baru {category} telah dimulai. Seluruh {len(precursors)} indikator pendukung untuk rilis bulan berikutnya "
                f"masih menunggu jadwal rilis resmi, sehingga skor bias masih netral (0.0) hingga data awal mulai keluar."
            )
        elif is_target_released and target_actual_raw is not None:
            summary = (
                f"Rilis {category} periode ini telah keluar dengan angka aktual {target_actual_raw} "
                f"(status: {target_status} vs konsensus {_fmt_num(consensus, unit)}). "
                f"Model indikator pendukung sebelumnya membaca probabilitas Beat {prob_beat}% / Miss {prob_miss}% "
                f"dengan dorongan utama dari {bull_text if xau_bias == 'BULLISH_XAU' else bear_text}."
            )
        elif xau_bias == "BULLISH_XAU":
            summary = (
                f"Agregasi indikator pendukung {category} mengindikasikan peluang {prob_miss}% data dirilis di bawah ekspektasi pasar "
                f"({_fmt_num(consensus, unit)}), dengan estimasi model sekitar {_fmt_num(predicted, unit)}. "
                f"Pelemahan indikator seperti {bull_text} berpotensi melemahkan USD dan memberi bias Bullish ({strength}) pada XAU/USD."
            )
        elif xau_bias == "BEARISH_XAU":
            summary = (
                f"Agregasi indikator pendukung {category} menunjukkan peluang {prob_beat}% data melampaui konsensus "
                f"({_fmt_num(consensus, unit)}), dengan estimasi model sekitar {_fmt_num(predicted, unit)}. "
                f"Kekuatan dari {bear_text} berpotensi menopang USD dan memberi tekanan Bearish ({strength}) pada XAU/USD."
            )
        else:
            summary = (
                f"Sinyal indikator pendukung {category} masih berimbang antara faktor pendorong dan penahan "
                f"(probabilitas Beat {prob_beat}% vs Miss {prob_miss}% terhadap konsensus {_fmt_num(consensus, unit)}). "
                "Pasar menunggu rilis resmi untuk konfirmasi arah XAU/USD berikutnya."
            )

        if xau_bias == "BULLISH_XAU":
            playbook = {
                "XAUUSD (Gold)": (
                    f"Bias utama XAU/USD mengarah Bullish ({strength}). Jika rilis {category} mengonfirmasi pelemahan di bawah "
                    f"{_fmt_num(consensus, unit)}, pelemahan yield US10Y dan DXY berpotensi mendorong emas menembus area resistance terdekat."
                ),
                "Skenario Berlawanan": (
                    f"Waspadai pembalikan arah (spike turun) apabila {category} justru melampaui konsensus {_fmt_num(consensus, unit)}, "
                    "yang dapat memicu penguatan cepat USD."
                ),
                "Rekomendasi": "Tunggu konfirmasi penutupan candle M5/M15 setelah rilis agar terhindar dari spread melebar dan whipsaw awal.",
            }
        elif xau_bias == "BEARISH_XAU":
            playbook = {
                "XAUUSD (Gold)": (
                    f"Bias utama XAU/USD cenderung tertekan Bearish ({strength}). Jika rilis {category} melampaui "
                    f"{_fmt_num(consensus, unit)}, ekspektasi suku bunga tinggi lebih lama akan menguatkan USD dan menekan harga emas ke area support."
                ),
                "Skenario Berlawanan": (
                    f"Jika data {category} ternyata dirilis jauh di bawah {_fmt_num(consensus, unit)}, pelemahan USD yang cepat berpotensi memicu reli rebound XAU/USD."
                ),
                "Rekomendasi": "Hindari entry agresif tepat sebelum rilis; perhatikan reaksi DXY dan imbal hasil US 10Y pada 5–10 menit pertama.",
            }
        else:
            playbook = {
                "XAUUSD (Gold)": (
                    "Sinyal fundamental pendukung terbagi dua arah sehingga XAU/USD rentan bergerak dua arah (whipsaw) saat rilis."
                ),
                "Skenario Berlawanan": (
                    f"Fokus pada deviasi aktual terhadap konsensus {_fmt_num(consensus, unit)}: angka di atas konsensus menekan emas, di bawah konsensus mendorong emas."
                ),
                "Rekomendasi": "Utamakan menunggu angka aktual dirilis sebelum mengambil posisi arah tren.",
            }

        return summary, playbook
