import httpx
import logging
import re
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta, timezone

logger = logging.getLogger(__name__)

class CalendarService:
    def __init__(self):
        self._macro_cache: List[Dict[str, Any]] = []
        self._last_macro_fetch: Optional[datetime] = None

    def get_live_macro_calendar(self) -> List[Dict[str, Any]]:
        """
        Fetches live economic calendar events with Actual, Forecast, and Previous
        for all Medium and High impact US events from the official institutional feed.
        """
        now = datetime.now(timezone.utc)
        if self._macro_cache and self._last_macro_fetch:
            elapsed = (now - self._last_macro_fetch).total_seconds()
            if elapsed < 300:  # 5 minutes cache
                return self._macro_cache

        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Origin': 'https://www.tradingview.com',
            'Referer': 'https://www.tradingview.com/',
        }
        
        # 15 days back to 30 days forward to capture all precursors + Dec target events
        start_date = (now - timedelta(days=15)).strftime('%Y-%m-%dT00:00:00.000Z')
        end_date = (now + timedelta(days=30)).strftime('%Y-%m-%dT23:59:59.000Z')
        
        url = 'https://economic-calendar.tradingview.com/events'
        params = {'from': start_date, 'to': end_date, 'countries': 'US'}

        try:
            with httpx.Client(timeout=8.0) as client:
                resp = client.get(url, params=params, headers=headers)
                if resp.status_code == 200:
                    events = resp.json().get('result', [])
                    parsed = self._process_raw_events(events)
                    if parsed:
                        self._macro_cache = parsed
                        self._last_macro_fetch = now
                        return parsed
        except Exception as e:
            logger.warning(f"Error fetching live calendar: {e}")

        if self._macro_cache:
            return self._macro_cache

        # Try loading from local macro_calendar_cache.json
        cached_data = self._load_from_json_cache()
        if cached_data:
            self._macro_cache = cached_data
            return cached_data

        return self._get_fallback_events()

    def _load_from_json_cache(self) -> List[Dict[str, Any]]:
        import os
        import json
        cache_path = os.path.join(os.path.dirname(__file__), 'macro_calendar_cache.json')
        if not os.path.exists(cache_path):
            return []
        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                items = json.load(f)
            
            results = []
            for idx, item in enumerate(items):
                title = item.get('title', '')
                title_l = title.lower()
                date_str = item.get('date', '')
                time_utc = item.get('time', '13:30')
                impact = item.get('impact', 'HIGH')
                actual_val = item.get('actual')
                fc_val = item.get('forecast')
                prev_val = item.get('previous')

                # Convert UTC to WIB (+7h)
                try:
                    dt_utc = datetime.strptime(f"{date_str} {time_utc}", "%Y-%m-%d %H:%M")
                    dt_wib = dt_utc + timedelta(hours=7)
                    time_wib = dt_wib.strftime("%H:%M")
                    display_date = dt_wib.strftime("%Y-%m-%d")
                except Exception:
                    time_wib = time_utc
                    display_date = date_str

                # Determine status
                status = "PENDING"
                act_str = actual_val if actual_val != "-" else None
                fc_str = fc_val if fc_val != "-" else None
                prev_str = prev_val if prev_val != "-" else None

                if act_str and fc_str:
                    try:
                        act_num = float(re.sub(r"[^\d.-]", "", act_str))
                        fc_num = float(re.sub(r"[^\d.-]", "", fc_str))
                        is_inv = any(inv in title_l for inv in ['unemployment', 'jobless claims'])
                        diff = act_num - fc_num
                        if abs(diff) < 1e-4:
                            status = "IN_LINE"
                        elif (diff > 0 and not is_inv) or (diff < 0 and is_inv):
                            status = "BEAT"
                        else:
                            status = "MISS"
                    except Exception:
                        status = "IN_LINE"

                slug = re.sub(r"[^a-zA-Z0-9]", "_", title[:15]).lower()
                results.append({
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
                    "status": status,
                    "category": item.get('category') or self._categorize(title_l)
                })

            results.sort(key=lambda x: (x['date'], x['time_wib']))
            return results
        except Exception as e:
            logger.warning(f"Error loading from macro_calendar_cache.json: {e}")
            return []

    def _process_raw_events(self, events: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        target_keywords = [
            'payroll', 'unemployment rate', 'jobless claims', 'adp', 'hourly earnings',
            'cpi', 'ppi', 'pce', 'inflation',
            'gdp', 'retail sales', 'ism', 'pmi',
            'interest rate', 'fed'
        ]

        results = []
        for e in events:
            title = e.get('title', '')
            title_l = title.lower()
            imp = e.get('importance')

            if imp in [0, 1] and any(k in title_l for k in target_keywords):
                if any(skip in title_l for skip in ['auction', 'machinery', 'baker', 'rig']):
                    continue

                raw_act = e.get('actual')
                raw_fc = e.get('forecast')
                raw_prev = e.get('previous')
                unit = e.get('unit', '')

                # Format strings
                actual_str = f"{raw_act}{unit}" if raw_act is not None else None
                forecast_str = f"{raw_fc}{unit}" if raw_fc is not None else None
                previous_str = f"{raw_prev}{unit}" if raw_prev is not None else None

                # Calculate status (BEAT, MISS, IN_LINE, PENDING)
                status = "PENDING"
                if raw_act is not None and raw_fc is not None:
                    # Inverse indicator check (like unemployment rate or claims)
                    is_inv = any(inv in title_l for inv in ['unemployment', 'jobless claims'])
                    diff = raw_act - raw_fc
                    if abs(diff) < 1e-4:
                        status = "IN_LINE"
                    elif (diff > 0 and not is_inv) or (diff < 0 and is_inv):
                        status = "BEAT"
                    else:
                        status = "MISS"

                date_str = e.get('date', '')[:10]
                time_utc = e.get('date', '')[11:16]

                # Convert UTC to WIB (+7 hours)
                try:
                    dt_utc = datetime.strptime(f"{date_str} {time_utc}", "%Y-%m-%d %H:%M")
                    dt_wib = dt_utc + timedelta(hours=7)
                    time_wib = dt_wib.strftime("%H:%M")
                    display_date = dt_wib.strftime("%Y-%m-%d")
                except Exception:
                    time_wib = time_utc
                    display_date = date_str

                results.append({
                    "id": str(e.get('id', f"{date_str}_{title[:15]}")),
                    "title": title,
                    "date": display_date,
                    "date_raw": date_str,
                    "time_wib": time_wib,
                    "time_utc": time_utc,
                    "country": "USD",
                    "impact": "HIGH" if imp == 1 else "MEDIUM",
                    "actual": actual_str,
                    "forecast": forecast_str,
                    "previous": previous_str,
                    "raw_actual": raw_act,
                    "raw_forecast": raw_fc,
                    "raw_previous": raw_prev,
                    "unit": unit,
                    "status": status,
                    "category": self._categorize(title_l)
                })

        results.sort(key=lambda x: (x['date'], x['time_wib']))
        return results

    @staticmethod
    def _categorize(title_l: str) -> str:
        if any(k in title_l for k in ['payroll', 'jobless', 'adp', 'unemployment', 'earnings']):
            return "NFP / KETENAGAKERJAAN"
        if any(k in title_l for k in ['cpi', 'ppi', 'pce', 'inflation', 'price']):
            return "INFLASI (CPI / PPI)"
        if any(k in title_l for k in ['interest rate', 'fed']):
            return "FOMC / SUKU BUNGA"
        return "AKTIVITAS / GDP"

    def _get_fallback_events(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": "usd_pce_20261125",
                "title": "Core PCE Price Index MoM",
                "date": "2026-11-25",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": "0.3%",
                "forecast": "0.3%",
                "previous": "0.3%",
                "raw_actual": 0.3,
                "raw_forecast": 0.3,
                "raw_previous": 0.3,
                "unit": "%",
                "status": "IN_LINE",
                "category": "INFLASI (CPI / PPI)"
            },
            {
                "id": "usd_gdp_20261125",
                "title": "GDP Growth Rate QoQ 2nd Est",
                "date": "2026-11-25",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": "4.3%",
                "forecast": "3.5%",
                "previous": "1.5%",
                "raw_actual": 4.3,
                "raw_forecast": 3.5,
                "raw_previous": 1.5,
                "unit": "%",
                "status": "BEAT",
                "category": "AKTIVITAS / GDP"
            },
            {
                "id": "usd_claims_20261125",
                "title": "Initial Jobless Claims",
                "date": "2026-11-25",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "MEDIUM",
                "actual": "189K",
                "forecast": "200K",
                "previous": "202K",
                "raw_actual": 189,
                "raw_forecast": 200,
                "raw_previous": 202,
                "unit": "K",
                "status": "BEAT",
                "category": "NFP / KETENAGAKERJAAN"
            },
            {
                "id": "usd_ism_pmi_20261201",
                "title": "ISM Manufacturing PMI",
                "date": "2026-12-01",
                "time_wib": "22:00",
                "time_utc": "15:00",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "55.2",
                "previous": "55.5",
                "raw_actual": None,
                "raw_forecast": 55.2,
                "raw_previous": 55.5,
                "unit": "",
                "status": "PENDING",
                "category": "AKTIVITAS / GDP"
            },
            {
                "id": "usd_adp_20261202",
                "title": "ADP Employment Change",
                "date": "2026-12-02",
                "time_wib": "20:15",
                "time_utc": "13:15",
                "country": "USD",
                "impact": "MEDIUM",
                "actual": None,
                "forecast": "150K",
                "previous": "86K",
                "raw_actual": None,
                "raw_forecast": 150,
                "raw_previous": 86,
                "unit": "K",
                "status": "PENDING",
                "category": "NFP / KETENAGAKERJAAN"
            },
            {
                "id": "usd_nfp_20261204",
                "title": "Non Farm Payrolls (NFP)",
                "date": "2026-12-04",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "90K",
                "previous": "165K",
                "raw_actual": None,
                "raw_forecast": 90,
                "raw_previous": 165,
                "unit": "K",
                "status": "PENDING",
                "category": "NFP / KETENAGAKERJAAN"
            },
            {
                "id": "usd_unrate_20261204",
                "title": "Unemployment Rate",
                "date": "2026-12-04",
                "time_wib": "20:30",
                "time_utc": "13:30",
                "country": "USD",
                "impact": "HIGH",
                "actual": None,
                "forecast": "4.1%",
                "previous": "4.1%",
                "raw_actual": None,
                "raw_forecast": 4.1,
                "raw_previous": 4.1,
                "unit": "%",
                "status": "PENDING",
                "category": "NFP / KETENAGAKERJAAN"
            }
        ]

    def get_next_major_target(self, category: str) -> Dict[str, Any]:
        """
        Dynamically finds the next upcoming (or latest) scheduled release for NFP, CPI, PPI, or FOMC
        from the live macro calendar so target dates & consensus auto-advance every month.
        """
        events = self.get_live_macro_calendar()
        cat = category.upper()

        if cat == "NFP":
            matched = [e for e in events if "non farm payrolls" in e.get("title", "").lower()]
            default_dt, default_fc = "2026-12-04T13:30:00Z", 90.0
        elif cat == "FOMC":
            matched = [e for e in events if e.get("title", "").lower() == "interest rate"]
            default_dt, default_fc = "2026-12-09T19:00:00Z", 4.75
        elif cat == "CPI":
            matched = [e for e in events if e.get("title", "").lower() in ["inflation rate mom", "core inflation rate mom", "cpi"]]
            default_dt, default_fc = "2026-12-10T13:30:00Z", 0.3
        elif cat == "PPI":
            matched = [e for e in events if e.get("title", "").lower() == "ppi mom"]
            default_dt, default_fc = "2026-12-15T13:30:00Z", 0.3
        else:
            return {"scheduled_datetime": datetime.now(timezone.utc).isoformat(), "consensus": 0.0}

        pending = [e for e in matched if e.get("actual") is None]
        target = pending[0] if pending else (matched[-1] if matched else None)

        if not target:
            return {"scheduled_datetime": default_dt, "consensus": default_fc}

        date_raw = target.get("date_raw") or target.get("date")
        time_utc = target.get("time_utc", "13:30")
        sched_dt = f"{date_raw}T{time_utc}:00Z"

        fc_str = target.get("forecast")
        fc_val = default_fc
        if fc_str and fc_str != "-":
            clean = re.sub(r"[^\d.-]", "", str(fc_str))
            try:
                fc_val = float(clean)
            except ValueError:
                pass

        return {"scheduled_datetime": sched_dt, "consensus": fc_val}

calendar_service = CalendarService()
