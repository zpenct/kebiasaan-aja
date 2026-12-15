import { describe, expect, it } from 'vitest';
import { escapeText, foldLine, habitToIcs, habitsToIcs } from '../../src/domain/ics';
import { mk } from './helpers';

const now = new Date(Date.UTC(2026, 11, 7, 1, 2, 3));
const mon = new Date(2026, 11, 7); // Senin

describe('ics', () => {
  it('satu VEVENT dengan RRULE, UID, SUMMARY, dan waktu pengingat', () => {
    const ics = habitToIcs(
      mk({ id: 'h9', name: 'Belajar', time: '18:30', days: [1, 3, 5] }),
      mon,
      now,
    );
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('DTSTART:20261207T183000\r\n');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR\r\n');
    expect(ics).toContain('UID:h9@kebiasaan-harian\r\n');
    expect(ics).toContain('SUMMARY:Belajar\r\n');
    expect(ics).toContain('DTSTAMP:20261207T010203Z\r\n');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  });
  it('tanpa waktu memakai 07:00', () => {
    expect(habitToIcs(mk({ time: '' }), mon, now)).toContain('DTSTART:20261207T070000');
  });
  it('DTSTART dimajukan ke hari terjadwal pertama', () => {
    // Senin 7 Des, jadwal Rab dan Min: pertama Rab 9 Des
    expect(habitToIcs(mk({ days: [3, 0] }), mon, now)).toContain('DTSTART:20261209T070000');
    expect(habitToIcs(mk({ days: [0, 6] }), mon, now)).toContain('BYDAY=SU,SA');
  });
  it('nama diloloskan sesuai RFC 5545', () => {
    expect(escapeText('a, b; c\\d\ne')).toBe('a\\, b\\; c\\\\d\\ne');
  });
  it('baris dilipat maks 75 oktet, lanjutan diawali spasi', () => {
    const long = 'SUMMARY:' + 'x'.repeat(200);
    const folded = foldLine(long).split('\r\n');
    expect(folded.length).toBeGreaterThan(2);
    for (const l of folded) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    for (const l of folded.slice(1)) expect(l.startsWith(' ')).toBe(true);
    expect(folded.map((l, i) => (i ? l.slice(1) : l)).join('')).toBe(long);
  });
  it('lipatan menghitung oktet (karakter multibyte tidak terpotong)', () => {
    const line = 'SUMMARY:' + 'é'.repeat(80);
    const folded = foldLine(line).split('\r\n');
    for (const l of folded) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(folded.map((l, i) => (i ? l.slice(1) : l)).join('')).toBe(line);
  });
  it('banyak kebiasaan: satu VEVENT per kebiasaan', () => {
    const ics = habitsToIcs([mk({ id: 'a' }), mk({ id: 'b' })], mon, now);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(ics.match(/BEGIN:VCALENDAR/g)).toHaveLength(1);
  });
  it('tanpa argumen now memakai waktu sekarang', () => {
    expect(habitToIcs(mk(), mon)).toMatch(/DTSTAMP:\d{8}T\d{6}Z/);
  });
});

describe('ics alarm', () => {
  it('kebiasaan dengan waktu mendapat VALARM tepat waktu, tanpa waktu tidak', () => {
    const a = habitToIcs(mk({ name: 'Belajar', time: '18:30' }), mon, now);
    expect(a).toContain('BEGIN:VALARM\r\nACTION:DISPLAY\r\n');
    expect(a).toContain('DESCRIPTION:Waktunya Belajar\r\n');
    expect(a).toContain('TRIGGER:PT0M\r\n');
    expect(habitToIcs(mk({ time: '' }), mon, now)).not.toContain('VALARM');
  });
});
