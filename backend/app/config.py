import os

class Settings:
    PROJECT_NAME: str = "Forex News Pre-Release Intelligence API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Weights configuration: 85% Official Precursors + 15% Real-World Modifier
    OFFICIAL_PRECURSOR_WEIGHT: float = 0.85
    REAL_WORLD_FACTOR_WEIGHT: float = 0.15
    
    # Forex calendar endpoint (Faireconomy JSON feed - standard high-speed calendar)
    FF_CALENDAR_URL: str = "https://nfs.faireconomy.media/ff_calendar_thisweek.json"
    
    # Optional FRED API Key (if user supplies one)
    FRED_API_KEY: str = os.getenv("FRED_API_KEY", "")
    
    # Cache duration in seconds (10 minutes)
    CACHE_TTL_SECONDS: int = 600

settings = Settings()
