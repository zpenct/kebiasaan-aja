import { dkey, today } from '../domain/dates';
import { isSortMode, type SortMode } from '../domain/sort';
import type { Habit, Period } from '../domain/types';

const SORT_KEY = 'sortMode';

function loadSort(): SortMode {
  try {
    const v = localStorage.getItem(SORT_KEY);
    return isSortMode(v) ? v : 'manual';
  } catch {
    return 'manual';
  }
}

export function saveSort(mode: SortMode): void {
  state.sort = mode;
  try {
    localStorage.setItem(SORT_KEY, mode);
  } catch {
    /* penyimpanan diblokir: pilihan tetap berlaku sampai aplikasi ditutup */
  }
}

export const state = {
  habits: [] as Habit[],
  sel: dkey(today()),
  period: 'bulan' as Period,
  sort: loadSort(),
  /** mode atur urutan (seret) di Hari ini */
  reorder: false,
  /** menu urutan terbuka */
  sortMenu: false,
};

export function setHabits(habits: Habit[]): void {
  state.habits = habits;
}

export function upsertHabit(h: Habit): void {
  state.habits = state.habits.some((x) => x.id === h.id)
    ? state.habits.map((x) => (x.id === h.id ? h : x))
    : [...state.habits, h];
}

export function removeHabit(id: string): void {
  state.habits = state.habits.filter((x) => x.id !== id);
}
