// =============================================================================
// PLN SURVEY APP - Service Beban Trafo Web Database
// Fetches live transformer load measurements from https://fikrybudi.github.io/dashboard-beban-trafo/
// =============================================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { BebanTrafoItem, Gardu } from '../types';

const CSV_URL = 'https://fikrybudi.github.io/dashboard-beban-trafo/pengukuran_beban.csv';
const CACHE_KEY = '@pln_beban_trafo_cache_v2';
const CACHE_TIME_KEY = '@pln_beban_trafo_cache_time_v2';
const LEGACY_CACHE_KEYS = ['@pln_beban_trafo_cache', '@pln_beban_trafo_cache_time'];
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour TTL

/**
 * Parse measurement timestamp from CSV (supports MM/DD/YYYY HH:mm:ss and ISO dates)
 */
function parseMeasurementTimestamp(dateStr?: string): number {
    if (!dateStr) return 0;
    const trimmed = dateStr.trim();
    if (!trimmed) return 0;

    const mdy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (mdy) {
        const month = parseInt(mdy[1], 10);
        const day = parseInt(mdy[2], 10);
        const year = parseInt(mdy[3], 10);
        const hour = mdy[4] ? parseInt(mdy[4], 10) : 0;
        const minute = mdy[5] ? parseInt(mdy[5], 10) : 0;
        const second = mdy[6] ? parseInt(mdy[6], 10) : 0;
        return Date.UTC(year, month - 1, day, hour, minute, second);
    }

    const parsed = Date.parse(trimmed);
    return isNaN(parsed) ? 0 : parsed;
}

/**
 * Parse CSV line handling quoted strings safely
 */
function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result.map(s => s.replace(/^"|"$/g, '').trim());
}

/**
 * Normalize Gardu identifier for flexible matching (e.g., "LBAN-001" -> "LBAN001", "GARDU MDCA240" -> "MDCA240")
 */
export function normalizeGarduCode(str?: string): string {
    if (!str) return '';
    return str
        .toUpperCase()
        .replace(/\b(GARDU|GD|TRAFO|TRF)\b\s*/g, '')
        .replace(/[^A-Z0-9]/g, '');
}

export class TrafoLoadService {
    private inMemoryCache: BebanTrafoItem[] | null = null;

