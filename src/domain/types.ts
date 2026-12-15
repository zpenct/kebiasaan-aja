export type IconKey = 'check' | 'gym' | 'book' | 'code' | 'drop' | 'run';
export type HabitType = 'yes' | 'num';
export type TargetType = 'min' | 'max';
export type DoneValue = true | number;
export type Period = 'minggu' | 'bulan' | 'tahun' | 'semua';

export type Habit = {
  id: string; // 'h' + timestamp, unik
  name: string; // 1..60 karakter
  icon?: IconKey; // default 'check'
  color: string; // salah satu dari 6 warna palet
  time: string; // 'HH:mm' atau '' (tanpa pengingat)
  days: number[]; // 0 = Min ... 6 = Sab. Minimal 1 hari
  type?: HabitType; // default 'yes'
  unit?: string; // hanya untuk 'num', maks 16 karakter
  target?: number; // hanya untuk 'num', > 0
  targetType?: TargetType; // hanya untuk 'num'
  done: Record<string, DoneValue>; // kunci 'YYYY-MM-DD' tanggal lokal
  order?: number; // urutan manual (kecil di atas). Kosong = ikut urutan data
  archivedAt?: string; // 'YYYY-MM-DD' saat diarsipkan. Kosong = aktif
};

export type Store = {
  schemaVersion: 1;
  habits: Habit[];
};
