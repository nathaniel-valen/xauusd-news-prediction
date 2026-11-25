import httpx
from datetime import datetime, timedelta, timezone

def get_clean_macro_events():
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Origin': 'https://www.tradingview.com',
        'Referer': 'https://www.tradingview.com/',
    }
    now = datetime.now(timezone.utc)
    # Range 15 days back to 30 days forward (covers Nov + all Dec 2026 major events)
    start_date = (now - timedelta(days=15)).strftime('%Y-%m-%dT00:00:00.000Z')
    end_date = (now + timedelta(days=30)).strftime('%Y-%m-%dT23:59:59.000Z')
    
    url = 'https://economic-calendar.tradingview.com/events'
    params = {'from': start_date, 'to': end_date, 'countries': 'US'}

    resp = httpx.get(url, params=params, headers=headers, timeout=10.0)
    if resp.status_code != 200:
        return []

    events = resp.json().get('result', [])

    # Filter only relevant economic indicators that drive Forex (NFP, CPI, PPI, FOMC precursors)
    target_keywords = [
        'payroll', 'unemployment rate', 'jobless claims', 'adp', 'hourly earnings',
        'cpi', 'ppi', 'pce', 'inflation',
        'gdp', 'retail sales', 'ism', 'pmi',
        'interest rate', 'fed'
    ]

    filtered = []
    for e in events:
        title = e.get('title', '')
        title_l = title.lower()
        imp = e.get('importance')

        # Must be Medium (0) or High (1) impact and match macro keywords
        if imp in [0, 1] and any(k in title_l for k in target_keywords):
            # Exclude very niche sub-auctions or sector-specific surveys
            if any(skip in title_l for skip in ['auction', 'machinery', 'baker', 'rig']):
                continue

            unit = e.get('unit', '')
            actual = f"{e['actual']}{unit}" if e.get('actual') is not None else "-"
            forecast = f"{e['forecast']}{unit}" if e.get('forecast') is not None else "-"
            previous = f"{e['previous']}{unit}" if e.get('previous') is not None else "-"

            filtered.append({
                "date": e.get('date', '')[:10],
                "time": e.get('date', '')[11:16],
                "impact": "HIGH" if imp == 1 else "MEDIUM",
                "title": title,
                "actual": actual,
                "forecast": forecast,
                "previous": previous,
                "category": categorize(title_l)
            })

    filtered.sort(key=lambda x: (x['date'], x['time']))
    return filtered

def categorize(title_l):
    if any(k in title_l for k in ['payroll', 'jobless', 'adp', 'unemployment', 'earnings']):
        return "NFP / KETENAGAKERJAAN"
    if any(k in title_l for k in ['cpi', 'ppi', 'pce', 'inflation', 'price']):
        return "INFLASI (CPI / PPI)"
    if any(k in title_l for k in ['interest rate', 'fed']):
        return "FOMC / SUKU BUNGA"
    return "AKTIVITAS / GDP"

if __name__ == "__main__":
    events = get_clean_macro_events()
    print(f"\n=========================================================================================================")
    print(f"   DATA RESMI LIVE KALENDER EKONOMI (MEDIUM & HIGH IMPACT): {len(events)} EVENT DITEMUKAN")
    print(f"=========================================================================================================\n")
    print(f"{'TANGGAL':<11} | {'JAM (UTC)':<9} | {'IMPACT':<7} | {'ACTUAL':<10} | {'FORECAST':<10} | {'PREVIOUS':<10} | {'KATEGORI':<22} | {'EVENT'}")
    print("-" * 125)
    for ev in events:
        print(f"{ev['date']:<11} | {ev['time']:<9} | {ev['impact']:<7} | {ev['actual']:<10} | {ev['forecast']:<10} | {ev['previous']:<10} | {ev['category']:<22} | {ev['title']}")
