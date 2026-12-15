import { describe, expect, it } from 'vitest';
import { streakCaption } from '../../src/domain/caption';

describe('streakCaption', () => {
  it('memuat nama, jumlah hari, dan tautan', () => {
    const c = streakCaption('Minum air', 12, 'https://contoh.app');
    expect(c).toContain('12 hari konsisten Minum air');
    expect(c.endsWith('https://contoh.app')).toBe(true);
  });
  it('memakai kalimat mulai bila streak kurang dari 2', () => {
    for (const n of [0, 1]) {
      const c = streakCaption('Baca', n, 'https://x.id');
      expect(c).toContain('Mulai Baca dari hari ini');
      expect(c).not.toContain('hari konsisten');
    }
  });
});
