# ⚡ MASIV Mobile — Mobile Asset Surveying, Information and Verification System
### Sistem Informasi Geografis (GIS) Survey Lapangan — PT PLN (Persero)

![App Version](https://img.shields.io/badge/version-v2.2.6-0D47A1?style=flat) ![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-2E7D32?style=flat) ![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=flat&logo=expo&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-Cloud%20Sync-3ECF8E?style=flat&logo=supabase&logoColor=white)

**MASIV (Mobile Asset Surveying, Information and Verification System)** adalah aplikasi mobile berbasis **React Native (Expo)** yang dirancang khusus untuk mempermudah proses survey lapangan aset distribusi tenaga listrik **PT PLN (Persero)** (Tiang, Gardu, Jalur Kabel, Jembatan Kabel, dan Persil Pelanggan).

Dengan motto **"Survey Made Easy: Mudah, Cepat, Akurat"**, MASIV bekerja secara **Offline-First**, memungkinkan surveyor memetakan aset di area tanpa sinyal dan menyinkronkan data ke Cloud (**Supabase**) saat kembali online — serta memiliki paritas penuh dengan **[MASIV Web](https://github.com/Fikrybudi/masivweb)**.

---

## 🌟 Fitur Utama & Pembaruan Terbaru (v2.2.6)

### 1. 🗺️ Pemetaan Aset GIS & Smart Drafting
- **🎯 Tiang Acuan (Anchor Tiang) & Percabangan Fleksibel**: Pilih tiang mana saja sebagai titik acuan penarikan jalur/cabang berikutnya langsung dari peta atau popup aksi tiang, dilengkapi banner indikator aktif.
- **🔢 Penomoran Tiang Bersih & Standar**: Penomoran urut otomatis tanpa awalan `T` (`1, 2, 3...`), percabangan kanan/kiri (`R`/`L`), serta tiang berstatus **Eksisting** ditampilkan rapi tanpa nomor urut baru.
- **⚡ Aset Lengkap**: Plotting **Tiang** (TR/TM, Beton/Besi, Tinggi, Kekuatan, Konstruksi, Stayset, Pondasi, Grounding), **Gardu Distribusi**, **Jalur Kabel** (SUTM, SUTR, SKTM, SKUTM, Underbuild SUTR), **Jembatan Kabel**, dan **Persil Pelanggan**.
- **↩️ Undo & Redo Cepat**: Tombol Undo/Redo melayang (hingga 20 histori aksi) untuk membatalkan atau mengulang perubahan aset secara instan.

### 2. ⚡ Integrasi Live Database Beban Trafo (4 ULP)
- Terhubung langsung ke database pengukuran beban trafo live (`fikrybudi.github.io/dashboard-beban-trafo/`) mencakup **4 ULP** (**Rangkas, Malimping, Pandeglang, Labuan** — 4.400+ gardu unik).
- Otomatis melakukan deduplikasi dan mengambil **data pengukuran paling terbaru** per gardu.
- Dilengkapi **Dropdown Rekomendasi Autocomplete** (pencarian kode gardu, penyulang, atau ULP), tombol refresh live, auto-match gardu survey, dan **kartu preview beban** sebelum export PDF.

### 3. 📋 Rekap Survey, Pekerjaan Tambahan & Export Resmi PLN
- **➕ Pekerjaan Tambahan (Non-Paket)**: Tambah item pekerjaan custom/non-paket di layar Rekap Survey (lengkap dengan preset cepat) yang otomatis ikut tercetak di PDF Gambar & CSV.
- **📐 Export PDF Gambar Kop Resmi PT PLN (Persero)**:
  - Logo Vector PLN, Double Outer CAD Frame, Banner Header Biru PLN, dan Kolom Pengesahan Tanda Tangan (*Disurvey Oleh*, *Diperiksa*, *Disetujui Manager ULP/UP3*) dengan **Auto-Remember**.
  - **Fixed-Scale Multi-Page PDF** (`Skala Saat Ini`, per 8 tiang TM, per 400m, atau 1 halaman penuh) dengan penanda sambungan berurutan (`A-A`, `B-B`, `C-C`).
  - Tabel Rincian Pekerjaan (termasuk Beban Trafo Terupdate, Uprating Trafo, dan Pekerjaan Tambahan Non-Paket) serta Legenda Peta Vektor.
- **📋 Berita Acara (BA) Survey PDF**: Form Berita Acara lengkap dengan kanvas tanda tangan digital langsung di layar HP.
- **🌍 Export KML (Google Earth)** & **📊 Export CSV (Excel)**.

### 4. 🗂️ Data Eksisting Cloud GIS & Overlay Offline
- Muat data jaringan eksisting (JTM & JTR) langsung dari Cloud GIS berdasarkan ULP/Gardu terdekat dengan **fallback offline otomatis** dari indeks lokal.
- Mendukung import file **KML, KMZ, dan CSV** lokal.

### 5. 🔔 Notifikasi Realtime Superadmin & OTA Update
- **Notifikasi Realtime Cloud**: Akun Superadmin menerima notifikasi melayang (*floating toast*), getaran lembut, badge unread di header, dan riwayat aktivitas setiap ada survey baru/diperbarui di cloud (dengan dukungan *offline catch-up*).
- **OTA Update (EAS Update)**: Pembaruan aplikasi langsung dari dalam menu *"Cek Pembaruan Aplikasi"* tanpa perlu install ulang APK.

---

## 🛠️ Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) + [Expo SDK 54](https://expo.dev/) (TypeScript)
- **Map Engine**: WebView Leaflet.js + Local Inlined `html2canvas` (100% Offline Map Capture)
- **PDF Engine**: `pdf-lib` & `expo-print` (Vector CAD & Kop Resmi PLN)
- **Local Storage**: `AsyncStorage` & `expo-file-system` (Offline-First)
- **Cloud Backend**: [Supabase](https://supabase.com/) (PostgreSQL, Auth & Realtime)
- **Build & OTA**: EAS (Expo Application Services)

---

## 🚀 Cara Install & Jalankan

### Prasyarat
- [Node.js](https://nodejs.org/) (LTS 18+)
- Aplikasi **Expo Go** di Android/iOS (untuk development)

### Langkah-langkah

1. **Clone Repository**
   ```bash
   git clone https://github.com/Fikrybudi/asoi-by-fikry.git
   cd asoi-by-fikry
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment (`.env`)**
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Jalankan Server Development**
   ```bash
   npx expo start
   # Atau dengan tunnel (lintas jaringan):
   npx expo start --tunnel -c
   ```

---

## 📦 Build APK & Publikasi OTA Update (EAS)

```bash
# Login akun EAS
npx eas-cli login

# Publish OTA Update ke channel preview (tanpa rebuild APK)
npx eas-cli update --branch preview --message "Deskripsi pembaruan"

# Build APK baru (Android preview)
npx eas-cli build -p android --profile preview
```

---

## 📂 Struktur Project

```text
pln-survey-app/
├── assets/                     # Logo MASIV, Splash Screen & Icons
├── src/
│   ├── components/
│   │   ├── Forms/              # TiangForm, GarduForm, JalurForm, BASurveyForm, OverlayManager
│   │   ├── Map/                # SurveyMap (WebView Leaflet Bridge)
│   │   ├── Modals/             # TiangActionModal, NotificationModal, LayerControlModal, MenuModal, AboutModal
│   │   └── Toolbar/            # Bottom Action Toolbar
│   ├── screens/                # LoginScreen, SurveyHistoryScreen, SurveySummaryScreen
│   ├── services/               # database, supabaseService, trafoLoadService, cloudGisService, notificationService
│   ├── utils/                  # mapHtml, pdfExport, baSurveyPdf, exportUtils, geoUtils, rincianPekerjaan, branchUtils
│   └── types/                  # TypeScript Definitions
├── App.tsx                     # Entry Point & Orchestration
├── app.json                    # Expo & MASIV App Configuration
└── eas.json                    # EAS Build & Update Configuration
```

---

## 👥 Tim Pengembang & Lisensi

Dikembangkan oleh **Tim MASIV — PT PLN (Persero) UP3 Banten Selatan**:
- **Fikry Budi H**
- **Rifzki Yanika Sukoco**
- **Dinda Widi Mirna**

Copyright © 2026 **Tim MASIV / PLN OPTADIS**. All Rights Reserved.

---
*Panduan penggunaan lengkap tersedia di [USER_GUIDE.md](./USER_GUIDE.md) • Catatan rilis di [RELEASE_NOTES.md](./RELEASE_NOTES.md)*
