import { dkey, today } from '../domain/dates';
import type { Habit, Period } from '../domain/types';

export const state = {
  habits: [] as Habit[],
  sel: dkey(today()),
  period: 'bulan' as Period,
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
