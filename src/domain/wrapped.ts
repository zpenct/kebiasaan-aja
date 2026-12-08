import { dkey, parseKey } from './dates';
import { countDone, isDone, isDue, sumVal } from './habit';
import { periodKeys } from './stats';
import type { Habit, IconKey } from './types';

/** Minimal hari berbeda yang punya catatan selesai agar Wrapped ditawarkan (PRD 8.10). */
export const MIN_ACTIVE_DAYS = 14;
const MIN_CHAMPION_DUE = 14;
const MIN_MONTH_DUE = 7;
const MIN_CURRENT_MONTH_DAY = 15;
const COMEBACK_GAP = 14;
const COMEBACK_AFTER = 7;

export const WEEKDAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
/** Urutan Senin sampai Minggu, dipakai untuk seri dan tampilan. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export type PersonaKey =
  'maraton' | 'konsisten' | 'comeback' | 'sprinter' | 'akhirpekan' | 'pembangun';

export type Persona = { key: PersonaKey; name: string; line: string };

export const PERSONAS: Record<PersonaKey, Persona> = {
  maraton: {
    key: 'maraton',
    name: 'Si Maraton',
    line: 'Napasmu panjang. Satu rangkaian yang tidak mau putus.',
  },
  konsisten: {
    key: 'konsisten',
    name: 'Si Konsisten',
    line: 'Hari demi hari, kamu datang. Ritmemu stabil.',
  },
  comeback: {
    key: 'comeback',
    name: 'Si Comeback',
    line: 'Kamu pernah berhenti, lalu kembali dan bertahan. Itu yang paling sulit.',
  },
  sprinter: {
    key: 'sprinter',
    name: 'Si Sprinter',
    line: 'Saat kamu fokus, hasilnya luar biasa. Tinggal diperpanjang napasnya.',
  },
  akhirpekan: {
    key: 'akhirpekan',
    name: 'Pejuang Akhir Pekan',
    line: 'Akhir pekan adalah waktumu. Hari kerja tinggal menyusul.',
  },
  pembangun: {
    key: 'pembangun',
    name: 'Si Pembangun',
    line: 'Fondasinya sudah ada. Tahun depan tinggal ditumpuk.',
  },
};

export type Run = { n: number; start: string; end: string };

export type WrappedData = {
  year: number;
  hariAktif: number;
  selesai: number;
  kesempatan: number;
  skor: number;
  juara: {
    name: string;
    icon: IconKey;
    color: string;
    hit: number;
    due: number;
    rate: number;
  } | null;
  streakTerbaik: (Run & { name: string }) | null;
  /** Skor gabungan per bulan, null bila belum cukup hari dijadwalkan. */
  bulan: (number | null)[];
  bulanTerbaik: { month: number; rate: number } | null;
  bulanTerlemah: { month: number; rate: number } | null;
  /** Jumlah catatan selesai per hari dalam minggu (indeks 0 = Minggu). */
  perHari: number[];
  hariFavorit: { day: number; count: number } | null;
  totalTerukur: { name: string; unit: string; total: number } | null;
  comeback: { gap: number } | null;
  persona: Persona;
};

/** Tahun Wrapped bila hari ini bulan Desember, selain itu null (PRD 8.10). */
export function wrappedYear(todayDate: Date): number | null {
  return todayDate.getMonth() === 11 ? todayDate.getFullYear() : null;
}

function yearKeys(todayDate: Date): string[] {
  return periodKeys('tahun', todayDate);
}

/** Kunci catatan paling awal sebuah kebiasaan, atau null. */
function firstKey(h: Habit): string | null {
  let min: string | null = null;
  for (const k in h.done) if (!min || k < min) min = k;
  return min;
}

/** Kunci tahun ini mulai dari catatan pertama kebiasaan (kesempatan Wrapped). */
function habitKeys(h: Habit, keys: string[]): string[] {
  const f = firstKey(h);
  return f ? keys.filter((k) => k >= f) : [];
}

export function activeDayKeys(habits: Habit[], keys: string[]): string[] {
  const set = new Set(keys);
  const out = new Set<string>();
  for (const h of habits) {
    for (const k of Object.keys(h.done)) if (set.has(k) && isDone(h, k)) out.add(k);
  }
  return [...out].sort();
}

/** Apakah Wrapped ditawarkan hari ini (Desember dan data cukup). */
export function wrappedAvailable(habits: Habit[], todayDate: Date): boolean {
  if (wrappedYear(todayDate) === null) return false;
  return activeDayKeys(habits, yearKeys(todayDate)).length >= MIN_ACTIVE_DAYS;
}

/** Streak terpanjang satu kebiasaan dalam rentang kunci, dengan tanggal awal dan akhir. */
export function bestRun(h: Habit, keys: string[]): Run | null {
  let best: Run | null = null;
  let run = 0;
  let start = '';
  for (const k of keys) {
    if (!isDue(h, k)) continue;
    if (isDone(h, k)) {
      if (run === 0) start = k;
      run++;
      if (!best || run > best.n) best = { n: run, start, end: k };
    } else run = 0;
  }
  return best;
}

function daysBetween(a: string, b: string): number {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86_400_000);
}

/** Jeda terpanjang antar hari aktif berurutan yang disusul minimal 7 hari aktif. */
export function findComeback(activeKeys: string[]): { gap: number } | null {
  let best = 0;
  for (let i = 1; i < activeKeys.length; i++) {
    const gap = daysBetween(activeKeys[i - 1], activeKeys[i]) - 1;
    const after = activeKeys.length - i;
    if (gap >= COMEBACK_GAP && after >= COMEBACK_AFTER && gap > best) best = gap;
  }
  return best ? { gap: best } : null;
}

