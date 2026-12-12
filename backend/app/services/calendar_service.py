import json
import logging
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.models.schemas import EconomicEvent, EventCategory, ImpactLevel

logger = logging.getLogger(__name__)

# Noise entries that are Treasury allotment sub-lines or grain/agricultural export logs
NOISE_KEYWORDS = (
    "usda",
    "wasde",
    "bill auction",
    "note auction",
    "bond auction",
    "tips auction",
    "frn auction",
)

INVERSE_KEYWORDS = (
    "unemployment",
    "jobless claims",
    "continuing jobless",
    "job cuts",
    "challenger",
)


def _format_tv_value(val: Any, unit: Optional[str], scale: Optional[str]) -> Optional[str]:
    if val is None:
        return None
    if isinstance(val, str):
        stripped = val.strip()
        if not stripped or stripped == "-" or stripped.lower() == "none":
            return None
        return stripped

    unit_str = (unit or "").strip()
    scale_str = (scale or "").strip()

    if isinstance(val, float):
        # Avoid trailing .0 for whole numbers like 4.0 -> 4, -6.0 -> -6
        val_str = f"{val:g}"
    else:
        val_str = str(val)

    if unit_str == "$":
        return f"${val_str}{scale_str}"
    return f"{val_str}{scale_str}{unit_str}"


def _parse_numeric(val: Any) -> Optional[float]:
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


def _compute_status(
    actual_num: Optional[float],
    forecast_num: Optional[float],
    title_l: str,
) -> str:
    if actual_num is None:
        return "PENDING"
    if forecast_num is None:
        return "RELEASED"

    is_inv = any(inv in title_l for inv in INVERSE_KEYWORDS)
    diff = actual_num - forecast_num
    if abs(diff) < 1e-4:
        return "IN_LINE"
    if (diff > 0 and not is_inv) or (diff < 0 and is_inv):
        return "BEAT"
    return "MISS"


def _map_importance(imp: Any) -> str:
    if imp == 1 or str(imp).upper() == "HIGH":
        return "HIGH"
    if imp == 0 or str(imp).upper() == "MEDIUM":
        return "MEDIUM"
    return "LOW"


