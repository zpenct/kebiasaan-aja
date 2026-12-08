import { describe, expect, it } from 'vitest';
import { pendingReminders } from '../../src/domain/reminder';
import { mk } from './helpers';

const at = (h: number, m: number) => new Date(2026, 11, 7, h, m); // Senin

describe('pendingReminders', () => {
  const morning = mk({ id: 'a', time: '07:00' });
  const evening = mk({ id: 'b', time: '18:30' });
  const none = mk({ id: 'c', time: '' });
  it('hanya yang waktunya sudah lewat', () => {
    expect(pendingReminders([morning, evening, none], at(8, 0)).map((h) => h.id)).toEqual(['a']);
    expect(pendingReminders([morning, evening, none], at(7, 0)).map((h) => h.id)).toEqual(['a']);
    expect(pendingReminders([morning, evening, none], at(6, 59))).toEqual([]);
    expect(pendingReminders([morning, evening, none], at(20, 0)).map((h) => h.id)).toEqual([
      'a',
      'b',
    ]);
  });
  it('mengabaikan yang selesai, tidak dijadwalkan, dan diarsipkan', () => {
    const done = mk({ id: 'd', time: '07:00', done: { '2026-12-07': true } });
    const off = mk({ id: 'e', time: '07:00', days: [0] });
    const arch = mk({ id: 'f', time: '07:00', archivedAt: '2026-12-01' });
    expect(pendingReminders([done, off, arch], at(9, 0))).toEqual([]);
  });
});
