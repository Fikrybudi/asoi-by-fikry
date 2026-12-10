# FASE 0 — BASELINE

Diambil: 10 Des 2026, di worktree `_ASOI_REFACTOR` (branch `refactor/hardening`, commit `9b2efa7`).
Semua angka di bawah hasil eksekusi, bukan perkiraan.

## Lingkungan

| Item | Nilai |
|---|---|
| Node / npm | v26.7.0 / 11.19.0 |
| `npm ci` | 783 paket, 50 detik, tanpa error |
| node_modules | 337 MB |
| TypeScript | `tsc --noEmit` dijalankan lewat `node node_modules/typescript/bin/tsc` (bukan shim) |

## Hasil ukur

| Metrik | Nilai | Status |
|---|---|---|
| Typecheck (`tsc --noEmit`) | **0 error**, 730 file dicek (43 file proyek) | ✅ bersih — tsconfig `strict: true` |
| Lint | tidak ada eslint/prettier terpasang | ❌ belum ada |
| Test | tidak ada file test, tidak ada jest | ❌ belum ada |
| `npm audit` | **42 kerentanan**: 3 critical, 14 high, 24 moderate, 1 low | ⚠️ mayoritas rantai build/dev (metro, babel, tar, shell-quote, ws, undici, node-forge, postcss) |
| Script `package.json` | hanya `start/android/ios/web` | ❌ tidak ada `typecheck` / `lint` / `test` |
| Ukuran kode | 44 file TS/TSX = 24.292 baris; `App.tsx` 3.701 baris | ⚠️ monolit |
| APK terpasang | 2.2.4 · versionCode **3** · 63,2 MB · 4 ABI | ⚠️ lihat skill `masiv-build-release-hardening` |

## Kesimpulan Fase 0

1. **Kabar baik**: typecheck sudah bersih sejak awal — ini modal besar, artinya refactor
   bisa diverifikasi tiap langkah tanpa harus membereskan type error dulu.
2. Yang benar-benar kosong: **lint, test, script gate, secret di kode, versioning rilis**.
3. `npm audit` 3 critical semuanya di rantai tooling (bukan kode aplikasi) — perbaiki lewat
   upgrade toolchain saat menyentuh Fase 2, jangan `npm audit fix --force` (bisa merusak
   kompatibilitas Expo SDK 54).

## Langkah berikut (belum dikerjakan)

- [ ] Tambah script `typecheck`, `lint`, `test` di `package.json`
- [ ] Pasang `eslint-config-expo` + `prettier` (devDependency)
- [ ] Keluarkan secret dari `src/services/supabaseClient.ts` → env EAS + `.env.example`
- [ ] Bereskan duplikat izin di `app.json` + `runtimeVersion` 2.2.5 vs version 2.2.6
- [ ] Workflow CI: `npm ci` → typecheck → lint
