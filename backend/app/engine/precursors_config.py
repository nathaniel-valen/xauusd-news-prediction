"""
Balanced configuration matrix of 8 leading & supporting macroeconomic indicators
for each major USD release (NFP, CPI, PPI, FOMC) and XAU/USD directional bias.
"""
from typing import Dict, Any

EVENT_PRECURSORS_CONFIG: Dict[str, Dict[str, Any]] = {
    "NFP": {
        "title": "Non-Farm Payrolls (NFP)",
        "target_period": "Data Ketenagakerjaan AS",
        "unit": "K",
        "historical_std_dev": 45.0,
        "official_weight_total": 1.0,
        "real_world_weight_total": 0.0,
        "official_precursors": [
            {
                "id": "adp_employment",
                "calendar_match": "ADP Employment Change",
                "exact_match": True,
                "name": "ADP Employment Change",
                "category": "Private Payrolls",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.22,
                "unit": "K",
                "is_inverse": False,
                "note": "Mengukur penambahan tenaga kerja sektor swasta AS sebelum rilis NFP resmi BLS.",
                "bullish_xau_logic": (
                    "Perekrutan sektor swasta lebih lemah dari ekspektasi menandakan perlambatan penyerapan kerja "
                    "sebelum NFP resmi. Kondisi ini meningkatkan ekspektasi pelonggaran kebijakan The Fed dan melemahkan USD, "
                    "sehingga memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Penambahan payroll swasta melampaui perkiraan menandakan permintaan tenaga kerja AS masih solid. "
                    "Data kuat mendorong imbal hasil obligasi AS dan USD menguat, sehingga menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Jika ADP dirilis di bawah konsensus, ekspektasi NFP melemah akan melemahkan USD dan memicu bias Bullish pada XAU/USD; "
                    "sebaliknya angka kuat berpotensi menekan emas."
                ),
                "default_previous": 67.0,
                "default_consensus": 80.0,
                "default_actual": None,
            },
            {
                "id": "initial_jobless_claims",
                "calendar_match": "Initial Jobless Claims",
                "exact_match": True,
                "name": "Initial Jobless Claims",
                "category": "Klaim Pengangguran Mingguan",
                "impact_level": "MEDIUM",
                "data_period": "Mingguan",
                "weight": 0.18,
                "unit": "K",
                "is_inverse": True,
                "note": "Jumlah pengajuan tunjangan pengangguran awal mingguan di AS (indikator inverse).",
                "bullish_xau_logic": (
                    "Klaim pengangguran yang lebih tinggi dari perkiraan menunjukkan meningkatnya gelombang PHK. "
                    "Pendinginan pasar tenaga kerja melemahkan daya tarik USD dan mendorong permintaan aset safe-haven/emas (Bullish XAU/USD)."
                ),
                "bearish_xau_logic": (
                    "Klaim pengangguran turun di bawah konsensus menandakan pasar tenaga kerja AS sangat ketat dan minim PHK. "
                    "Hal ini memberi ruang The Fed mempertahankan suku bunga tinggi, menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Klaim lebih tinggi dari estimasi menandakan pelemahan kerja (Bullish XAU/USD); klaim lebih rendah menandakan pasar kerja ketat (Bearish XAU/USD)."
                ),
                "default_previous": 191.0,
                "default_consensus": 195.0,
                "default_actual": None,
            },
            {
                "id": "jolts_job_openings",
                "calendar_match": "JOLTs Job Openings",
                "exact_match": True,
                "name": "JOLTs Job Openings",
                "category": "Permintaan Tenaga Kerja",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.15,
                "unit": "M",
                "is_inverse": False,
                "note": "Survei jumlah lowongan kerja terbuka di seluruh sektor bisnis AS.",
                "bullish_xau_logic": (
                    "Penurunan lowongan kerja di bawah ekspektasi menunjukkan perusahaan mulai menahan ekspansi perekrutan, "
                    "meredam tekanan kenaikan upah dan mendorong bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Lowongan kerja terbuka melonjak melampaui konsensus menandakan tingginya kebutuhan tenaga kerja AS. "
                    "Ketatnya pasar kerja memicu kekhawatiran inflasi upah, menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Angka lowongan kerja yang melandai memberi sinyal pendinginan permintaan tenaga kerja (Bullish XAU/USD), sedangkan lonjakan lowongan mendukung USD (Bearish XAU/USD)."
                ),
                "default_previous": 7.525,
                "default_consensus": 7.45,
                "default_actual": None,
            },
            {
                "id": "ism_services_employment",
                "calendar_match": "ISM Services Employment",
                "exact_match": True,
                "name": "ISM Services Employment",
                "category": "Tenaga Kerja Sektor Jasa",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.13,
                "unit": "pts",
                "is_inverse": False,
                "note": "Sub-indeks ketenagakerjaan sektor jasa yang menyumbang lebih dari 75% lapangan kerja AS.",
                "bullish_xau_logic": (
                    "Indeks berada di area kontraksi (<50) atau melemah dibanding periode sebelumnya menandakan sektor jasa mengurangi perekrutan. "
                    "Karena jasa adalah penyerap kerja terbesar di AS, sinyal ini membuka peluang NFP melemah dan memberi bias Bullish XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Ekspansi perekrutan di sektor jasa menopang penciptaan lapangan kerja agregat AS, "
                    "mengurangi peluang pelemahan NFP dan memberi tekanan Bearish pada XAU/USD."
                ),
                "pending_logic": (
                    "Penurunan di bawah 50 menandakan kontraksi tenaga kerja sektor jasa dominan AS (Bullish XAU/USD)."
                ),
                "default_previous": 51.4,
                "default_consensus": 51.4,
                "default_actual": None,
            },
            {
                "id": "ism_mfg_employment",
                "calendar_match": "ISM Manufacturing Employment",
                "exact_match": True,
                "name": "ISM Manufacturing Employment",
                "category": "Tenaga Kerja Manufaktur",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "pts",
                "is_inverse": False,
                "note": "Mengukur laju perekrutan tenaga kerja di sektor industri dan pabrik AS.",
                "bullish_xau_logic": (
                    "Pelemahan indeks tenaga kerja manufaktur mencerminkan sektor industri menahan penambahan pekerja, "
                    "memperlemah proyeksi NFP dan mendukung kenaikan XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan indeks tenaga kerja pabrik di atas konsensus menunjukkan ekspansi riil di sektor manufaktur, "
                    "mendukung penguatan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Sub-indeks di atas ekspektasi mencerminkan ekspansi pekerja pabrik (Bearish XAU/USD); pelemahan di bawah 50 memberi bias Bullish XAU/USD."
                ),
                "default_previous": 52.4,
                "default_consensus": 52.5,
                "default_actual": None,
            },
            {
                "id": "challenger_job_cuts",
                "calendar_match": "Challenger Job Cuts",
                "exact_match": True,
                "name": "Challenger Job Cuts",
                "category": "Rencana PHK Korporasi",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "K",
                "is_inverse": True,
                "note": "Jumlah pengumuman pemutusan hubungan kerja oleh perusahaan besar AS (indikator inverse).",
                "bullish_xau_logic": (
                    "Lonjakan rencana PHK korporasi di atas periode sebelumnya menjadi peringatan dini pelemahan payroll NFP, "
                    "melemahkan prospek USD dan memberi dorongan Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Penurunan pengumuman PHK menunjukkan perusahaan masih mempertahankan tenaga kerja, "
                    "mendukung ketahanan pasar kerja dan memberi tekanan Bearish pada XAU/USD."
                ),
                "pending_logic": (
                    "Kenaikan tajam pengumuman PHK mengindikasikan tekanan pada NFP dan mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 43.994,
                "default_consensus": 43.994,
                "default_actual": None,
            },
            {
                "id": "continuing_jobless_claims",
                "calendar_match": "Continuing Jobless Claims",
                "exact_match": True,
                "name": "Continuing Jobless Claims",
                "category": "Pengangguran Berkelanjutan",
                "impact_level": "LOW",
                "data_period": "Mingguan",
                "weight": 0.07,
                "unit": "K",
                "is_inverse": True,
                "note": "Jumlah pekerja yang terus menerima tunjangan pengangguran (indikator inverse).",
                "bullish_xau_logic": (
                    "Kenaikan klaim berkelanjutan di atas estimasi menandakan pencari kerja semakin lama menganggur dan sulit terserap kembali, "
                    "memperkuat ekspektasi dovish Fed dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Penurunan klaim berkelanjutan menunjukkan pekerja yang terdampak PHK cepat mendapat pekerjaan baru, "
                    "mengonfirmasi ketahanan pasar kerja dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Jika klaim berkelanjutan meningkat, durasi menganggur memanjang sehingga mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 1686.0,
                "default_consensus": 1720.0,
                "default_actual": None,
            },
            {
                "id": "avg_hourly_earnings_nfp",
                "calendar_match": "Average Hourly Earnings MoM",
                "exact_match": True,
                "name": "Average Hourly Earnings MoM",
                "category": "Pertumbuhan Upah",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.05,
                "unit": "%",
                "is_inverse": False,
                "note": "Pertumbuhan upah rata-rata per jam yang mencerminkan ketatnya persaingan tenaga kerja.",
                "bullish_xau_logic": (
                    "Pertumbuhan upah di bawah ekspektasi menandakan permintaan tenaga kerja tidak lagi memanas dan meredam tekanan inflasi upah, "
                    "sehingga memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan upah melampaui estimasi menunjukkan pasar kerja tetap ketat dan berisiko memicu inflasi jasa, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Kenaikan upah yang melambat mengurangi tekanan hawkish Fed dan mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 0.4,
                "default_consensus": 0.3,
                "default_actual": None,
            },
        ],
        "real_world_factor": {
            "id": "consumer_job_sentiment",
            "name": "Consumer Labor Differential",
            "data_period": "Survei Bulanan",
            "release_date": "Update Bulanan",
            "weight": 0.0,
            "unit": "%",
            "is_inverse": True,
            "default_previous": 18.5,
            "default_current": 17.2,
            "headline": "Persepsi Lapangan Kerja",
            "explanation": "Data pelengkap survei rumah tangga.",
        },
    },

    "CPI": {
        "title": "Consumer Price Index (CPI)",
        "target_period": "Data Inflasi Konsumen AS",
        "unit": "%",
        "historical_std_dev": 0.15,
        "official_weight_total": 1.0,
        "real_world_weight_total": 0.0,
        "official_precursors": [
            {
                "id": "core_pce_cpi",
                "calendar_match": "Core PCE Price Index MoM",
                "exact_match": True,
                "name": "Core PCE Price Index MoM",
                "category": "Inflasi Inti Acuan Fed",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.18,
                "unit": "%",
                "is_inverse": False,
                "note": "Indikator inflasi konsumsi inti pilihan utama Federal Reserve.",
                "bullish_xau_logic": (
                    "Core PCE yang melandai di bawah perkiraan menunjukkan tekanan harga konsumsi domestik mereda, "
                    "memperkuat keyakinan pasar bahwa inflasi CPI tidak akan melonjak dan memberi ruang pemangkasan suku bunga (Bullish XAU/USD)."
                ),
                "bearish_xau_logic": (
                    "Core PCE yang bertahan panas atau melampaui estimasi menjaga ekspektasi suku bunga tinggi lebih lama, "
                    "mendorong penguatan Dolar AS dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Core PCE lebih rendah dari konsensus mengindikasikan disinflasi konsumsi (Bullish XAU/USD); angka panas menekan emas."
                ),
                "default_previous": 0.3,
                "default_consensus": 0.3,
                "default_actual": None,
            },
            {
                "id": "ppi_mom_cpi",
                "calendar_match": "PPI MoM",
                "exact_match": True,
                "name": "PPI MoM (Inflasi Produsen)",
                "category": "Tekanan Harga Hulu",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.18,
                "unit": "%",
                "is_inverse": False,
                "note": "Inflasi di tingkat produsen yang menjadi indikator awal (pass-through) menuju harga konsumen CPI.",
                "bullish_xau_logic": (
                    "PPI yang lebih dingin dari estimasi menandakan biaya produksi di tingkat grosir melandai sehingga tekanan kenaikan harga barang ke konsumen ikut berkurang. "
                    "Skenario disinflasi ini melemahkan USD dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Lonjakan PPI di atas perkiraan menandakan produsen menghadapi kenaikan biaya yang berpotensi dibebankan ke konsumen pada rilis CPI, "
                    "memicu bias hawkish USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "PPI lebih rendah dari konsensus menekan ekspektasi CPI sehingga berdampak Bullish untuk XAU/USD."
                ),
                "default_previous": 1.4,
                "default_consensus": 0.4,
                "default_actual": None,
            },
            {
                "id": "ism_services_prices_cpi",
                "calendar_match": "ISM Services Prices",
                "exact_match": True,
                "name": "ISM Services Prices",
                "category": "Biaya Input Sektor Jasa",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.16,
                "unit": "pts",
                "is_inverse": False,
                "note": "Indeks harga yang dibayar penyedia jasa; memandu arah Core Services CPI (Supercore).",
                "bullish_xau_logic": (
                    "Penurunan indeks harga jasa dari periode sebelumnya menandakan berkurangnya tekanan biaya di sektor jasa dominan AS. "
                    "Karena inflasi jasa adalah komponen CPI yang paling sulit turun, pelandaian ini memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan indeks harga sektor jasa di atas periode acuan memperingatkan bahwa inflasi jasa inti masih lengket, "
                    "menjaga sikap hawkish The Fed dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pelandaian ISM Services Prices mengonfirmasi meredanya inflasi jasa (Bullish XAU/USD)."
                ),
                "default_previous": 73.0,
                "default_consensus": 73.0,
                "default_actual": None,
            },
            {
                "id": "ism_mfg_prices_cpi",
                "calendar_match": "ISM Manufacturing Prices",
                "exact_match": True,
                "name": "ISM Manufacturing Prices",
                "category": "Biaya Bahan Baku",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.12,
                "unit": "pts",
                "is_inverse": False,
                "note": "Mengukur perubahan harga bahan baku manufaktur yang mendahului inflasi barang CPI.",
                "bullish_xau_logic": (
                    "Harga bahan baku pabrik yang lebih rendah dari ekspektasi menandakan meredanya tekanan inflasi barang di hulu, "
                    "menurunkan risiko kejutan CPI panas dan mendukung penguatan XAU/USD (Bullish)."
                ),
                "bearish_xau_logic": (
                    "Kenaikan tajam harga input pabrik di atas estimasi menandakan tekanan biaya barang masih tinggi dan berisiko mengangkat CPI, "
                    "sehingga memberi bias Bearish pada XAU/USD."
                ),
                "pending_logic": (
                    "Angka lebih rendah dari konsensus menunjukkan meredanya inflasi barang pabrik (Bullish XAU/USD)."
                ),
                "default_previous": 75.2,
                "default_consensus": 72.0,
                "default_actual": None,
            },
            {
                "id": "import_prices_cpi",
                "calendar_match": "Import Prices MoM",
                "exact_match": True,
                "name": "Import Prices MoM",
                "category": "Inflasi Barang Impor",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.12,
                "unit": "%",
                "is_inverse": False,
                "note": "Mengukur perubahan harga barang impor yang langsung masuk ke keranjang belanja konsumen AS.",
                "bullish_xau_logic": (
                    "Penurunan harga impor mengurangi tekanan kenaikan harga barang ritel di pasar domestik AS, "
                    "membantu menahan inflasi CPI dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan harga barang impor melampaui perkiraan memicu tekanan biaya barang dari luar negeri ke harga ritel CPI, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Harga impor yang melandai menekan inflasi barang konsumen sehingga mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 1.1,
                "default_consensus": 0.7,
                "default_actual": None,
            },
            {
                "id": "umich_infl_exp_cpi",
                "calendar_match": "Michigan Inflation Expectations Prel",
                "exact_match": True,
                "name": "Michigan Inflation Expectations (1Y)",
                "category": "Ekspektasi Inflasi Konsumen",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "%",
                "is_inverse": False,
                "note": "Survei University of Michigan atas ekspektasi inflasi 1 tahun konsumen AS.",
                "bullish_xau_logic": (
                    "Penurunan ekspektasi inflasi konsumen menurunkan kekhawatiran The Fed terhadap spiral harga-upah (unanchored expectations), "
                    "membuka jalan kebijakan moneter lebih longgar dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Lonjakan ekspektasi inflasi rumah tangga memaksa The Fed mempertahankan suku bunga restriktif lebih lama, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Penurunan ekspektasi inflasi konsumen memberi sinyal disinflasi psikologis yang mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 4.3,
                "default_consensus": 4.3,
                "default_actual": None,
            },
            {
                "id": "avg_hourly_earnings_cpi",
                "calendar_match": "Average Hourly Earnings MoM",
                "exact_match": True,
                "name": "Average Hourly Earnings MoM",
                "category": "Inflasi Upah",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.08,
                "unit": "%",
                "is_inverse": False,
                "note": "Pertumbuhan upah rata-rata per jam yang mendorong daya beli dan biaya jasa.",
                "bullish_xau_logic": (
                    "Pertumbuhan upah yang lebih lambat dari konsensus meredam risiko wage-push inflation pada sektor jasa konsumen, "
                    "mendukung pelemahan USD dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan upah di atas perkiraan menopang konsumsi rumah tangga dan memperpanjang tekanan inflasi inti, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Upah yang melambat mengurangi tekanan inflasi berbasis permintaan (Bullish XAU/USD)."
                ),
                "default_previous": 0.4,
                "default_consensus": 0.3,
                "default_actual": None,
            },
            {
                "id": "unit_labour_costs_cpi",
                "calendar_match": "Unit Labour Costs QoQ Revised",
                "exact_match": True,
                "name": "Unit Labour Costs QoQ Revised",
                "category": "Biaya Tenaga Kerja Unit",
                "impact_level": "MEDIUM",
                "data_period": "Kuartalan",
                "weight": 0.06,
                "unit": "%",
                "is_inverse": False,
                "note": "Mengukur biaya upah pekerja per unit output; indikator awal tekanan inflasi jasa dan barang.",
                "bullish_xau_logic": (
                    "Penurunan biaya tenaga kerja per unit output menandakan tekanan upah terhadap harga jual mulai mereda, "
                    "membantu menahan laju inflasi CPI dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Biaya tenaga kerja per unit yang lebih tinggi dari perkiraan mendorong perusahaan menaikkan harga konsumen, "
                    "menjaga tekanan inflasi CPI dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Jika rilis Unit Labour Costs di bawah konsensus, tekanan inflasi berbasis upah mereda (Bullish XAU/USD); angka lebih tinggi berisiko memicu CPI panas (Bearish XAU/USD)."
                ),
                "default_previous": 1.9,
                "default_consensus": -1.5,
                "default_actual": None,
            },
        ],
        "real_world_factor": {
            "id": "gas_pump_price",
            "name": "Harga Bensin Eceran AS",
            "data_period": "Mingguan",
            "release_date": "Update Mingguan",
            "weight": 0.0,
            "unit": "$/gal",
            "is_inverse": False,
            "default_previous": 3.12,
            "default_current": 3.06,
            "headline": "Harga Energi Ritel",
            "explanation": "Data pelengkap harga energi.",
        },
    },

    "PPI": {
        "title": "Producer Price Index (PPI)",
        "target_period": "Data Inflasi Produsen AS",
        "unit": "%",
        "historical_std_dev": 0.18,
        "official_weight_total": 1.0,
        "real_world_weight_total": 0.0,
        "official_precursors": [
            {
                "id": "ism_mfg_prices_ppi",
                "calendar_match": "ISM Manufacturing Prices",
                "exact_match": True,
                "name": "ISM Manufacturing Prices",
                "category": "Harga Bahan Baku Pabrik",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.20,
                "unit": "pts",
                "is_inverse": False,
                "note": "Indeks harga yang dibayar produsen manufaktur AS; korelasi terkuat dengan komponen barang PPI.",
                "bullish_xau_logic": (
                    "Indeks harga bahan baku pabrik turun di bawah konsensus menunjukkan biaya input produsen barang mulai mereda. "
                    "Hal ini menurunkan probabilitas lonjakan PPI, melemahkan USD dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Lonjakan harga bahan baku industri di atas estimasi berisiko mendorong harga jual di tingkat pabrik (PPI) lebih tinggi, "
                    "menjaga tekanan inflasi dan memberi bias Bearish pada XAU/USD."
                ),
                "pending_logic": (
                    "Jika harga input manufaktur lebih rendah dari estimasi, tekanan biaya produsen melandai (Bullish XAU/USD)."
                ),
                "default_previous": 75.2,
                "default_consensus": 72.0,
                "default_actual": None,
            },
            {
                "id": "ism_services_prices_ppi",
                "calendar_match": "ISM Services Prices",
                "exact_match": True,
                "name": "ISM Services Prices",
                "category": "Biaya Input Jasa Produsen",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.18,
                "unit": "pts",
                "is_inverse": False,
                "note": "Komponen jasa (Final Demand Services) menyumbang sekitar 65% bobot total PPI AS.",
                "bullish_xau_logic": (
                    "Penurunan indeks harga sektor jasa mengindikasikan biaya logistik, perdagangan, dan jasa bisnis produsen mulai melandai, "
                    "sehingga menekan proyeksi PPI dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Tingginya biaya input sektor jasa mendorong margin harga di tingkat grosir tetap tinggi, "
                    "menguatkan ekspektasi PPI panas dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Penurunan biaya input jasa berpotensi menahan komponen terbesar PPI dan berdampak Bullish bagi XAU/USD."
                ),
                "default_previous": 73.0,
                "default_consensus": 73.0,
                "default_actual": None,
            },
            {
                "id": "core_cpi_ppi",
                "calendar_match": "Core Inflation Rate MoM",
                "exact_match": True,
                "name": "Core Inflation Rate MoM (CPI Inti)",
                "category": "Momentum Inflasi Inti",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.15,
                "unit": "%",
                "is_inverse": False,
                "note": "Mengukur kekuatan pricing power dunia usaha dan permintaan inti dalam perekonomian.",
                "bullish_xau_logic": (
                    "Jika inflasi inti konsumen melandai di bawah ekspektasi, kemampuan produsen dan ritel mempertahankan kenaikan harga melemah, "
                    "membuka peluang PPI dingin dan mendukung XAU/USD (Bullish)."
                ),
                "bearish_xau_logic": (
                    "Inflasi inti di atas konsensus membuktikan permintaan dan pricing power masih kuat di rantai pasok, "
                    "menjaga bias hawkish USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Inflasi inti yang lebih rendah dari ekspektasi mengurangi tekanan lanjutan pada PPI dan menguntungkan XAU/USD (Bullish)."
                ),
                "default_previous": 0.3,
                "default_consensus": 0.2,
                "default_actual": None,
            },
            {
                "id": "philly_fed_prices_ppi",
                "calendar_match": "Philly Fed Prices Paid",
                "exact_match": True,
                "name": "Philly Fed Prices Paid",
                "category": "Survei Harga Produsen Regional",
                "impact_level": "LOW",
                "data_period": "Bulanan",
                "weight": 0.12,
                "unit": "pts",
                "is_inverse": False,
                "note": "Survei Federal Reserve Philadelphia mengenai harga input yang dibayar perusahaan manufaktur.",
                "bullish_xau_logic": (
                    "Penurunan indeks harga input regional menandakan tekanan biaya di tingkat pabrik mulai mereda, "
                    "menekan proyeksi PPI dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Lonjakan tajam indeks Prices Paid dibanding bulan sebelumnya menunjukkan kenaikan biaya bahan baku produsen, "
                    "memperbesar risiko rilis PPI panas dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Kenaikan indeks Prices Paid mengisyaratkan tekanan inflasi produsen meningkat (Bearish XAU/USD)."
                ),
                "default_previous": 43.2,
                "default_consensus": 43.2,
                "default_actual": None,
            },
            {
                "id": "import_prices_ppi",
                "calendar_match": "Import Prices MoM",
                "exact_match": True,
                "name": "Import Prices MoM",
                "category": "Biaya Barang Impor",
                "impact_level": "MEDIUM",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "%",
                "is_inverse": False,
                "note": "Perubahan harga barang dan komponen impor yang menjadi input produksi domestik AS.",
                "bullish_xau_logic": (
                    "Harga impor yang turun atau di bawah konsensus mengurangi biaya bahan baku impor bagi produsen AS, "
                    "menekan laju PPI dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan harga barang impor di atas perkiraan langsung menaikkan beban biaya produksi industri domestik, "
                    "mendorong proyeksi PPI naik dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Penurunan harga impor membantu menekan biaya input produsen (Bullish XAU/USD)."
                ),
                "default_previous": 1.1,
                "default_consensus": 0.7,
                "default_actual": None,
            },
            {
                "id": "ism_mfg_pmi_ppi",
                "calendar_match": "ISM Manufacturing PMI",
                "exact_match": True,
                "name": "ISM Manufacturing PMI",
                "category": "Aktivitas Industri Manufaktur",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "pts",
                "is_inverse": False,
                "note": "Mengukur kesehatan permintaan, produksi, dan utilisasi kapasitas sektor manufaktur AS.",
                "bullish_xau_logic": (
                    "Aktivitas manufaktur yang melambat mengurangi tekanan utilisasi kapasitas pabrik dan daya tawar harga produsen, "
                    "cenderung menahan laju PPI dan mendukung XAU/USD (Bullish)."
                ),
                "bearish_xau_logic": (
                    "Ekspansi PMI manufaktur di atas ekspektasi mencerminkan permintaan industri yang kuat sehingga produsen lebih mudah menaikkan harga jual, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "PMI manufaktur kuat menandakan permintaan industri solid dan risiko inflasi produsen lebih tinggi (Bearish XAU/USD)."
                ),
                "default_previous": 55.5,
                "default_consensus": 55.0,
                "default_actual": None,
            },
            {
                "id": "durable_goods_ppi",
                "calendar_match": "Durable Goods Orders MoM",
                "exact_match": True,
                "name": "Durable Goods Orders MoM",
                "category": "Permintaan Barang Tahan Lama",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.08,
                "unit": "%",
                "is_inverse": False,
                "note": "Pesanan barang modal dan manufaktur tahan lama sebagai barometer permintaan industri.",
                "bullish_xau_logic": (
                    "Pesanan barang tahan lama yang meleset di bawah konsensus menandakan melemahnya permintaan sektor industri, "
                    "mengurangi tekanan kenaikan harga produsen dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Pesanan barang tahan lama melampaui estimasi mendorong utilisasi produksi pabrik dan tekanan harga grosir, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pesanan barang tahan lama di bawah ekspektasi meredam tekanan kapasitas industri (Bullish XAU/USD)."
                ),
                "default_previous": 1.8,
                "default_consensus": 0.6,
                "default_actual": None,
            },
            {
                "id": "unit_labour_costs_ppi",
                "calendar_match": "Unit Labour Costs QoQ Revised",
                "exact_match": True,
                "name": "Unit Labour Costs QoQ Revised",
                "category": "Biaya Tenaga Kerja Produksi",
                "impact_level": "MEDIUM",
                "data_period": "Kuartalan",
                "weight": 0.07,
                "unit": "%",
                "is_inverse": False,
                "note": "Mengukur beban biaya tenaga kerja per unit barang/jasa yang diproduksi perusahaan AS.",
                "bullish_xau_logic": (
                    "Penurunan biaya tenaga kerja per unit mengurangi tekanan biaya produksi di tingkat perusahaan sehingga menahan laju PPI, "
                    "memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Kenaikan biaya tenaga kerja per unit di atas konsensus memperbesar beban margin produsen dan mendorong kenaikan harga grosir (PPI), "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Biaya tenaga kerja produksi yang lebih rendah dari ekspektasi meredam tekanan PPI dan mendukung XAU/USD (Bullish)."
                ),
                "default_previous": 1.9,
                "default_consensus": -1.5,
                "default_actual": None,
            },
        ],
        "real_world_factor": {
            "id": "diesel_freight_pulse",
            "name": "Biaya Logistik Diesel",
            "data_period": "Mingguan",
            "release_date": "Update Mingguan",
            "weight": 0.0,
            "unit": "$/gal",
            "is_inverse": False,
            "default_previous": 3.55,
            "default_current": 3.61,
            "headline": "Biaya Transportasi Produsen",
            "explanation": "Data pelengkap logistik.",
        },
    },

    "FOMC": {
        "title": "Federal Reserve Interest Rate Decision (FOMC)",
        "target_period": "Keputusan Suku Bunga The Fed",
        "unit": "%",
        "historical_std_dev": 0.25,
        "official_weight_total": 1.0,
        "real_world_weight_total": 0.0,
        "official_precursors": [
            {
                "id": "core_pce_fomc",
                "calendar_match": "Core PCE Price Index MoM",
                "exact_match": True,
                "name": "Core PCE Price Index MoM",
                "category": "Mandat Stabilitas Harga Fed",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.20,
                "unit": "%",
                "is_inverse": False,
                "note": "Acuan inflasi utama yang dipantau langsung oleh komite FOMC sebelum memutuskan suku bunga.",
                "bullish_xau_logic": (
                    "Core PCE yang lebih rendah dari perkiraan memberi keyakinan kepada FOMC bahwa inflasi terkendali menuju target 2%, "
                    "meningkatkan peluang sikap dovish/pemangkasan suku bunga yang melemahkan USD dan mendorong XAU/USD naik (Bullish)."
                ),
                "bearish_xau_logic": (
                    "Core PCE yang tinggi atau melampaui estimasi menahan ruang pelonggaran FOMC (nada hawkish), "
                    "menjaga imbal hasil obligasi AS tinggi dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Jika Core PCE melemah di bawah konsensus, peluang pivot dovish Fed meningkat (Bullish XAU/USD)."
                ),
                "default_previous": 0.3,
                "default_consensus": 0.3,
                "default_actual": None,
            },
            {
                "id": "core_cpi_fomc",
                "calendar_match": "Core Inflation Rate MoM",
                "exact_match": True,
                "name": "Core Inflation Rate MoM (CPI Inti)",
                "category": "Tekanan Inflasi Konsumen",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.15,
                "unit": "%",
                "is_inverse": False,
                "note": "Inflasi inti konsumen yang memengaruhi proyeksi suku bunga (Dot Plot) FOMC.",
                "bullish_xau_logic": (
                    "CPI inti di bawah konsensus memberi ruang bagi The Fed untuk melonggarkan suku bunga tanpa risiko inflasi kembali naik, "
                    "melemahkan USD dan mendorong XAU/USD naik (Bullish)."
                ),
                "bearish_xau_logic": (
                    "CPI inti lebih tinggi dari estimasi memaksa FOMC menjaga nada hawkish atau menunda pemangkasan suku bunga, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "CPI inti di bawah perkiraan memperbesar peluang nada dovish FOMC (Bullish XAU/USD)."
                ),
                "default_previous": 0.3,
                "default_consensus": 0.2,
                "default_actual": None,
            },
            {
                "id": "nfp_fomc",
                "calendar_match": "Non Farm Payrolls",
                "exact_match": True,
                "name": "Non Farm Payrolls (NFP)",
                "category": "Mandat Tenaga Kerja Fed",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.18,
                "unit": "K",
                "is_inverse": False,
                "note": "Laporan penciptaan lapangan kerja AS; pilar utama mandat 'maximum employment' The Fed.",
                "bullish_xau_logic": (
                    "Angka NFP yang meleset jauh di bawah konsensus menandakan perlambatan tajam pasar tenaga kerja AS. "
                    "FOMC terdorong memprioritaskan stabilitas kerja melalui kebijakan suku bunga lebih akomodatif (dovish), "
                    "sehingga menekan Dolar AS dan memberi bias Bullish kuat pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Penciptaan lapangan kerja yang kuat melampaui perkiraan memberi kepercayaan diri bagi FOMC untuk mempertahankan suku bunga lebih lama, "
                    "menguatkan USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "NFP di bawah perkiraan memperbesar peluang kebijakan dovish The Fed (Bullish XAU/USD); NFP kuat mendukung sikap hawkish (Bearish XAU/USD)."
                ),
                "default_previous": 144.0,
                "default_consensus": 90.0,
                "default_actual": None,
            },
            {
                "id": "unemployment_fomc",
                "calendar_match": "Unemployment Rate",
                "exact_match": True,
                "name": "Unemployment Rate",
                "category": "Tingkat Pengangguran AS",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.12,
                "unit": "%",
                "is_inverse": True,
                "note": "Persentase angkatan kerja menganggur di AS (indikator inverse untuk kekuatan USD).",
                "bullish_xau_logic": (
                    "Kenaikan tingkat pengangguran di atas proyeksi menjadi sinyal peringatan dini bagi mandat ketenagakerjaan Fed, "
                    "mendorong ekspektasi pemangkasan suku bunga lebih cepat dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Tingkat pengangguran turun di bawah konsensus menunjukkan pasar tenaga kerja tetap tangguh. "
                    "Kondisi ini mengurangi urgensi pemangkasan suku bunga agresif oleh FOMC, menopang USD dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pengangguran lebih tinggi dari perkiraan mendukung sikap dovish Fed (Bullish XAU/USD); pengangguran rendah mendukung USD (Bearish XAU/USD)."
                ),
                "default_previous": 4.1,
                "default_consensus": 4.1,
                "default_actual": None,
            },
            {
                "id": "ism_services_fomc",
                "calendar_match": "ISM Services PMI",
                "exact_match": True,
                "name": "ISM Services PMI",
                "category": "Aktivitas Sektor Jasa",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.10,
                "unit": "pts",
                "is_inverse": False,
                "note": "Indikator komposit sektor jasa AS yang menjadi motor utama PDB Amerika Serikat.",
                "bullish_xau_logic": (
                    "Pelemahan ISM Services PMI menandakan perlambatan aktivitas ekonomi domestik sehingga memperbesar urgensi stimulus moneter Fed, "
                    "memberi dorongan Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Ekspansi ISM Services di atas konsensus membuktikan ekonomi AS masih berdaya tahan tinggi terhadap suku bunga restriktif, "
                    "mendukung sikap hati-hati/hawkish FOMC dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pelemahan sektor jasa memperbesar peluang nada dovish FOMC (Bullish XAU/USD)."
                ),
                "default_previous": 54.5,
                "default_consensus": 54.5,
                "default_actual": None,
            },
            {
                "id": "gdp_growth_fomc",
                "calendar_match": "GDP Growth Rate QoQ 2nd Est",
                "exact_match": True,
                "name": "GDP Growth Rate QoQ 2nd Est",
                "category": "Pertumbuhan Ekonomi AS",
                "impact_level": "HIGH",
                "data_period": "Kuartalan",
                "weight": 0.10,
                "unit": "%",
                "is_inverse": False,
                "note": "Laju pertumbuhan ekonomi kuartalan AS secara agregat.",
                "bullish_xau_logic": (
                    "Pertumbuhan PDB yang melambat di bawah ekspektasi meningkatkan kekhawatiran perlambatan ekonomi, "
                    "mendorong permintaan safe-haven emas dan kebijakan dovish The Fed (Bullish XAU/USD)."
                ),
                "bearish_xau_logic": (
                    "Pertumbuhan PDB yang solid melampaui konsensus menunjukkan ekonomi AS masih ekspansif, "
                    "membuat FOMC tidak terburu-buru memangkas suku bunga secara agresif sehingga menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pertumbuhan PDB di bawah estimasi menopang ekspektasi pelonggaran moneter dan XAU/USD (Bullish)."
                ),
                "default_previous": 1.5,
                "default_consensus": 3.5,
                "default_actual": None,
            },
            {
                "id": "retail_sales_fomc",
                "calendar_match": "Retail Sales MoM",
                "exact_match": True,
                "name": "Retail Sales MoM",
                "category": "Konsumsi Rumah Tangga",
                "impact_level": "HIGH",
                "data_period": "Bulanan",
                "weight": 0.08,
                "unit": "%",
                "is_inverse": False,
                "note": "Belanja konsumen menyumbang ~70% PDB AS dan memengaruhi keputusan suku bunga FOMC.",
                "bullish_xau_logic": (
                    "Belanja ritel yang melemah di bawah estimasi mengonfirmasi daya beli konsumen melandai akibat suku bunga tinggi, "
                    "memperkuat alasan FOMC bersikap dovish dan mendorong XAU/USD (Bullish)."
                ),
                "bearish_xau_logic": (
                    "Penjualan ritel yang kuat menjaga momentum pertumbuhan PDB dan inflasi permintaan, "
                    "membuat FOMC lebih berhati-hati memangkas suku bunga sehingga menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Pelemahan konsumsi ritel memperbesar peluang nada dovish FOMC (Bullish XAU/USD)."
                ),
                "default_previous": 0.8,
                "default_consensus": 0.2,
                "default_actual": None,
            },
            {
                "id": "jobless_claims_fomc",
                "calendar_match": "Initial Jobless Claims",
                "exact_match": True,
                "name": "Initial Jobless Claims",
                "category": "Kesehatan Pasar Kerja Terkini",
                "impact_level": "MEDIUM",
                "data_period": "Mingguan",
                "weight": 0.07,
                "unit": "K",
                "is_inverse": True,
                "note": "Data klaim PHK mingguan paling aktual menjelang rapat FOMC (indikator inverse).",
                "bullish_xau_logic": (
                    "Kenaikan klaim pengangguran memberi sinyal retakan awal pada pasar tenaga kerja menjelang rapat FOMC, "
                    "meningkatkan peluang bahasa kebijakan dovish dan memberi bias Bullish pada XAU/USD."
                ),
                "bearish_xau_logic": (
                    "Klaim pengangguran mingguan tetap rendah di bawah konsensus menunjukkan gelombang PHK masih terkendali, "
                    "mendukung argumen anggota FOMC yang bersikap sabar/hawkish dan menekan XAU/USD (Bearish)."
                ),
                "pending_logic": (
                    "Klaim pengangguran tinggi mendukung nada dovish FOMC (Bullish XAU/USD); klaim rendah mendukung USD (Bearish XAU/USD)."
                ),
                "default_previous": 191.0,
                "default_consensus": 195.0,
                "default_actual": None,
            },
        ],
        "real_world_factor": {
            "id": "umich_inflation_expectations",
            "name": "Ekspektasi Inflasi Konsumen (UMich)",
            "data_period": "Bulanan",
            "release_date": "Update Bulanan",
            "weight": 0.0,
            "unit": "%",
            "is_inverse": False,
            "default_previous": 2.9,
            "default_current": 3.1,
            "headline": "Ekspektasi Inflasi Rumah Tangga",
            "explanation": "Data pelengkap psikologi inflasi.",
        },
    },
}
