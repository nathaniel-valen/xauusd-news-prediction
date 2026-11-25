# Forex News Pre-Release Intelligence Backend API

Engine prediksi dan analisis pra-rilis (*pre-release nowcasting*) untuk berita ekonomi berdampak tinggi (*High Impact*) di pasar Forex: **NFP**, **CPI**, **PPI**, dan **FOMC**.

## 🧠 Metodologi Prediksi (85% : 15%)

Sistem ini menggabungkan data statistik resmi dan data lapangan nyata:
1. **85% Indikator Prekursor Resmi (*Official Leading Indicators*)**:
   - **NFP:** ADP Employment (35%), ISM Services Employment (25%), Initial Jobless Claims 4-Wk Avg (15%), ISM Mfg Employment (10%).
   - **CPI:** ISM Mfg Prices Paid (25%), ISM Services Prices Paid (25%), Wage Growth/Earnings (20%), Manheim Used Vehicle Index (15%).
   - **PPI:** ISM Mfg Prices Paid (35%), WTI Crude Oil % MoM (25%), Import Price Index (25%).
   - **FOMC:** Core PCE Price Index (30%), Unemployment Rate (25%), Core Retail Sales (15%), CME FedWatch Implied Cut Prob (15%).
2. **15% Faktor Pendukung Riil Lapangan (*Real-World Confluence*)**:
   - **CPI/PPI:** Harga bensin eceran harian/mingguan di SPBU AS (*AAA/EIA Weekly Average*).
   - **NFP:** Survei persepsi kesulitan mencari kerja rumah tangga (*Jobs Hard-to-Get*).
   - **FOMC:** Ekspektasi inflasi 1-tahun konsumen (*Univ of Michigan*).

---

## 🚀 Cara Menjalankan Backend

1. **Masuk ke folder backend & aktifkan venv:**
   ```bash
   cd backend
   .\venv\Scripts\activate
   ```

2. **Jalankan FastAPI Server:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

3. **Buka Dokumentasi Interaktif (Swagger UI):**
   - Buka browser di: `http://localhost:8000/docs`

---

## 📡 Daftar Endpoint API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status kesehatan sistem, bobot, dan versi. |
| `GET` | `/api/events` | Kalender ekonomi live USD berdampak tinggi (NFP, CPI, PPI, FOMC, GDP). |
| `GET` | `/api/predictions/all` | Prediksi lengkap 4 news utama (probabilitas beat, estimasi angka, bias trading, narasi). |
| `GET` | `/api/prediction/{category}` | Detail analisis satu kategori berita (`NFP`, `CPI`, `PPI`, `FOMC`). |
| `GET` | `/api/precursors/config/{category}` | Definisi bobot dan rumus masing-masing indikator prekursor. |
| `GET` | `/api/real-world-pulse` | Snapshot kondisi harian riil (harga bensin SPBU, sentimen lapangan). |
| `POST` | `/api/predict/simulate` | **Interactive Sandbox**: Simulasi 'What-If' jika data prekursor berubah. |
