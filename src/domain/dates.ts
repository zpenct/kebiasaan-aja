const pad = (n: number): string => String(n).padStart(2, '0');

/** Kunci tanggal lokal 'YYYY-MM-DD'. Jangan pakai toISOString (UTC). */
export function dkey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Hari ini, jam 00:00 lokal. */
export function today(): Date {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

/** Semua kunci tanggal dalam bulan dari `first` (tanggal 1 atau tanggal mana pun di bulan itu). */
export function monthKeys(first: Date): string[] {
  const y = first.getFullYear();
  const m = first.getMonth();
  const n = new Date(y, m + 1, 0).getDate();
  const out: string[] = [];
  for (let d = 1; d <= n; d++) out.push(dkey(new Date(y, m, d)));
  return out;
}
