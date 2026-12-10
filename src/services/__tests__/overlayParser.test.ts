// =============================================================================
// Safety net: deteksi tipe overlay (menentukan layer mana yang dipakai di peta)
// =============================================================================

import type { OverlayGeoData } from '../../types/overlayTypes';
import { detectOverlayType } from '../overlayParser';

function overlay(partial: Partial<OverlayGeoData>): OverlayGeoData {
    return {
        points: [],
        polylines: [],
        polygons: [],
        ...partial,
    } as unknown as OverlayGeoData;
}

describe('detectOverlayType', () => {
    it('ada polyline → jtm', () => {
        const data = overlay({ polylines: [{ id: 'p1' } as never] });
        expect(detectOverlayType(data)).toBe('jtm');
    });

    it('polyline menang walau ada titik', () => {
        const data = overlay({
            polylines: [{ id: 'p1' } as never],
            points: [{ id: 'a', properties: {} } as never],
        });
        expect(detectOverlayType(data)).toBe('jtm');
    });

    it('properti CLASSIFICATION → gardu', () => {
        const data = overlay({
            points: [{ id: 'a', properties: { CLASSIFICATION: 'GARDU' } } as never],
        });
        expect(detectOverlayType(data)).toBe('gardu');
    });

    it('properti JENIS_PEL → gardu', () => {
        const data = overlay({ points: [{ id: 'a', properties: { jenis_pel: 'x' } } as never] });
        expect(detectOverlayType(data)).toBe('gardu');
    });

    it('properti JENIS → proteksi', () => {
        const data = overlay({ points: [{ id: 'a', properties: { JENIS: 'FCO' } } as never] });
        expect(detectOverlayType(data)).toBe('proteksi');
    });

    it('properti asing → custom', () => {
        const data = overlay({ points: [{ id: 'a', properties: { NAMA: 'x' } } as never] });
        expect(detectOverlayType(data)).toBe('custom');
    });

    it('header CSV mentah dipakai kalau titik tidak meyakinkan', () => {
        const data = overlay({ points: [{ id: 'a', properties: { NAMA: 'x' } } as never] });
        expect(detectOverlayType(data, ['NAMA', 'CLASSIFICATION'])).toBe('gardu');
    });
});
