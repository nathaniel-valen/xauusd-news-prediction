# FOREX NEWS PRE-RELEASE INTELLIGENCE PLATFORM 📈

Platform cerdas untuk menganalisis dan memprediksi kemungkinan data rilis berita ekonomi berdampak tinggi (*High Impact*) di pasar Forex: **NFP**, **CPI**, **PPI**, dan **FOMC** sebelum rilis data resmi.

---

## 🔬 Metodologi Dual-Engine Kuantitatif

Sistem ini menggunakan pembobotan terukur yang mencerminkan cara kerja institusi finansial dan realitas ekonomi harian:

1. **85% Indikator Prekursor Resmi (*Official Leading Indicators*)**:
   - **NFP:** ADP Employment (35%), ISM Services Employment (25%), Initial Jobless Claims 4-Wk Moving Avg (15%), ISM Mfg Employment (10%).
   - **CPI:** ISM Mfg Prices Paid (25%), ISM Services Prices Paid (25%), Wage Growth/Earnings (20%), Manheim Used Vehicle Index (15%).
   - **PPI:** ISM Mfg Prices Paid (35%), WTI Crude Oil % MoM (25%), Import Price Index (25%).
   - **FOMC:** Core PCE Price Index (30%), US Unemployment Rate (25%), Retail Sales (15%), CME FedWatch Implied Rate Cut Prob (15%).

2. **15% Faktor Pendukung Riil Lapangan (*Real-World Confluence*)**:
   - Berfungsi sebagai filter *tie-breaker* dan *divergence warning* tanpa mendominasi data resmi.
   - **CPI & PPI:** Harga Bensin Eceran di SPBU AS (*AAA/EIA Weekly Average*).
   - **NFP:** Survei Tingkat Kesulitan Mencari Kerja Rumah Tangga (*Consumer 'Jobs Hard-to-Get'*).
   - **FOMC:** Ekspektasi Inflasi 1-Tahun Konsumen (*University of Michigan*).

---

## 🖥️ Arsitektur Aplikasi

```text
news-prediction/
├── backend/                  # Python FastAPI Engine
│   ├── app/
│   │   ├── api/routes.py     # Endpoints REST API
│   │   ├── engine/           # Algoritma Scoring & Precursor Matrix
│   │   ├── services/         # Live Economic Calendar & Real-World Pulse
│   │   └── main.py
│   └── requirements.txt
│
└── frontend/                 # Next.js 16 + React 19 + Tailwind CSS Dashboard
    ├── src/
    │   ├── app/              # Master Dashboard (Dark Pro UI)
    │   ├── components/       # Probability Gauge, Precursors Table, What-If Simulator
    │   └── services/api.ts   # API Connector
    └── package.json
```

---

## ⚡ Cara Menjalankan

### 1. Jalankan Backend (FastAPI - Port 8000)
```powershell
cd backend
.\venv\Scripts\activate
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*API & Swagger Docs:* `http://localhost:8000/docs`

### 2. Jalankan Frontend (Next.js - Port 3000)
Buka terminal baru:
```powershell
cd frontend
npm run dev
```
*Web Dashboard:* Buka browser di `http://localhost:3000`

---

## 🌟 Fitur Dashboard Frontend

1. **Radar Dashboard:** Overview 4 news utama + Countdown timer live detik demi detik ke event terdekat.
2. **Speedometer Gauge:** Visualisasi semi-circle probabilitas *Beat* vs *Miss* konsensus beserta estimasi rentang model (*Confidence Range*).
3. **Deep-Dive Precursor Matrix:** Rincian tabel per indikator (previous, konsensus, aktual, deviasi %, dan status bias USD).
4. **Interactive "What-If" Simulator:** Slider interaktif untuk menguji: *"Bagaimana jika data ADP besok rilis 220K?"* $\rightarrow$ Model menghitung ulang probabilitas live!
5. **Trading Action Playbook:** Catatan strategi instan untuk mata uang `EUR/USD`, `USD/JPY`, dan `XAU/USD (Gold)`.