    /**
     * Fetch all Beban Trafo items from Web CSV with AsyncStorage & in-memory caching
     */
    async fetchBebanTrafoData(forceRefresh = false): Promise<BebanTrafoItem[]> {
        if (!forceRefresh && this.inMemoryCache && this.inMemoryCache.length > 0) {
            return this.inMemoryCache;
        }

        try {
            // Check AsyncStorage cache if not forcing refresh
            if (!forceRefresh) {
                const cachedTime = await AsyncStorage.getItem(CACHE_TIME_KEY);
                const cachedData = await AsyncStorage.getItem(CACHE_KEY);

                if (cachedTime && cachedData) {
                    const age = Date.now() - parseInt(cachedTime, 10);
                    if (age < CACHE_TTL_MS) {
                        const parsed: BebanTrafoItem[] = JSON.parse(cachedData);
                        this.inMemoryCache = parsed;
                        return parsed;
                    }
                }
            }

            // Fetch live CSV from GitHub Pages
            console.log('Fetching live Beban Trafo CSV from web...');
            const url = forceRefresh ? `${CSV_URL}?t=${Date.now()}` : CSV_URL;
            const response = await fetch(url, {
                headers: { 'Cache-Control': 'no-cache' },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: Failed to fetch ${CSV_URL}`);
            }

            const csvText = await response.text();
            const items = this.parseCsvData(csvText);

            if (items.length > 0) {
                this.inMemoryCache = items;
                try {
                    await AsyncStorage.multiRemove(LEGACY_CACHE_KEYS);
                } catch {}
                await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(items));
                await AsyncStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
                console.log(`Successfully parsed & cached ${items.length} unique Beban Trafo records`);
            }

            return items;
        } catch (error) {
            console.warn('Failed to fetch live Beban Trafo data, trying stale cache:', error);

            // Fallback to stale AsyncStorage cache if offline
            try {
                const cachedData = await AsyncStorage.getItem(CACHE_KEY);
                if (cachedData) {
                    const parsed: BebanTrafoItem[] = JSON.parse(cachedData);
                    this.inMemoryCache = parsed;
                    return parsed;
                }
            } catch (e) {
                console.error('Error reading stale cache:', e);
            }

            return [];
        }
    }

    /**
     * Search Beban Trafo items with fuzzy / partial matching for autocomplete
     */
    searchBebanTrafo(query: string, allTrafoData: BebanTrafoItem[], limit = 12): BebanTrafoItem[] {
        if (!query || !query.trim() || !allTrafoData || allTrafoData.length === 0) {
            return [];
        }

        const cleanQuery = query.trim().toUpperCase();
        const normQuery = normalizeGarduCode(cleanQuery);

        const exactMatches: BebanTrafoItem[] = [];
        const prefixMatches: BebanTrafoItem[] = [];
        const containsMatches: BebanTrafoItem[] = [];
        const feederMatches: BebanTrafoItem[] = [];

        const seenCodes = new Set<string>();

        for (const item of allTrafoData) {
            const code = item.gardu.toUpperCase();
            const normCode = normalizeGarduCode(code);
            const feeder = (item.penyulang || '').toUpperCase();
            const unit = (item.unitLayanan || '').toUpperCase();

            if (seenCodes.has(normCode)) continue;

            if (normCode === normQuery || code === cleanQuery) {
                exactMatches.push(item);
                seenCodes.add(normCode);
            } else if (normCode.startsWith(normQuery) || code.startsWith(cleanQuery)) {
                prefixMatches.push(item);
                seenCodes.add(normCode);
            } else if (normCode.includes(normQuery) || code.includes(cleanQuery)) {
                containsMatches.push(item);
                seenCodes.add(normCode);
            } else if (feeder.includes(cleanQuery) || unit.includes(cleanQuery)) {
                feederMatches.push(item);
                seenCodes.add(normCode);
            }
        }

        return [...exactMatches, ...prefixMatches, ...containsMatches, ...feederMatches].slice(0, limit);
    }

    /**
     * Parse raw CSV text into deduplicated BebanTrafoItem array (latest valid measurement per gardu)
     */
    private parseCsvData(csvText: string): BebanTrafoItem[] {
        const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
        if (lines.length <= 1) return [];

        const latestByGardu = new Map<string, { item: BebanTrafoItem; timestamp: number }>();

        // Skip header line
        for (let i = 1; i < lines.length; i++) {
            const cols = parseCsvLine(lines[i]);
            if (cols.length < 13) continue;

            const unitLayanan = (cols[0] || '').trim();
            const penyulang = (cols[1] || '').trim();
            const gardu = (cols[2] || '').trim();
            if (!gardu) continue;

            const kapasitasKVA = parseFloat(cols[3]) || 0;
            const tanggalUkur = (cols[4] || '').trim();
            const waktuUkur = (cols[5] || '').trim();
            const bebanR = parseFloat(cols[6]) || 0;
            const bebanS = parseFloat(cols[7]) || 0;
            const bebanT = parseFloat(cols[8]) || 0;
            const arusRata2 = parseFloat(cols[9]) || 0;
            const unbalancePercent = parseFloat(cols[10]) || 0;
            const kondisiFasaMax = (cols[12] || 'Normal').trim() || 'Normal';
            const persenDayaTrafo = parseFloat(cols[13]) || 0;
            const rawStatus = (cols[14] || '').trim();
            const statusBeban = rawStatus || (persenDayaTrafo > 80 ? 'Overload' : persenDayaTrafo < 30 ? 'Underload' : 'Normal');

            const item: BebanTrafoItem = {
                unitLayanan,
                penyulang,
                gardu,
                kapasitasKVA,
                tanggalUkur,
                waktuUkur,
                bebanR,
                bebanS,
                bebanT,
                arusRata2,
                unbalancePercent,
                persenDayaTrafo,
                statusBeban,
                kondisiFasaMax,
            };

            const key = normalizeGarduCode(gardu) || gardu.toUpperCase();
            const ts = parseMeasurementTimestamp(tanggalUkur);
            const existing = latestByGardu.get(key);

            if (!existing) {
                latestByGardu.set(key, { item, timestamp: ts });
            } else {
                const existingHasData = existing.item.arusRata2 > 0 || existing.item.persenDayaTrafo > 0;
                const newHasData = item.arusRata2 > 0 || item.persenDayaTrafo > 0;

                let shouldReplace = false;
                if (ts > existing.timestamp) {
                    shouldReplace = newHasData || !existingHasData;
                } else if (ts === existing.timestamp) {
                    if (newHasData && !existingHasData) {
                        shouldReplace = true;
                    } else if (item.persenDayaTrafo > existing.item.persenDayaTrafo) {
                        shouldReplace = true;
                    }
                } else if (!existingHasData && newHasData) {
                    shouldReplace = true;
                }

                if (shouldReplace) {
                    latestByGardu.set(key, { item, timestamp: ts });
                }
            }
        }

        return Array.from(latestByGardu.values()).map(entry => entry.item);
    }

    /**
     * Find Beban Trafo for a specific Gardu object
     */
    findBebanTrafoForGardu(gardu: Gardu, allTrafoData: BebanTrafoItem[]): BebanTrafoItem | null {
        if (!allTrafoData || allTrafoData.length === 0) return null;

        const normNomor = normalizeGarduCode(gardu.nomorGardu);
        const normNama = normalizeGarduCode(gardu.namaGardu);

        // 1. Try matching by normalized nomorGardu
        if (normNomor) {
            const match = allTrafoData.find(t => normalizeGarduCode(t.gardu) === normNomor);
            if (match) return match;
        }

        // 2. Try matching by normalized namaGardu
        if (normNama) {
            const match = allTrafoData.find(t => normalizeGarduCode(t.gardu) === normNama);
            if (match) return match;
        }

        // 3. Try partial substring matching (e.g. "LBAN001" in "GARDU LBAN001")
        if (normNomor) {
            const match = allTrafoData.find(t => {
                const normDb = normalizeGarduCode(t.gardu);
                return normDb.includes(normNomor) || normNomor.includes(normDb);
            });
            if (match) return match;
        }

        return null;
    }

    /**
     * Find Beban Trafo items matching manual search text (e.g., "STG", "STG240", "STG / STG240", "LBAN008, MDCA240")
     */
    findBebanTrafoBySearchText(searchText: string, allTrafoData: BebanTrafoItem[]): BebanTrafoItem[] {
        if (!searchText || !allTrafoData || allTrafoData.length === 0) return [];

        // Split by slash, comma, or whitespace
        const tokens = searchText
            .split(/[\/,;\s]+/)
            .map(t => normalizeGarduCode(t))
            .filter(t => t.length > 0);

        if (tokens.length === 0) return [];

        const results: BebanTrafoItem[] = [];
        const addedGarduSet = new Set<string>();

        for (const token of tokens) {
            // 1. Exact normalized match
            const exactMatches = allTrafoData.filter(t => normalizeGarduCode(t.gardu) === token);
            for (const item of exactMatches) {
                if (!addedGarduSet.has(item.gardu)) {
                    addedGarduSet.add(item.gardu);
                    results.push(item);
                }
            }

            // 2. Prefix or includes match if no exact match found for this token
            if (exactMatches.length === 0) {
                const fuzzyMatches = allTrafoData.filter(t => {
                    const normDb = normalizeGarduCode(t.gardu);
                    return normDb.startsWith(token) || normDb.includes(token) || token.includes(normDb);
                });
                for (const item of fuzzyMatches) {
                    if (!addedGarduSet.has(item.gardu)) {
                        addedGarduSet.add(item.gardu);
                        results.push(item);
                    }
                }
            }
        }

        return results;
    }
}

export const trafoLoadService = new TrafoLoadService();
