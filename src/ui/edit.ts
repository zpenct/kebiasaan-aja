import { applyEdit, archiveHabit } from '../domain/habit';
import { today } from '../domain/dates';
import type { Habit } from '../domain/types';
import { persistHabit } from './actions';
import { $, bindEscape } from './dom';
import { createHabitForm, type HabitForm } from './habit-form';
import { refresh } from './router';
import { state, upsertHabit } from './state';

let form: HabitForm;
let editing: Habit | null = null;
let opener: HTMLElement | null = null;

const sheet = (): HTMLElement => $('#editSheet');

function close(): void {
  sheet().hidden = true;
  editing = null;
  if (opener && document.contains(opener)) opener.focus();
  opener = null;
}

export function openEdit(id: string, from?: HTMLElement): void {
  const h = state.habits.find((x) => x.id === id);
  if (!h) return;
  editing = h;
  opener = from ?? null;
  form.setValues({
    name: h.name,
    color: h.color,
    icon: h.icon ?? 'check',
    type: h.type ?? 'yes',
    unit: h.unit ?? '',
    target: h.target !== undefined ? String(h.target) : '',
    targetType: h.targetType ?? 'min',
    days: h.days,
    time: h.time,
  });
  sheet().hidden = false;
  sheet().scrollTop = 0;
  $('#editClose').focus();
}

export function initEdit(): void {
  form = createHabitForm($<HTMLFormElement>('#editForm'), {
    mode: 'edit',
    prefix: 'edit',
    submitLabel: 'Simpan perubahan',
    noteBeforeSubmit: 'Perubahan jadwal dan target berlaku juga untuk riwayat sebelumnya.',
    onSubmit: (v) => {
      if (!editing) return;
      const next = applyEdit(editing, {
        name: v.name,
        color: v.color,
        icon: v.icon,
        time: v.time,
        days: v.days,
        unit: v.unit,
        target: v.target,
        targetType: v.targetType,
      });
      upsertHabit(next);
      void persistHabit(next);
      close();
      refresh();
    },
  });

  $('#editClose').addEventListener('click', close);
  $('#archiveBtn').addEventListener('click', () => {
    if (!editing) return;
    const next = archiveHabit(editing, today());
    upsertHabit(next);
    void persistHabit(next);
    opener = null;
    close();
    refresh();
  });
  bindEscape(() => !sheet().hidden, close);
}
