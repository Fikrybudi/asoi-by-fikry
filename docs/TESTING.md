# TESTING — Safety Net (Fase 1)

Status: **dimulai** 10 Des 2026. Framework: `jest` + `jest-expo` (preset Expo SDK 54).
Jalankan: `npm test` (atau `npm test -- --watch` saat mengembangkan).

## Aturan main

1. **Test dulu, refactor kemudian.** Satu-satunya alasan test ini ada adalah supaya refactor
   bisa dibuktikan tidak mengubah perilaku. Kalau test merah di tengah refactor → **revert**,
   jangan debug.
2. **Kunci angka, bukan tampilan.** Yang diuji adalah nilai yang dipakai di lapangan
   (jumlah tiang, meter kabel, gawang, nomor urut). Bukan warna atau tata letak.
3. Commit test berdiri sendiri (single-purpose), tidak dicampur dengan perubahan perilaku.
4. Test tidak boleh menyentuh jaringan/produksi. Uji ke Supabase asli pakai
   `npm run test:supabase` (read-only; tulis hanya dengan `-- --write`).

## Cakupan saat ini — 14 test, 2 suite

| Modul | Test | Yang dikunci |
|---|---|---|
| `src/utils/rincianPekerjaan.ts` | 7 | survey kosong → tanpa baris · pengelompokan tiang per tinggi/kekuatan · pengecualian `existing` & `JOINTING-` · total panjang + jumlah gawang dari koordinat · urutan nomor (kabel → konstruksi → stayset → pondasi → grounding) · pemisahan SUTM vs SUTR |
| `src/services/overlayParser.ts` | 7 | `detectOverlayType`: polyline → `jtm` (menang atas titik) · `CLASSIFICATION`/`JENIS_PEL` → `gardu` · `JENIS` → `proteksi` · properti asing → `custom` · fallback header CSV mentah |

## Belum tercakup (urutan prioritas berikutnya)

| Prioritas | Modul | Kenapa penting | Hambatan |
|---|---|---|---|
| 1 | `supabaseService.ts` (706) | alur simpan/ambil survey — kalau salah, data lapangan hilang | butuh Supabase mock / test client |
| 2 | `services/database.ts` (553) | penyimpanan lokal & sinkronisasi | butuh AsyncStorage mock |
| 3 | `utils/exportUtils.ts` (903) | CSV/ZIP yang dikirim ke atasan | dep `jszip` (murni, bisa diuji) |
| 4 | `utils/pdfExport.ts` (884) | PDF gambar kerja | dep `pdf-lib` + `expo-print` → perlu mock |
| 5 | `App.tsx` (3.701) | orkestrasi layar | monolit; pecah dulu di Fase 3, baru diuji |

## Catatan teknis

- `jest.config.js` memakai `preset: 'jest-expo'` → TS/TSX ditransform oleh `babel-preset-expo`,
  modul native di-mock otomatis.
- `jest`, `jest-expo`, `@types/jest` **wajib di `devDependencies`**, bukan `dependencies`.
  (`expo install` sempat menaruhnya di `dependencies`; sudah dipindah — kalau tidak, paket test
  ikut terhitung sebagai dependensi aplikasi.)
- Test tidak perlu `as never` kalau tipe objeknya lengkap; sementara ini dipakai untuk
  memangkas boilerplate objek `Survey`/`OverlayGeoData` yang besar.
- Kalau menambah test yang mengimpor modul native baru dan gagal di jest, tambahkan
  `jest.mock('<modul>')` di file test — jangan mengubah kode produksi hanya demi test.
