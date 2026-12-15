import { ICON_KEYS, NAME_MAX, PALETTE, UNIT_MAX } from './constants';
import type { DoneValue, Habit, IconKey, Store } from './types';

const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function parseHabit(raw: unknown): Habit | null {
  if (!isObj(raw)) return null;
  const { id, name, days, done } = raw;
  if (typeof id !== 'string' || !id) return null;
  if (typeof name !== 'string' || !name.trim()) return null;
  if (!Array.isArray(days) || !days.length) return null;
  if (!days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) return null;
  if (!isObj(done)) return null;

  const type = raw.type ?? 'yes';
  if (type !== 'yes' && type !== 'num') return null;

  const doneOut: Record<string, DoneValue> = {};
  for (const [k, v] of Object.entries(done)) {
    if (!KEY_RE.test(k)) return null;
    if (v === true) doneOut[k] = true;
    else if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      if (v > 0) doneOut[k] = v; // nilai 0 = tidak ada entri
    } else if (v !== false) return null;
  }

  const habit: Habit = {
    id,
    name: name.trim().slice(0, NAME_MAX),
    icon: ICON_KEYS.includes(raw.icon as IconKey) ? (raw.icon as IconKey) : 'check',
    color: typeof raw.color === 'string' && COLOR_RE.test(raw.color) ? raw.color : PALETTE[0],
    time: typeof raw.time === 'string' && TIME_RE.test(raw.time) ? raw.time : '',
    days: [...new Set(days as number[])].sort((a, b) => a - b),
    type,
    done: doneOut,
  };

  if (type === 'num') {
    const { target, targetType, unit } = raw;
    if (typeof target !== 'number' || !Number.isFinite(target) || target <= 0) return null;
    const tt = targetType ?? 'min';
    if (tt !== 'min' && tt !== 'max') return null;
    habit.target = target;
    habit.targetType = tt;
    habit.unit = typeof unit === 'string' ? unit.slice(0, UNIT_MAX) : '';
  }

  if (typeof raw.order === 'number' && Number.isFinite(raw.order)) habit.order = raw.order;

  if (raw.archivedAt !== undefined) {
    if (typeof raw.archivedAt !== 'string' || !KEY_RE.test(raw.archivedAt)) return null;
    habit.archivedAt = raw.archivedAt;
  }
  return habit;
}

/** Validasi impor. Mengembalikan null untuk data tidak valid, tanpa melempar error. */
export function parseStore(json: string): Store | null {
  let obj: unknown;
  try {
    obj = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isObj(obj) || obj.schemaVersion !== 1 || !Array.isArray(obj.habits)) return null;
  const habits: Habit[] = [];
  const seen = new Set<string>();
  for (const raw of obj.habits) {
    const h = parseHabit(raw);
    if (!h || seen.has(h.id)) return null;
    seen.add(h.id);
    habits.push(h);
  }
  return { schemaVersion: 1, habits };
}

/** Urutan field dan kunci `done` yang tetap, agar ekspor selalu menghasilkan teks yang sama. */
function canonical(h: Habit): Habit {
  const done: Habit['done'] = {};
  for (const k of Object.keys(h.done).sort()) done[k] = h.done[k];
  const out: Habit = { id: h.id, name: h.name, color: h.color, time: h.time, days: h.days, done };
  if (h.icon !== undefined) out.icon = h.icon;
  if (h.type !== undefined) out.type = h.type;
  if (h.unit !== undefined) out.unit = h.unit;
  if (h.target !== undefined) out.target = h.target;
  if (h.targetType !== undefined) out.targetType = h.targetType;
  if (h.archivedAt !== undefined) out.archivedAt = h.archivedAt;
  return out;
}

export function exportStore(habits: Habit[]): string {
  const store: Store = { schemaVersion: 1, habits: habits.map(canonical) };
  return JSON.stringify(store, null, 2);
}
