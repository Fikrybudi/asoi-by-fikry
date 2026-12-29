# 📖 Panduan Penggunaan MASIV Mobile (v2.2.6)

**MASIV** (*Mobile Asset Surveying, Information and Verification System*) adalah aplikasi mobile untuk survey lapangan aset distribusi tenaga listrik **PT PLN (Persero)** (Tiang, Gardu, Jalur Kabel, Jembatan Kabel, dan Persil Pelanggan) dengan dukungan **Export PDF Gambar Kop Resmi PT PLN (Persero)**, **Database Beban Trafo Live (4 ULP)**, dan **Sinkronisasi Cloud Supabase**.

---

## 📑 Daftar Isi

1. [Login & Autentikasi](#1-login--autentikasi)
2. [Memulai & Mengelola Survey](#2-memulai--mengelola-survey)
3. [Navigasi Peta, Skala Live & Layer](#3-navigasi-peta-skala-live--layer)
4. [Menambah Tiang, Tiang Acuan & Percabangan](#4-menambah-tiang-tiang-acuan--percabangan)
5. [Menambah Gardu, Jalur Kabel, Jembatan & Persil](#5-menambah-gardu-jalur-kabel-jembatan--persil)
6. [Data Eksisting Cloud GIS & Import Overlay](#6-data-eksisting-cloud-gis--import-overlay)
7. [Rekap Survey & Pekerjaan Tambahan (Non-Paket)](#7-rekap-survey--pekerjaan-tambahan-non-paket)
8. [Export PDF Gambar Kop Resmi PLN & Beban Trafo 4 ULP](#8-export-pdf-gambar-kop-resmi-pln--beban-trafo-4-ulp)
9. [Berita Acara Survey (BA) & Tanda Tangan Digital](#9-berita-acara-survey-ba--tanda-tangan-digital)
10. [Undo/Redo, Notifikasi Superadmin & Cek Update](#10-undoredo-notifikasi-superadmin--cek-update)
11. [Tips & Troubleshooting](#11-tips--troubleshooting)

---

## 1. Login & Autentikasi

1. Buka aplikasi **MASIV**.
2. Masukkan **Email** dan **Password** akun PLN yang sudah terdaftar.
3. Tekan tombol **"Masuk"** untuk masuk ke tampilan peta utama.

---

## 2. Memulai & Mengelola Survey

1. Dari layar peta, tekan ikon **Riwayat / Daftar Survey** di header atas untuk membuka daftar survey lokal & cloud.
2. Tekan **"+ Baru"** untuk membuat survey baru, lalu isi **Nama Survey**, **Jenis Survey** (`SUTM` / `SUTR`), **Lokasi**, dan **Nama Surveyor**.
3. Gunakan tombol **Sync Cloud** pada halaman Riwayat Survey untuk mengunggah atau menarik data survey dari server Supabase.

---

## 3. Navigasi Peta, Skala Live & Layer

- **Geser & Zoom**: Drag dengan satu jari untuk menggeser peta, pinch dua jari untuk zoom.
- **Indikator Skala Real-time**: Menampilkan skala aktif (misal `1 : 2.500`) di pojok kanan atas peta.
- **Lokasi Saya**: Tekan tombol GPS untuk menuju koordinat lapangan saat ini.
- **Layer Control**: Tekan tombol **Layer** di header untuk mengatur basemap (*Google Streets*, *Google Satellite*, *Hybrid*, *OSM*) serta menampilkan/menyembunyikan label, tiang, gardu, dan jenis jalur.

---

## 4. Menambah Tiang, Tiang Acuan & Percabangan

1. Tekan ikon **Tiang** di toolbar bawah, arahkan pin tengah ke lokasi tiang, lalu tekan **"Pasang Tiang Disini"**.
2. Isi spesifikasi tiang (Jaringan, Jenis Beton/Besi, Tinggi, Kekuatan, Konstruksi, Status Baru/Eksisting, Stayset, Pondasi, Grounding) lalu tekan **Simpan**.
3. **Penomoran Otomatis Bersih**: Tiang baru diberi nomor urut bersih (`1, 2, 3...`), sedangkan tiang berstatus **Eksisting** ditampilkan rapi tanpa nomor urut baru.
4. **🎯 Tiang Acuan (Anchor Tiang)**:
   - Saat mode tambah tiang aktif, **banner Tiang Acuan** muncul di bagian atas peta menunjukkan tiang mana yang menjadi titik sambungan jalur berikutnya.
   - Ketuk tiang lain di peta (atau pilih **"🎯 Jadikan Tiang Acuan"** pada menu aksi tiang) untuk memindahkan titik acuan penarikan jalur/cabang secara fleksibel.
5. **Percabangan (Branching R/L)**: Ketuk tiang induk di peta → pilih **Buat Cabang Kanan (R)** atau **Cabang Kiri (L)**.

---

## 5. Menambah Gardu, Jalur Kabel, Jembatan & Persil

- **Gardu**: Pilih tool **Gardu**, arahkan pin, lalu isi Nomor Gardu, Nama Gardu, Jenis (Portal/Cantol/Beton), dan Kapasitas (kVA).
- **Jalur Kabel**: Pilih tool **Jalur**, tandai titik-titik rute kabel, lalu pilih jenis jaringan (`SUTM`, `SUTR`, `SKTM`, `SKUTM`) dan jenis/ukuran penghantar.
- **Underbuild SUTR**: Pilih tiang-tiang SUTM eksisting/baru yang akan ditumpangi kabel SUTR secara otomatis.
- **Jembatan Kabel & Persil**: Gunakan tombol tool terkait di toolbar bawah untuk menggambar jembatan kabel maupun batas bidang tanah/persil pelanggan.

---

## 6. Data Eksisting Cloud GIS & Import Overlay

1. Buka menu **☰ (Menu)** → pilih **"Import Data Eksisting"**.
2. Pada tab **Cloud GIS**, pilih **ULP** atau gunakan rekomendasi gardu terdekat untuk memuat jalur JTM & JTR eksisting langsung ke peta (didukung fallback indeks lokal saat koneksi terbatas).
3. Anda juga dapat mengimpor file **KML**, **KMZ**, atau **CSV** dari penyimpanan HP.

---

## 7. Rekap Survey & Pekerjaan Tambahan (Non-Paket)

1. Tekan ikon **Statistik (Rekap)** di header atas untuk melihat ringkasan lengkap tiang, jalur kabel, gardu, dan material.
2. Pada bagian **Pekerjaan Tambahan (Non-Paket)**, tekan **"+ Tambah"** untuk mencatat item pekerjaan khusus di luar paket standar (tersedia chip preset cepat maupun input manual jumlah & satuan).
3. Item pekerjaan tambahan akan otomatis masuk ke rincian **Export PDF Gambar** dan **Export CSV**.

---

## 8. Export PDF Gambar Kop Resmi PLN & Beban Trafo 4 ULP

Dari layar Rekap Survey, tekan **"Export PDF Gambar"** untuk membuka **Form Data Kop Gambar PLN**:

1. **Data Pengesahan (Auto-Remember)**: Isi UID, UP3, ULP, Nama Surveyor, Jabatan & Nama Pemeriksa (`TL HAR`, `TL RENSIS`, `ASMAN KONS`, `TL TEKNIK`), serta Nama Manager. Data otomatis tersimpan untuk export berikutnya.
2. **⚡ Sisipkan Data Beban Trafo Terupdate (4 ULP)**:
   - Aktifkan sakelar untuk menarik data beban live dari database web (**ULP Rangkas, Malimping, Pandeglang, dan Labuan** — 4.400+ gardu dengan data pengukuran terbaru).
   - Ketik **kode gardu**, **nama penyulang**, atau **nama ULP** → **dropdown rekomendasi** akan muncul lengkap dengan kapasitas kVA dan badge warna `% beban`.
   - Tap rekomendasi yang diinginkan hingga muncul **kartu preview hijau** data pengukuran terbaru. Tekan ikon **↻** jika ingin menyegarkan data terbaru dari server.
3. **⚡ Pekerjaan Uprating Trafo**: Aktifkan jika terdapat pekerjaan uprating trafo dan pilih target kapasitas kVA.
4. **Mode Segmentasi Halaman**:
   - **Skala Saat Ini (Fixed Scale)**: Multi-halaman dengan skala peta terkunci seragam & tanda sambungan `A-A`, `B-B`, `C-C`.
   - **Per 8 Tiang TM** / **Per 400 Meter** / **1 Halaman Full**.
5. Tekan **"EXPORT PDF RESMI"** untuk menghasilkan dan membagikan PDF berstandar CAD PLN.

---

## 9. Berita Acara Survey (BA) & Tanda Tangan Digital

1. Buka menu **Edit BA** dari Riwayat Survey atau Rekap Survey.
2. Lengkapi data calon pelanggan, checklist pekerjaan, dan kebutuhan APP.
3. Rekam **Tanda Tangan Digital** langsung di layar untuk Surveyor, Calon Pelanggan, dan Pejabat setempat, lalu ekspor ke **PDF Berita Acara Resmi**.

---

## 10. Undo/Redo, Notifikasi Superadmin & Cek Update

- **↩️ Undo & Redo**: Tombol bulat di sisi kiri bawah peta (tepat di atas bottom toolbar) menyimpan hingga 20 riwayat aksi terakhir.
- **🔔 Notifikasi Realtime (Superadmin)**: Toast melayang dan ikon lonceng di header otomatis muncul saat surveyor mengunggah/memperbarui survey di cloud. Tap notifikasi untuk langsung membuka survey terkait di peta. Riwayat notifikasi juga dapat diakses dari **Menu ☰ → Pemberitahuan Survey**.
- **☁️ Cek Pembaruan Aplikasi**: Buka **Menu ☰ → Cek Pembaruan Aplikasi** (atau di halaman *Tentang Aplikasi*) untuk mengunduh pembaruan OTA terbaru secara langsung.
- **👁️ Mode Screenshot**: Buka **Menu ☰ → Mode Screenshot** untuk menyembunyikan seluruh tombol UI sementara saat mengambil tangkapan layar peta.

---

## 11. Tips & Troubleshooting

- ✅ **Gunakan Mode Skala Saat Ini** untuk survey jalur panjang agar skala cetak antar halaman PDF tetap konsisten.
- ✅ **Gunakan Tiang Acuan (Anchor)** saat membuat percabangan atau melanjutkan tarikan dari tiang tengah agar tidak salah menyambung ke tiang terakhir.
- ✅ **Tekan tombol Refresh (`↻`)** di kolom Beban Trafo jika data pengukuran di dashboard web baru saja diperbarui.

---

**Versi Dokumen**: 2.2.6  
**Tim Pengembang**: Tim MASIV — PT PLN (Persero) UP3 Banten Selatan
