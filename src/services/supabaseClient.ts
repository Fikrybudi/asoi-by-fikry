// =============================================================================
// PLN SURVEY APP - Supabase Client Configuration
// =============================================================================

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Kredensial WAJIB datang dari environment (lihat .env.example).
// Tidak ada fallback hardcoded: build yang lupa mengisi env harus gagal keras,
// bukan diam-diam memakai key lama yang sudah mati.
// Catatan: Expo hanya meng-inline nilai env yang ditulis LITERAL seperti di
// bawah (process.env.EXPO_PUBLIC_*) — jangan dibungkus variabel lain.
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        'EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY belum diisi. ' +
            'Salin .env.example menjadi .env lalu isi nilainya, atau set lewat EAS env ' +
            'untuk build cloud.'
    );
}

// Create Supabase client with offline session support
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: AsyncStorage,           // Persist session to AsyncStorage
        autoRefreshToken: true,          // Auto-refresh token when online
        persistSession: true,            // Enable session persistence
        detectSessionInUrl: false,       // Not needed for mobile apps
    }
});

// Storage bucket name for photos
export const PHOTO_BUCKET = 'survey-photos';
