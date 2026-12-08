import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exportStore, parseStore } from '../../src/domain/schema';
import { buildSeed } from '../../src/storage/seed';
import { mk } from './helpers';

const ok = (habits: unknown[], extra: object = {}) =>
  JSON.stringify({ schemaVersion: 1, habits, ...extra });
const base = { id: 'a', name: 'A', days: [1], done: {} };

describe('parseStore', () => {
  it('menerima data valid dan mengisi default', () => {
    const s = parseStore(ok([base]));
    expect(s?.habits[0]).toMatchObject({
      id: 'a',
      icon: 'check',
      type: 'yes',
      time: '',
      color: '#2F7D5B',
      done: {},
    });
  });
  it('field tambahan diabaikan', () => {
    const s = parseStore(ok([{ ...base, foo: 1 }], { bar: 2 }));
    expect(s).not.toBeNull();
    expect(s?.habits[0]).not.toHaveProperty('foo');
  });
  it('JSON rusak mengembalikan null tanpa melempar', () => {
    expect(parseStore('{')).toBeNull();
    expect(parseStore('')).toBeNull();
    expect(parseStore('null')).toBeNull();
    expect(parseStore('[]')).toBeNull();
  });
  it('menolak schemaVersion selain 1 dan habits bukan array', () => {
    expect(parseStore(JSON.stringify({ habits: [] }))).toBeNull();
    expect(parseStore(JSON.stringify({ schemaVersion: 2, habits: [] }))).toBeNull();
    expect(parseStore(JSON.stringify({ schemaVersion: 1, habits: {} }))).toBeNull();
  });
  it('menolak field wajib kosong atau salah', () => {
    for (const bad of [
      { ...base, id: '' },
      { ...base, name: '  ' },
      { ...base, days: [] },
      { ...base, days: [7] },
      { ...base, days: ['1'] },
      { ...base, done: null },
      { ...base, done: [] },
      { ...base, done: { 'bukan-tanggal': true } },
      { ...base, done: { '2026-12-01': 'ya' } },
      { id: 'a', name: 'A', days: [1] },
      null,
      'x',
    ]) {
      expect(parseStore(ok([bad])), JSON.stringify(bad)).toBeNull();
    }
  });
  it('menolak id ganda', () => {
    expect(parseStore(ok([base, base]))).toBeNull();
  });
  it('nilai 0 dan false dibuang dari done', () => {
    const s = parseStore(
      ok([{ ...base, done: { '2026-12-01': 0, '2026-12-02': false, '2026-12-03': true } }]),
    );
    expect(s?.habits[0].done).toEqual({ '2026-12-03': true });
  });
  it('terukur wajib punya target > 0, aturan valid, default min dan satuan kosong', () => {
    expect(parseStore(ok([{ ...base, type: 'num' }]))).toBeNull();
    expect(parseStore(ok([{ ...base, type: 'num', target: 0 }]))).toBeNull();
    expect(parseStore(ok([{ ...base, type: 'num', target: 5, targetType: 'x' }]))).toBeNull();
    expect(parseStore(ok([{ ...base, type: 'lain' }]))).toBeNull();
    const h = parseStore(ok([{ ...base, type: 'num', target: 5 }]))?.habits[0];
    expect(h).toMatchObject({ type: 'num', target: 5, targetType: 'min', unit: '' });
  });
  it('warna, waktu, dan ikon tidak valid diganti default; nama dan satuan dipotong', () => {
    const h = parseStore(
      ok([
        {
          ...base,
          color: 'red"><script>',
          time: '25:99',
          icon: 'x',
          name: 'n'.repeat(80),
          type: 'num',
          target: 1,
          unit: 'u'.repeat(30),
        },
      ]),
    )?.habits[0];
    expect(h).toMatchObject({ color: '#2F7D5B', time: '', icon: 'check' });
    expect(h?.name).toHaveLength(60);
    expect(h?.unit).toHaveLength(16);
  });
  it('archivedAt opsional, harus YYYY-MM-DD', () => {
    expect(parseStore(ok([{ ...base, archivedAt: '2026-12-07' }]))?.habits[0].archivedAt).toBe(
      '2026-12-07',
    );
    expect(parseStore(ok([{ ...base, archivedAt: 'kemarin' }]))).toBeNull();
    expect(parseStore(ok([{ ...base, archivedAt: 5 }]))).toBeNull();
    expect(parseStore(ok([base]))?.habits[0]).not.toHaveProperty('archivedAt');
  });
  it('mengimpor data migrasi dari Loop', () => {
    const json = readFileSync('migrasi/kebiasaan-impor-dari-loop.json', 'utf8');
    const s = parseStore(json);
    expect(s).not.toBeNull();
    expect(s?.habits).toHaveLength(2);
    const study = s!.habits[0];
    expect(Object.keys(study.done)).toHaveLength(89);
    expect(s!.habits[1]).toMatchObject({ type: 'num', unit: 'x', target: 100, targetType: 'min' });
  });
});

describe('exportStore', () => {
  it('round trip menghasilkan data yang sama', () => {
    const habits = [
      ...buildSeed(new Date(2026, 11, 7)),
      mk({ id: 'z', archivedAt: '2026-12-01', done: { '2026-12-02': true } }),
    ];
    expect(parseStore(exportStore(habits))?.habits).toEqual(habits);
  });
  it('schemaVersion 1 dan indentasi 2 spasi', () => {
    const out = exportStore([]);
    expect(JSON.parse(out)).toEqual({ schemaVersion: 1, habits: [] });
    expect(out).toContain('\n  "schemaVersion": 1');
  });
});
