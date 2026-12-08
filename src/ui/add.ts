import { PALETTE } from '../domain/constants';
import type { Habit } from '../domain/types';
import { persistHabit } from './actions';
import { $ } from './dom';
import { createHabitForm } from './habit-form';
import { showView } from './router';
import { upsertHabit } from './state';

export function initAdd(): void {
  const form = createHabitForm($<HTMLFormElement>('#addForm'), {
    mode: 'add',
    prefix: 'add',
    submitLabel: 'Simpan kebiasaan',
    onSubmit: (v) => {
      const habit: Habit = {
        id: `h${Date.now()}`,
        name: v.name,
        icon: v.icon,
        type: v.type,
        color: PALETTE.includes(v.color as (typeof PALETTE)[number]) ? v.color : PALETTE[0],
        time: v.time,
        days: v.days,
        done: {},
      };
      if (v.type === 'num') {
        habit.target = v.target;
        habit.unit = v.unit;
        habit.targetType = v.targetType;
      }
      upsertHabit(habit);
      void persistHabit(habit);
      form.clearFields();
      showView('today');
    },
  });
}