export function pickPersona(m: {
  streak: number;
  skor: number;
  comeback: boolean;
  bulanTerbaik: number;
  akhirPekan: number;
}): Persona {
  if (m.streak >= 30) return PERSONAS.maraton;
  if (m.skor >= 75) return PERSONAS.konsisten;
  if (m.comeback) return PERSONAS.comeback;
  if (m.bulanTerbaik >= 85 && m.skor < 60) return PERSONAS.sprinter;
  if (m.akhirPekan >= 0.4) return PERSONAS.akhirpekan;
  return PERSONAS.pembangun;
}

/** Hitung seluruh ukuran Wrapped (PRD 8.10). `habits` sudah termasuk yang diarsipkan. */
export function computeWrapped(habits: Habit[], todayDate: Date): WrappedData {
  const todayKey = dkey(todayDate);
  const year = todayDate.getFullYear();
  const keys = yearKeys(todayDate);
  const scoped = habits.map((h) => ({ h, hk: habitKeys(h, keys) }));

  let selesai = 0;
  let kesempatan = 0;
  const perHari = [0, 0, 0, 0, 0, 0, 0];
  const bulanDue = new Array<number>(12).fill(0);
  const bulanHit = new Array<number>(12).fill(0);
  let juara: WrappedData['juara'] = null;
  let juaraRanked: { rate: number; hit: number; qualified: boolean } | null = null;
  let streakTerbaik: WrappedData['streakTerbaik'] = null;
  let totalTerukur: WrappedData['totalTerukur'] = null;

  for (const { h, hk } of scoped) {
    let due = 0;
    let hit = 0;
    for (const k of hk) {
      if (k > todayKey) continue;
      const mi = Number(k.slice(5, 7)) - 1;
      if (isDue(h, k)) {
        due++;
        bulanDue[mi]++;
        if (isDone(h, k)) {
          hit++;
          bulanHit[mi]++;
        }
      }
      if (isDone(h, k)) perHari[parseKey(k).getDay()]++;
    }
    selesai += hit;
    kesempatan += due;

    const doneCount = countDone(h, hk, todayKey);
    const rate = due ? Math.round((hit / due) * 100) : 0;
    const cand = { rate, hit: doneCount, qualified: due >= MIN_CHAMPION_DUE };
    const better =
      !juaraRanked ||
      (cand.qualified && !juaraRanked.qualified) ||
      (cand.qualified === juaraRanked.qualified &&
        (cand.qualified
          ? cand.rate > juaraRanked.rate ||
            (cand.rate === juaraRanked.rate && cand.hit > juaraRanked.hit)
          : cand.hit > juaraRanked.hit));
    if (hit > 0 && better) {
      juaraRanked = cand;
      juara = {
        name: h.name,
        icon: h.icon ?? 'check',
        color: h.color,
        hit,
        due,
        rate,
      };
    }

    const run = bestRun(h, hk);
    if (run && (!streakTerbaik || run.n > streakTerbaik.n)) {
      streakTerbaik = { ...run, name: h.name };
    }

    if (h.type === 'num') {
      const total = sumVal(h, hk, todayKey);
      if (total > 0 && (!totalTerukur || total > totalTerukur.total)) {
        totalTerukur = { name: h.name, unit: h.unit ?? '', total };
      }
    }
  }

  // Bulan berjalan baru dihitung bila sudah tanggal 15 atau lebih (bulan separuh jadi tidak adil)
  const curMonth = todayDate.getMonth();
  const monthOk = (i: number): boolean =>
    bulanDue[i] >= MIN_MONTH_DUE && (i < curMonth || todayDate.getDate() >= MIN_CURRENT_MONTH_DAY);
  const bulan = bulanDue.map((d, i) => (monthOk(i) ? Math.round((bulanHit[i] / d) * 100) : null));
  let bulanTerbaik: WrappedData['bulanTerbaik'] = null;
  let bulanTerlemah: WrappedData['bulanTerlemah'] = null;
  for (let month = 0; month < 12; month++) {
    const r = bulan[month];
    if (r !== null && (!bulanTerbaik || r > bulanTerbaik.rate)) bulanTerbaik = { month, rate: r };
  }
  if (bulan.filter((r) => r !== null).length > 1) {
    for (let month = 0; month < 12; month++) {
      const r = bulan[month];
      if (r !== null && (!bulanTerlemah || r < bulanTerlemah.rate)) {
        bulanTerlemah = { month, rate: r };
      }
    }
  }

  let hariFavorit: WrappedData['hariFavorit'] = null;
  for (const d of WEEK_ORDER) {
    if (perHari[d] > 0 && (!hariFavorit || perHari[d] > hariFavorit.count)) {
      hariFavorit = { day: d, count: perHari[d] };
    }
  }

  const active = activeDayKeys(habits, keys);
  const comeback = findComeback(active);
  const skor = kesempatan ? Math.round((selesai / kesempatan) * 100) : 0;
  const totalPerHari = perHari.reduce((a, b) => a + b, 0);
  const akhirPekan = totalPerHari ? (perHari[0] + perHari[6]) / totalPerHari : 0;

  return {
    year,
    hariAktif: active.length,
    selesai,
    kesempatan,
    skor,
    juara,
    streakTerbaik,
    bulan,
    bulanTerbaik,
    bulanTerlemah,
    perHari,
    hariFavorit,
    totalTerukur,
    comeback,
    persona: pickPersona({
      streak: streakTerbaik?.n ?? 0,
      skor,
      comeback: !!comeback,
      bulanTerbaik: bulanTerbaik?.rate ?? 0,
      akhirPekan,
    }),
  };
}
