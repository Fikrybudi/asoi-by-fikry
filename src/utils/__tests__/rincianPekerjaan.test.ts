// =============================================================================
// Safety net: Rincian Pekerjaan (angka yang dipakai di legenda PDF & WO)
// =============================================================================
// Tujuan test ini: mengunci perilaku pengelompokan + penomoran. Kalau refactor
// mengubah angka yang keluar, test ini harus merah.

import type { Survey } from '../../types';
import { buildRincianPekerjaan } from '../rincianPekerjaan';

function mkSurvey(partial: Record<string, unknown>): Survey {
    return {
        id: 's1',
        namaSurvey: 'Tes',
        jenisSurvey: 'Survey Umum',
        lokasi: 'Labuan',
        tiangList: [],
        jalurList: [],
        garduList: [],
        ...partial,
    } as unknown as Survey;
}

function tiang(p: Record<string, unknown>) {
    return {
        id: `t${Math.random()}`,
        nomorUrut: 1,
        koordinat: { lat: -6.3, lng: 105.8 },
        jenisTiang: 'Beton',
        tinggiTiang: '12m',
        kekuatanTiang: '200 daN',
        jenisJaringan: 'SUTM',
        konstruksi: '',
        status: 'planned',
        perlengkapan: [],
        ...p,
    };
}

function jalur(p: Record<string, unknown>) {
    return {
        id: `j${Math.random()}`,
        koordinat: [],
        jenisJaringan: 'SUTM',
        jenisPenghantar: 'A3C',
        penampangMM: '150mm²',
        panjangMeter: 0,
        tiangIds: [],
        status: 'planned',
        ...p,
    };
}

const koor = (n: number) => Array.from({ length: n }, (_, i) => ({ lat: -6.3 + i * 0.001, lng: 105.8 }));

describe('buildRincianPekerjaan', () => {
    it('survey tanpa aset → tanpa baris', () => {
        expect(buildRincianPekerjaan(mkSurvey({}))).toEqual([]);
    });

    it('mengelompokkan tiang per tinggi/kekuatan', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({ tiangList: [tiang({}), tiang({})] }),
        );
        expect(lines).toContain('PEKERJAAN SUTM :');
        expect(lines).toContain('TIANG 12m/200 daN : 2 Btg');
    });

    it('mengecualikan tiang existing dan konstruksi JOINTING-', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({
                tiangList: [
                    tiang({}),
                    tiang({ status: 'existing' }),
                    tiang({ konstruksi: 'JOINTING-TM' }),
                ],
            }),
        );
        expect(lines).toContain('TIANG 12m/200 daN : 1 Btg');
    });

    it('menjumlahkan panjang jalur & menghitung gawang dari koordinat', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({
                jalurList: [
                    jalur({ panjangMeter: 100, koordinat: koor(3) }), // 2 gawang
                    jalur({ panjangMeter: 50, koordinat: koor(5) }), // 4 gawang
                ],
            }),
        );
        expect(lines).toContain('1. Penarikan JTM A3C 150 : 150 mtr (6 Gwg)');
    });

    it('menomori konstruksi setelah penarikan kabel', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({
                tiangList: [tiang({}), tiang({})],
                jalurList: [jalur({ panjangMeter: 150, koordinat: koor(3) })],
            }),
        );
        expect(lines).toContain('1. Penarikan JTM A3C 150 : 150 mtr (2 Gwg)');
        // konstruksi kosong → tidak ada baris konstruksi
        expect(lines.some((l) => l.includes('Konstruksi'))).toBe(false);
    });

    it('memisahkan pekerjaan SUTR dari SUTM', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({
                tiangList: [tiang({ jenisJaringan: 'SUTR', tinggiTiang: '9m' })],
                jalurList: [
                    jalur({ jenisJaringan: 'SUTR', panjangMeter: 40, koordinat: koor(2) }),
                ],
            }),
        );
        expect(lines).toContain('PEKERJAAN SUTR :');
        expect(lines).not.toContain('PEKERJAAN SUTM :');
        expect(lines).toContain('1. Penarikan JTR A3C 150 : 40 mtr (1 Gwg)');
    });

    it('menomori stayset, pondasi, grounding berurutan', () => {
        const lines = buildRincianPekerjaan(
            mkSurvey({
                tiangList: [
                    tiang({ penguat: 'Stayset' }),
                    tiang({ penguat: 'Pondasi' }),
                    tiang({ grounding: true }),
                ],
            }),
        );
        expect(lines).toContain('1. Pemasangan Stay Set TM : 1 set');
        expect(lines).toContain('2. Pemasangan Pondasi Tiang : 1 set');
        expect(lines).toContain('3. Pemasangan Grounding : 1 set');
    });
});
