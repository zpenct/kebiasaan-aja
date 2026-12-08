import { dkey, addDays } from '../../src/domain/dates';
import type { Habit } from '../../src/domain/types';

export function mk(p: Partial<Habit> = {}): Habit {
  return {
    id: 'h1',
    name: 'Tes',
    icon: 'check',
    color: '#2F7D5B',
    time: '07:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    type: 'yes',
    done: {},
    ...p,
  };
}

/** Isi done ya/tidak dengan offset hari yang lalu dari `today`. */
export function yesDone(today: Date, offs: number[]): Habit['done'] {
  return Object.fromEntries(offs.map((o) => [dkey(addDays(today, -o)), true as const]));
}
