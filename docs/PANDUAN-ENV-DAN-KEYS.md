# PANDUAN — Environment Variable & Kunci Supabase (MASIV)

Dokumen ini untuk diikuti baris per baris. Semua yang ditandai **KAMU** harus dikerjakan
sendiri karena butuh login ke dashboard (Jarpis tidak boleh menyentuh kredensial).

## 0. Kenapa ini perlu

Sebelumnya URL + anon key Supabase ditulis langsung di `src/services/supabaseClient.ts`
sebagai *fallback*. Akibatnya build tetap "kelihatan jalan" walau key sudah mati — dan itu
persis yang terjadi: APK 2.2.4 mengirim key yang dijawab server dengan `401 Invalid API key`.

Sekarang kode **tidak punya nilai cadangan**. Kalau env kosong, aplikasi gagal keras dengan
pesan jelas. Itu disengaja: lebih baik gagal saat build/start daripada gagal diam-diam di HP tim.

## 1. KAMU — rotasi key di dashboard Supabase

1. Buka `https://supabase.com/dashboard` → pilih project milik MASIV (`kpsilvibobjvqxanugto`).
2. Menu **Project Settings → API Keys**.
3. Cek apakah project masih aktif (kalau project di-pause, endpoint membalas error lain —
   aktifkan dulu).
4. Ambil **anon / publishable key** yang aktif. Kalau key lama sudah dicabut/rotasi,
   buat baru di tab yang sama.
5. **Jangan pernah** memakai `service_role` / secret key di aplikasi — key itu membuka seluruh
   database tanpa RLS.

## 2. Uji key SEBELUM masuk ke aplikasi

Jalankan di terminal (ganti `<KEY>` dan `<project-ref>`):

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  -H "apikey: <KEY>" \
  https://<project-ref>.supabase.co/rest/v1/
```

| Balasan | Arti |
|---|---|
| `200` / `404` | key hidup ✅ |
| `401` | key mati / salah / sudah dirotasi ❌ |
| `000` / timeout | jaringan atau project di-pause |

Ini langkah yang dulu terlewat: APK dibuild dan dibagikan tanpa pernah menguji key-nya dari luar.

## 3. KAMU — isi `.env` lokal (untuk `expo start` & build lokal)

Di folder `_ASOI_REFACTOR`:

```bash
cp .env.example .env
```

Lalu isi `.env` (file ini **tidak** ikut ter-commit — sudah masuk `.gitignore`):

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key-yang-aktif>
```

Catatan teknis: Expo hanya meng-inline env yang ditulis **literal** sebagai
`process.env.EXPO_PUBLIC_...` di kode. Jangan pindahkan ke variabel perantara, nilainya tidak
akan ikut ke bundle.

## 4. Verifikasi tanpa membuka aplikasi

```bash
npm run test:supabase          # read-only: cek 4 tabel (surveys, tiang, gardu, jalur)
```

Harapan: 4 baris ✅. Kalau ada `401` → balik ke langkah 2.
Butuh uji INSERT/SELECT/DELETE juga (menulis 1 baris lalu menghapusnya)? Jalankan
`npm run test:supabase -- --write` — sengaja tidak default, supaya tabel produksi tidak
tersentuh tanpa izin.

## 5. KAMU — set env untuk build EAS

Build di cloud tidak membaca `.env` lokal. Daftarkan per environment:

```bash
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL \
  --value "https://<project-ref>.supabase.co" \
  --environment preview --visibility plaintext

npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY \
  --value "<anon-key-yang-aktif>" \
  --environment preview --visibility sensitive
```

Ulangi untuk `--environment production` (dan `refactor` kalau profil itu memakai environment
tersendiri). Cek hasilnya: `npx eas-cli env:list --environment preview`.

> Anon key memang "publik" (ikut ke APK) — jadi `--visibility plaintext` pun tidak fatal.
> Yang wajib `sensitive` adalah kalau suatu saat ada key server-side. Jangan pakai service_role.

## 6. Build & verifikasi APK-nya

```bash
npx eas-cli build -p android --profile refactor
```

Setelah APK turun, verifikasi **manifest**-nya, bukan nama file:

```bash
python ~/Downloads/apk_check/axml_dump.py "<file>.apk" | grep -E "versionCode|versionName"
python -c "from pyaxmlparser import APK; import hashlib; a=APK(r'<file>.apk'); print(hashlib.sha1(a.get_certificates_der_v2()[0]).hexdigest())"
```

| Cek | Lulus bila |
|---|---|
| `versionCode` | **lebih besar** dari yang terpasang di HP tim (jangan ambil dari remote counter sebelum dicek) |
| cert SHA-1 | tetap `bf26b01c…5fb346c5` → tim bisa install menimpa tanpa uninstall |
| install | `adb install -r` sukses |
| login | bisa masuk & simpan 1 survey (ini uji akhir yang sesungguhnya) |

## 7. Kebiasaan yang mencegah kejadian terulang

1. **Selalu uji key dari luar** (langkah 2) sebelum membagikan APK.
2. **Jangan pernah** menaruh kredensial sebagai fallback di kode — env wajib atau gagal.
3. **versionCode diperiksa dari manifest APK**, bukan dari `app.json` (pernah beda: config 9,
   manifest 3).
4. Kalau keystore/akun EAS dipindah, **cert berubah** → HP tim harus uninstall, dan Google Maps
   key harus didaftarkan ulang dengan SHA-1 baru.
