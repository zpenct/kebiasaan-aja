import type { IconKey } from './types';

export const PALETTE = ['#2F7D5B', '#3F6FB5', '#B8692A', '#8A4FB0', '#C0405A', '#2E8C8C'] as const;

export const ICON_LABEL: Record<IconKey, string> = {
  check: 'Umum',
  gym: 'Latihan',
  book: 'Belajar',
  code: 'Coding',
  drop: 'Air',
  run: 'Lari',
};

export const ICON_PATH: Record<IconKey, string> = {
  check: 'M5 12l5 5 9-10',
  gym: 'M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12',
  book: 'M4 4h7v16H4zM13 4h7v16h-7z',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  run: 'M13 4a2 2 0 1 0 .01 0M7 21l3-5 3 2 2-4 3 1M9 12l3-3 4 2',
};

export const ICON_KEYS = Object.keys(ICON_LABEL) as IconKey[];

/** 0 = Minggu ... 6 = Sabtu */
export const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;
export const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export const NAME_MAX = 60;
export const UNIT_MAX = 16;