class CalendarService:
    def __init__(self):
        self._macro_cache: List[Dict[str, Any]] = []
        self._last_macro_fetch: Optional[datetime] = None

    def get_live_macro_calendar(self) -> List[Dict[str, Any]]:
        """
        Fetches live USD-only economic calendar events (High, Medium, and Low impact)
        with Actual, Forecast, and Previous values.
        """
        now = datetime.now(timezone.utc)
        if self._macro_cache and self._last_macro_fetch:
            elapsed = (now - self._last_macro_fetch).total_seconds()
            if elapsed < 300:  # 5 minutes cache
                return self._macro_cache

        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            "Origin": "https://www.tradingview.com",
            "Referer": "https://www.tradingview.com/",
        }

        # 32 days back to 45 days forward to capture full monthly cycle + upcoming rolling releases
        start_date = (now - timedelta(days=32)).strftime("%Y-%m-%dT00:00:00.000Z")
        end_date = (now + timedelta(days=45)).strftime("%Y-%m-%dT23:59:59.000Z")

        url = "https://economic-calendar.tradingview.com/events"
        params = {"from": start_date, "to": end_date, "countries": "US"}

        try:
            with httpx.Client(timeout=8.0) as client:
                resp = client.get(url, params=params, headers=headers)
                if resp.status_code == 200:
                    events = resp.json().get("result", [])
                    parsed = self._process_raw_events(events)
                    if parsed:
                        self._macro_cache = parsed
                        self._last_macro_fetch = now
                        return parsed
        except Exception as e:
            logger.warning(f"Error fetching live calendar: {e}")

        if self._macro_cache:
            # Avoid repeated timeouts within the same request cycle
            self._last_macro_fetch = now - timedelta(seconds=240)
            return self._macro_cache

        cached_data = self._load_from_json_cache()
        if cached_data:
            self._macro_cache = cached_data
            self._last_macro_fetch = now - timedelta(seconds=240)
            return cached_data

        return self._get_fallback_events()

    def _load_from_json_cache(self) -> List[Dict[str, Any]]:
        cache_path = os.path.join(os.path.dirname(__file__), "macro_calendar_cache.json")
        if not os.path.exists(cache_path):
            return []
        try:
            with open(cache_path, "r", encoding="utf-8") as f:
                items = json.load(f)

            results = []
            for idx, item in enumerate(items):
                country = str(item.get("country", "USD")).upper()
                if country not in ("USD", "US"):
                    continue

                title = item.get("title", "")
                title_l = title.lower()
                date_str = item.get("date", "")
                time_utc = item.get("time", "13:30")
                impact = _map_importance(item.get("impact", "MEDIUM"))

                raw_act = item.get("actual")
                raw_fc = item.get("forecast")
                raw_prev = item.get("previous")

                act_str = (
                    str(raw_act).strip()
                    if raw_act is not None and str(raw_act).strip() not in ("", "-", "None")
                    else None
                )
                fc_str = (
                    str(raw_fc).strip()
                    if raw_fc is not None and str(raw_fc).strip() not in ("", "-", "None")
                    else None
                )
                prev_str = (
                    str(raw_prev).strip()
                    if raw_prev is not None and str(raw_prev).strip() not in ("", "-", "None")
                    else None
                )

                act_num = _parse_numeric(act_str)
                fc_num = _parse_numeric(fc_str)
                status = _compute_status(act_num, fc_num, title_l)

                try:
                    dt_utc = datetime.strptime(f"{date_str} {time_utc}", "%Y-%m-%d %H:%M")
                    dt_wib = dt_utc + timedelta(hours=7)
                    time_wib = dt_wib.strftime("%H:%M")
                    display_date = dt_wib.strftime("%Y-%m-%d")
                except Exception:
                    time_wib = time_utc
                    display_date = date_str

                slug = re.sub(r"[^a-zA-Z0-9]", "_", title[:15]).lower()
                results.append(
                    {
                        "id": f"event_{display_date}_{slug}_{idx}",
                        "title": title,
                        "date": display_date,
                        "date_raw": date_str,
                        "time_wib": time_wib,
                        "time_utc": time_utc,
                        "country": "USD",
                        "impact": impact,
                        "actual": act_str,
                        "forecast": fc_str,
                        "previous": prev_str,
                        "raw_actual": act_num,
                        "raw_forecast": fc_num,
                        "raw_previous": _parse_numeric(prev_str),
                        "status": status,
                        "category": item.get("category") or self._categorize(title_l),
                    }
                )

            results.sort(key=lambda x: (x["date"], x["time_wib"]))
            return results
        except Exception as e:
            logger.warning(f"Error loading from macro_calendar_cache.json: {e}")
            return []

    def _process_raw_events(self, events: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        results = []
        for e in events:
            # Strict USD-only enforcement
            ev_country = str(e.get("country", "")).upper()
            ev_currency = str(e.get("currency", "")).upper()
            if ev_country != "US" and ev_currency != "USD":
                continue

            title = (e.get("title") or "").strip()
            if not title:
                continue
            title_l = title.lower()

            if any(noise in title_l for noise in NOISE_KEYWORDS):
                continue

            imp = e.get("importance")
            impact_label = _map_importance(imp)

            unit = e.get("unit")
            scale = e.get("scale")

            raw_act = e.get("actual")
            raw_fc = e.get("forecast")
            raw_prev = e.get("previous")

            # Fallback to actualRaw only if actual is None and no scale mismatch
            if raw_act is None and e.get("actualRaw") is not None and not scale:
                raw_act = e.get("actualRaw")

            actual_str = _format_tv_value(raw_act, unit, scale)
            forecast_str = _format_tv_value(raw_fc, unit, scale)
            previous_str = _format_tv_value(raw_prev, unit, scale)

            act_num = _parse_numeric(raw_act)
            fc_num = _parse_numeric(raw_fc)
            prev_num = _parse_numeric(raw_prev)

            status = _compute_status(act_num, fc_num, title_l)

            raw_dt = e.get("date", "")
            date_str = raw_dt[:10]
            time_utc = raw_dt[11:16] if len(raw_dt) >= 16 else "13:30"

            try:
                dt_utc = datetime.strptime(f"{date_str} {time_utc}", "%Y-%m-%d %H:%M")
                dt_wib = dt_utc + timedelta(hours=7)
                time_wib = dt_wib.strftime("%H:%M")
                display_date = dt_wib.strftime("%Y-%m-%d")
            except Exception:
                time_wib = time_utc
                display_date = date_str

            results.append(
                {
                    "id": str(e.get("id", f"{date_str}_{title[:15]}")),
                    "title": title,
                    "date": display_date,
                    "date_raw": date_str,
                    "time_wib": time_wib,
                    "time_utc": time_utc,
                    "country": "USD",
                    "impact": impact_label,
                    "actual": actual_str,
                    "forecast": forecast_str,
                    "previous": previous_str,
                    "raw_actual": act_num,
                    "raw_forecast": fc_num,
                    "raw_previous": prev_num,
                    "unit": (unit or "") + (scale or ""),
                    "status": status,
                    "category": self._categorize(title_l),
                }
            )

        results.sort(key=lambda x: (x["date"], x["time_wib"]))
        return results

    @staticmethod
    def _categorize(title_l: str) -> str:
        if any(
            k in title_l
            for k in (
                "payroll",
                "jobless",
                "adp",
                "unemployment",
                "earnings",
                "jolts",
                "job cuts",
                "challenger",
                "participation rate",
                "weekly hours",
                "labour costs",
                "labor costs",
                "productivity",
                "employment",
            )
        ):
            return "KETENAGAKERJAAN (NFP)"
        if any(
            k in title_l
            for k in (
                "cpi",
                "ppi",
                "pce",
                "inflation",
                "prices",
                "price index",
                "import prices",
                "export prices",
            )
        ):
            return "INFLASI (CPI / PPI)"
        if any(
            k in title_l
            for k in (
                "interest rate",
                "fomc",
                "fed ",
                "fed's",
                "federal",
                "beige book",
                "monetary",
                "reserve balances",
            )
        ):
            return "FOMC / SUKU BUNGA"
        if any(
            k in title_l
            for k in (
                "gdp",
                "retail sales",
                "ism",
                "pmi",
                "durable goods",
                "factory orders",
                "industrial production",
                "consumer confidence",
                "consumer sentiment",
                "trade",
                "inventories",
                "construction",
                "housing",
                "home sales",
                "building permits",
            )
        ):
            return "AKTIVITAS & PERTUMBUHAN"
        return "MAKRO LAINNYA"

    async def get_filtered_events(self, only_major: bool = True) -> List[EconomicEvent]:
        """Returns EconomicEvent models for /api/events."""
        macro = self.get_live_macro_calendar()
        output: List[EconomicEvent] = []
        for ev in macro:
            title_l = ev["title"].lower()
            cat = EventCategory.OTHER
            if "non farm payrolls" in title_l:
                cat = EventCategory.NFP
            elif title_l in ("core inflation rate mom", "inflation rate mom", "inflation rate yoy"):
                cat = EventCategory.CPI
            elif title_l in ("ppi mom", "core ppi mom"):
                cat = EventCategory.PPI
            elif title_l == "interest rate":
                cat = EventCategory.FOMC

            if only_major and cat == EventCategory.OTHER:
                continue

            imp_map = {
                "HIGH": ImpactLevel.HIGH,
                "MEDIUM": ImpactLevel.MEDIUM,
                "LOW": ImpactLevel.LOW,
            }
            output.append(
                EconomicEvent(
                    id=ev["id"],
                    title=ev["title"],
                    country="USD",
                    category=cat,
                    date=ev["date"],
                    time=ev["time_wib"],
                    impact=imp_map.get(ev["impact"], ImpactLevel.MEDIUM),
                    forecast=ev.get("forecast"),
                    previous=ev.get("previous"),
                    actual=ev.get("actual"),
                )
            )
        return output

    def _get_fallback_events(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "usd_nfp_20261204",
                "title": "Non Farm Payrolls",
                "date": "2026-12-04",
                "date_raw": "2026-12-04",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": "-6K",
                "forecast": "90K",
                "previous": "144K",
                "raw_actual": -6.0,
                "raw_forecast": 90.0,
                "raw_previous": 144.0,
                "unit": "K",
                "status": "MISS",
                "category": "KETENAGAKERJAAN (NFP)",
            },
            {
                "id": "usd_fomc_20261209",
                "title": "Interest Rate",
                "date": "2026-12-10",
                "date_raw": "2026-12-09",
                "time_wib": "02:00",
                "time_utc": "19:00",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "4.25%",
                "previous": None,
                "raw_actual": None,
                "raw_forecast": 4.25,
                "raw_previous": None,
                "unit": "%",
                "status": "PENDING",
                "category": "FOMC / SUKU BUNGA",
            },
            {
                "id": "usd_cpi_20261210",
                "title": "Core Inflation Rate MoM",
                "date": "2026-12-10",
                "date_raw": "2026-12-10",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "0.2%",
                "previous": "0.3%",
                "raw_actual": None,
                "raw_forecast": 0.2,
                "raw_previous": 0.3,
                "unit": "%",
                "status": "PENDING",
                "category": "INFLASI (CPI / PPI)",
            },
            {
                "id": "usd_ppi_20261215",
                "title": "PPI MoM",
                "date": "2026-12-15",
                "date_raw": "2026-12-15",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "-0.1%",
                "previous": "0.3%",
                "raw_actual": None,
                "raw_forecast": -0.1,
                "raw_previous": 0.3,
                "unit": "%",
                "status": "PENDING",
                "category": "INFLASI (CPI / PPI)",
            },
        ]

    @staticmethod
    def _estimate_next_release_date(
        cat: str,
        latest_date_str: str,
        events: List[Dict[str, Any]],
    ) -> tuple[str, str]:
        """Estimates next month's release date (UTC) after the current cycle has released."""
        try:
            base_dt = datetime.strptime(latest_date_str, "%Y-%m-%d")
        except Exception:
            base_dt = datetime.now(timezone.utc).replace(tzinfo=None)

        year = base_dt.year
        month = base_dt.month + 1
        if month > 12:
            month = 1
            year += 1

        if cat == "NFP":
            # If next month's ADP Employment Change is already in the calendar, NFP is always ADP + 2 days (Friday)
            ym_prefix = f"{year:04d}-{month:02d}"
            adp_next = [
                e
                for e in events
                if e.get("title", "").lower() == "adp employment change"
                and e.get("actual") is None
                and str(e.get("date_raw", "")).startswith(ym_prefix)
            ]
            if adp_next:
                adp_dt = datetime.strptime(adp_next[0]["date_raw"], "%Y-%m-%d")
                nfp_dt = adp_dt + timedelta(days=2)
                return nfp_dt.strftime("%Y-%m-%d"), "13:30"

            # Otherwise: first Friday of next month (or second Friday if Jan 1)
            first_day = datetime(year, month, 1)
            days_to_fri = (4 - first_day.weekday()) % 7
            nfp_dt = first_day + timedelta(days=days_to_fri)
            if month == 1 and nfp_dt.day == 1:
                nfp_dt += timedelta(days=7)
            return nfp_dt.strftime("%Y-%m-%d"), "13:30"

        if cat == "FOMC":
            cand = base_dt + timedelta(days=42)
            while cand.weekday() != 2:  # Wednesday
                cand += timedelta(days=1)
            return cand.strftime("%Y-%m-%d"), "19:00"

        # CPI / PPI: ~1 month ahead on a weekday
        day = min(base_dt.day, 28)
        cand = datetime(year, month, day)
        while cand.weekday() >= 5:
            cand += timedelta(days=1)
        return cand.strftime("%Y-%m-%d"), "13:30"

    def get_next_major_target(self, category: str) -> Dict[str, Any]:
        """
        Dynamically finds the next upcoming scheduled release for NFP, CPI, PPI, or FOMC.
        If the current month's release already came out and next month isn't in the calendar feed yet,
        automatically advances to next month's cycle while preserving last-release context.
        """
        events = self.get_live_macro_calendar()
        cat = category.upper()

        if cat == "NFP":
            matched = [e for e in events if e.get("title", "").lower() == "non farm payrolls"]
            default_dt, default_fc = "2027-01-08T13:30:00Z", 90.0
        elif cat == "FOMC":
            matched = [e for e in events if e.get("title", "").lower() == "interest rate"]
            default_dt, default_fc = "2026-12-09T19:00:00Z", 4.25
        elif cat == "CPI":
            core_matched = [e for e in events if e.get("title", "").lower() == "core inflation rate mom"]
            matched = core_matched or [e for e in events if e.get("title", "").lower() == "inflation rate mom"]
            default_dt, default_fc = "2026-12-10T13:30:00Z", 0.2
        elif cat == "PPI":
            matched = [e for e in events if e.get("title", "").lower() == "ppi mom"]
            default_dt, default_fc = "2026-12-15T13:30:00Z", -0.1
        else:
            return {
                "scheduled_datetime": datetime.now(timezone.utc).isoformat(),
                "consensus": 0.0,
                "is_released": False,
                "is_estimated_schedule": False,
                "actual_raw": None,
                "actual_numeric": None,
                "previous_raw": None,
                "status": "PENDING",
            }

        released_matched = [e for e in matched if e.get("actual") is not None]
        latest_released = released_matched[-1] if released_matched else None
        pending = [e for e in matched if e.get("actual") is None]

        if pending:
            target = pending[0]
            date_raw = target.get("date_raw") or target.get("date")
            time_utc = target.get("time_utc", "13:30")
            sched_dt = f"{date_raw}T{time_utc}:00Z"

            fc_val = _parse_numeric(target.get("forecast"))
            if fc_val is None:
                fc_val = _parse_numeric(target.get("previous"))
            if fc_val is None:
                fc_val = default_fc

            return {
                "scheduled_datetime": sched_dt,
                "consensus": fc_val,
                "consensus_raw": target.get("forecast"),
                "previous_raw": target.get("previous"),
                "is_released": False,
                "is_estimated_schedule": False,
                "actual_raw": None,
                "actual_numeric": None,
                "status": "PENDING",
                "last_released_actual_raw": latest_released.get("actual") if latest_released else None,
                "last_released_forecast_raw": latest_released.get("forecast") if latest_released else None,
                "last_released_date": latest_released.get("date") if latest_released else None,
                "last_released_dt_utc": (
                    f"{latest_released.get('date_raw') or latest_released.get('date')}T{latest_released.get('time_utc', '13:30')}:00Z"
                    if latest_released
                    else None
                ),
                "last_released_status": latest_released.get("status") if latest_released else None,
            }

        if latest_released:
            latest_date_raw = latest_released.get("date_raw") or latest_released.get("date")
            next_date_raw, next_time_utc = self._estimate_next_release_date(
                cat, str(latest_date_raw), events
            )
            fc_val = _parse_numeric(latest_released.get("forecast"))
            if fc_val is None:
                fc_val = default_fc

            return {
                "scheduled_datetime": f"{next_date_raw}T{next_time_utc}:00Z",
                "consensus": fc_val,
                "consensus_raw": None,
                "previous_raw": latest_released.get("actual"),
                "is_released": False,
                "is_estimated_schedule": True,
                "actual_raw": None,
                "actual_numeric": None,
                "status": "PENDING",
                "last_released_actual_raw": latest_released.get("actual"),
                "last_released_forecast_raw": latest_released.get("forecast"),
                "last_released_date": latest_released.get("date"),
                "last_released_dt_utc": (
                    f"{latest_date_raw}T{latest_released.get('time_utc', '13:30')}:00Z"
                ),
                "last_released_status": latest_released.get("status"),
            }

        return {
            "scheduled_datetime": default_dt,
            "consensus": default_fc,
            "consensus_raw": None,
            "previous_raw": None,
            "is_released": False,
            "is_estimated_schedule": True,
            "actual_raw": None,
            "actual_numeric": None,
            "status": "PENDING",
        }


calendar_service = CalendarService()
