from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.routes import router as api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Engine Prediksi & Analisis Pre-Release Berita Forex Berdampak Besar (NFP, CPI, PPI, FOMC) berbasis Leading Indicators (85%) & Real-World Confluence (15%)."
)

# Configure CORS so our Next.js frontend (or any external client) can connect seamlessly
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins during development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_PREFIX)

@app.get("/")
def root():
    return {
        "message": "Welcome to Forex News Pre-Release Intelligence API",
        "docs": "/docs",
        "health": f"{settings.API_PREFIX}/health",
        "predictions": f"{settings.API_PREFIX}/predictions/all"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
