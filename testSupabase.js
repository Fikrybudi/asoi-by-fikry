// =============================================================================
// PLN SURVEY APP - Supabase Connection Test
// =============================================================================
// Jalankan:  npm run test:supabase            → hanya baca (aman, tidak menulis)
//            npm run test:supabase -- --write → termasuk INSERT/SELECT/DELETE 1 baris
//
// Kredensial dibaca dari .env (EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY).
// Tidak ada key hardcoded di sini.
// =============================================================================

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error(
        '✋ EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY belum diisi.\n' +
            '   Isi file .env dulu (lihat .env.example), lalu jalankan: npm run test:supabase'
    );
    process.exit(1);
}

// Uji tulis ke tabel produksi hanya kalau diminta eksplisit.
const ALLOW_WRITE = process.argv.includes('--write');

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function checkTable(nama) {
    const { error } = await supabase.from(nama).select('id').limit(1);
    console.log(error ? `   ❌ ${nama}: ${error.message}` : `   ✅ ${nama} OK`);
    return !error;
}

async function testConnection() {
    console.log('🔄 Testing Supabase connection...\n');

    console.log('1️⃣ Cek tabel (read-only)...');
    const results = [];
    for (const t of ['surveys', 'tiang', 'gardu', 'jalur']) {
        results.push(await checkTable(t));
    }

    if (!ALLOW_WRITE) {
        console.log('\nℹ️  Mode baca saja. Uji INSERT/DELETE dilewati.');
        console.log('   Mau uji tulis juga? jalankan: npm run test:supabase -- --write\n');
    } else {
        console.log('\n2️⃣ INSERT baris uji...');
        const testId = crypto.randomUUID();
        const { data: insertData, error: insertError } = await supabase
            .from('surveys')
            .insert({
                id: testId,
                nama_survey: 'Test Survey Connection',
                jenis_survey: 'Survey Umum',
                lokasi: 'Test Location',
                surveyor: 'Connection Test',
                tanggal_survey: new Date().toISOString(),
            })
            .select();
        console.log(
            insertError
                ? `   ❌ INSERT: ${insertError.message}`
                : `   ✅ INSERT OK - ${insertData?.[0]?.nama_survey}`
        );

        console.log('\n3️⃣ SELECT balik...');
        const { data: readData, error: readError } = await supabase
            .from('surveys')
            .select('*')
            .eq('id', testId)
            .single();
        console.log(
            readError ? `   ❌ SELECT: ${readError.message}` : `   ✅ SELECT OK - ${readData?.nama_survey}`
        );

        console.log('\n4️⃣ DELETE baris uji...');
        const { error: deleteError } = await supabase.from('surveys').delete().eq('id', testId);
        console.log(
            deleteError ? `   ❌ DELETE: ${deleteError.message}` : '   ✅ DELETE OK - bersih'
        );

        results.push(!insertError, !readError, !deleteError);
    }

    console.log('\n' + '='.repeat(50));
    console.log(
        results.every(Boolean)
            ? '✅ Supabase siap.'
            : '⚠️ Ada yang gagal — cek pesan di atas (401 = key mati/dirotasi).'
    );
    console.log('='.repeat(50));
    process.exit(results.every(Boolean) ? 0 : 1);
}

testConnection();
