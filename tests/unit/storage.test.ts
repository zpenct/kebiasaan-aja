import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  _resetConnection,
  clearAll,
  deleteHabit,
  loadHabits,
  replaceAll,
  saveHabit,
} from '../../src/storage/db';
import { buildSeed, seedIfEmpty, type FlagStore } from '../../src/storage/seed';
import { mk } from './helpers';

beforeEach(async () => {
  await _resetConnection();
  indexedDB.deleteDatabase('kebiasaan');
});

describe('db', () => {
  it('simpan lalu muat', async () => {
    expect(await loadHabits()).toEqual([]);
    expect(await saveHabit(mk({ id: 'a' }))).toEqual({ ok: true });
    expect(await loadHabits()).toEqual([mk({ id: 'a' })]);
  });
  it('simpan dengan id sama memperbarui', async () => {
    await saveHabit(mk({ id: 'a', name: 'Lama' }));
    await saveHabit(mk({ id: 'a', name: 'Baru' }));
    const all = await loadHabits();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('Baru');
  });
  it('hapus', async () => {
    await saveHabit(mk({ id: 'a' }));
    await saveHabit(mk({ id: 'b' }));
    await deleteHabit('a');
    expect((await loadHabits()).map((h) => h.id)).toEqual(['b']);
  });
  it('ganti semua dan hapus semua', async () => {
    await saveHabit(mk({ id: 'a' }));
    await replaceAll([mk({ id: 'x' }), mk({ id: 'y' })]);
    expect((await loadHabits()).map((h) => h.id)).toEqual(['x', 'y']);
    await clearAll();
    expect(await loadHabits()).toEqual([]);
  });
  it('kegagalan tulis mengembalikan pesan error, bukan melempar', async () => {
    const circular: Record<string, unknown> = { id: 'a' };
    circular.self = () => 1; // fungsi tidak bisa di-clone oleh IndexedDB
    const res = await saveHabit(circular as never);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toMatch(/^Penyimpanan di perangkat bermasalah/);
  });
});

describe('seed', () => {
  const makeFlag = (): FlagStore & { value: boolean } => {
    const f = { value: false, get: () => f.value, set: () => (f.value = true) };
    return f;
  };
  it('mengisi tiga kebiasaan contoh dan memasang flag', async () => {
    const flag = makeFlag();
    const { habits } = await seedIfEmpty(new Date(2026, 11, 7), flag);
    expect(habits.map((h) => h.name)).toEqual(['Belajar 30 menit', 'Olahraga ringan', 'Minum air']);
    expect(flag.value).toBe(true);
    expect(await loadHabits()).toHaveLength(3);
  });
  it('panggilan kedua tidak membuat data ganda', async () => {
    const flag = makeFlag();
    await seedIfEmpty(new Date(2026, 11, 7), flag);
    const second = await seedIfEmpty(new Date(2026, 11, 7), flag);
    expect(second.habits).toHaveLength(3);
    expect(await loadHabits()).toHaveLength(3);
  });
  it('setelah hapus semua, flag mencegah seed ulang', async () => {
    const flag = makeFlag();
    await seedIfEmpty(new Date(2026, 11, 7), flag);
    await clearAll();
    expect((await seedIfEmpty(new Date(2026, 11, 7), flag)).habits).toEqual([]);
  });
  it('data acuan: tanggal relatif terhadap hari ini', () => {
    const [belajar, , air] = buildSeed(new Date(2026, 11, 7));
    expect(Object.keys(belajar.done).sort()[0]).toBe('2026-11-28'); // offset 9
    expect(air.done['2026-12-06']).toBe(6); // offset 1
    expect(air.done['2026-12-04']).toBe(8); // offset 3
  });
});
