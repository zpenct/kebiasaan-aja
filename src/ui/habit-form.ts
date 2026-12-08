import {
  DAY_LABELS,
  ICON_KEYS,
  ICON_LABEL,
  NAME_MAX,
  PALETTE,
  UNIT_MAX,
} from '../domain/constants';
import type { HabitType, IconKey, TargetType } from '../domain/types';

export type FormValues = {
  name: string;
  color: string;
  icon: IconKey;
  type: HabitType;
  unit: string;
  target: string;
  targetType: TargetType;
  days: number[];
  time: string;
};

export type ValidHabitInput = {
  name: string;
  color: string;
  icon: IconKey;
  type: HabitType;
  time: string;
  days: number[];
  unit?: string;
  target?: number;
  targetType?: TargetType;
};

export type HabitFormOptions = {
  mode: 'add' | 'edit';
  /** Awalan id elemen, agar form Tambah dan Ubah tidak bentrok. */
  prefix: string;
  submitLabel: string;
  /** Catatan kecil tepat di atas tombol simpan. */
  noteBeforeSubmit?: string;
  onSubmit: (v: ValidHabitInput) => void;
};

export type HabitForm = {
  setValues(v: Partial<FormValues>): void;
  /** Kosongkan nama, satuan, dan target. Pilihan chip tetap. */
  clearFields(): void;
  getValues(): FormValues;
};

export function defaultValues(): FormValues {
  return {
    name: '',
    color: PALETTE[0],
    icon: 'check',
    type: 'yes',
    unit: '',
    target: '',
    targetType: 'min',
    days: [0, 1, 2, 3, 4, 5, 6],
    time: '07:00',
  };
}

const esc = (s: string): string => s.replace(/"/g, '&quot;');

export function createHabitForm(form: HTMLFormElement, opts: HabitFormOptions): HabitForm {
  const p = opts.prefix;
  const id = (s: string): string => `${p}-${s}`;
  const edit = opts.mode === 'edit';
  let v = defaultValues();

  form.noValidate = true;
  form.innerHTML = `
    <div class="field">
      <label for="${id('name')}">Nama kebiasaan</label>
      <input type="text" id="${id('name')}" maxlength="${NAME_MAX}" placeholder="Misalnya: Membaca 10 halaman" autocomplete="off">
      <p class="err" id="${id('name-err')}" role="alert"></p>
    </div>
    <div class="field">
      <span class="label">Warna</span>
      <div class="chips" id="${id('colors')}" role="group" aria-label="Warna kebiasaan"></div>
    </div>
    <div class="field">
      <span class="label">Ikon</span>
      <div class="chips" id="${id('icons')}" role="group" aria-label="Ikon kebiasaan"></div>
    </div>
    <div class="field">
      <span class="label">Jenis kebiasaan</span>
      <div class="chips" id="${id('type')}" role="group" aria-label="Jenis kebiasaan"></div>
      ${edit ? '<p class="hint">Jenis tidak bisa diubah setelah kebiasaan dibuat.</p>' : ''}
    </div>
    <div id="${id('num')}" hidden>
      <div class="field">
        <label for="${id('unit')}">Satuan</label>
        <input type="text" id="${id('unit')}" maxlength="${UNIT_MAX}" placeholder="Misalnya: halaman, km, gelas" autocomplete="off">
      </div>
      <div class="field">
        <label for="${id('target')}">Target per hari</label>
        <input type="number" id="${id('target')}" min="0" step="any" inputmode="decimal" placeholder="Misalnya: 15">
        <p class="err lazy" id="${id('target-err')}" role="alert"></p>
      </div>
      <div class="field">
        <span class="label">Aturan target</span>
        <div class="chips" id="${id('ttype')}" role="group" aria-label="Aturan target"></div>
      </div>
    </div>
    <div class="field">
      <span class="label">Diulang pada</span>
      <div class="chips" id="${id('days')}" role="group" aria-label="Hari pengulangan"></div>
      <p class="err lazy" id="${id('days-err')}" role="alert"></p>
    </div>
    <div class="field">
      <label for="${id('time')}">Pengingat</label>
      <input type="time" id="${id('time')}" value="07:00">
    </div>
    ${opts.noteBeforeSubmit ? `<p class="note">${opts.noteBeforeSubmit}</p>` : ''}
    <button class="btn" type="submit">${opts.submitLabel}</button>
  `;

  const q = <T extends HTMLElement>(s: string): T => form.querySelector<T>(`#${id(s)}`)!;
  const nameEl = q<HTMLInputElement>('name');
  const unitEl = q<HTMLInputElement>('unit');
  const targetEl = q<HTMLInputElement>('target');
  const timeEl = q<HTMLInputElement>('time');

  const chip = (
    attr: string,
    val: string,
    label: string,
    pressed: boolean,
    disabled = false,
  ): string =>
    `<button type="button" class="chip" data-${attr}="${esc(val)}" aria-pressed="${pressed}"${disabled ? ' disabled' : ''}>${label}</button>`;

  function renderChips(): void {
    q('colors').innerHTML = PALETTE.map(
      (c) =>
        `<button type="button" class="swatch" data-color="${c}" style="--c:${c}" aria-pressed="${c === v.color}" aria-label="Warna ${c}"></button>`,
    ).join('');
    q('icons').innerHTML = ICON_KEYS.map((k) => chip('icon', k, ICON_LABEL[k], v.icon === k)).join(
      '',
    );
    q('type').innerHTML = (
      [
        ['yes', 'Ya / Tidak'],
        ['num', 'Terukur'],
      ] as const
    )
      .map(([k, l]) => chip('type', k, l, v.type === k, edit))
      .join('');
    q('ttype').innerHTML = (
      [
        ['min', 'Minimal'],
        ['max', 'Maksimal'],
      ] as const
    )
      .map(([k, l]) => chip('ttype', k, l, v.targetType === k))
      .join('');
    q('days').innerHTML = DAY_LABELS.map((d, i) =>
      chip('day', String(i), d, v.days.includes(i)),
    ).join('');
    q('num').hidden = v.type !== 'num';
  }

  function clearErrors(): void {
    for (const s of ['name-err', 'target-err', 'days-err']) q(s).textContent = '';
  }

  function readInputs(): void {
    v.name = nameEl.value;
    v.unit = unitEl.value;
    v.target = targetEl.value;
    v.time = timeEl.value;
  }

  function writeInputs(): void {
    nameEl.value = v.name;
    unitEl.value = v.unit;
    targetEl.value = v.target;
    timeEl.value = v.time;
  }

  form.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const btn = t.closest<HTMLButtonElement>(
      'button[data-color],button[data-icon],button[data-type],button[data-ttype],button[data-day]',
    );
    if (!btn || btn.disabled) return;
    readInputs();
    const d = btn.dataset;
    const attr = (['color', 'icon', 'type', 'ttype', 'day'] as const).find(
      (a) => d[a] !== undefined,
    )!;
    const val = d[attr]!;
    if (attr === 'color') v.color = val;
    else if (attr === 'icon') v.icon = val as IconKey;
    else if (attr === 'type') v.type = val as HabitType;
    else if (attr === 'ttype') v.targetType = val as TargetType;
    else {
      const i = Number(val);
      v.days = v.days.includes(i)
        ? v.days.filter((x) => x !== i)
        : [...v.days, i].sort((a, b) => a - b);
    }
    renderChips();
    form.querySelector<HTMLElement>(`[data-${attr}="${val}"]`)?.focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    readInputs();
    clearErrors();
    const name = v.name.trim();
    if (!name) {
      q('name-err').textContent = 'Nama kebiasaan belum diisi.';
      nameEl.focus();
      return;
    }
    if (!v.days.length) {
      q('days-err').textContent = 'Pilih minimal satu hari.';
      return;
    }
    const out: ValidHabitInput = {
      name,
      color: v.color,
      icon: v.icon,
      type: v.type,
      time: v.time,
      days: [...v.days],
    };
    if (v.type === 'num') {
      const target = Number(v.target);
      if (!(target > 0)) {
        q('target-err').textContent = 'Isi target yang lebih dari 0.';
        targetEl.focus();
        return;
      }
      out.target = target;
      out.unit = v.unit.trim();
      out.targetType = v.targetType;
    }
    opts.onSubmit(out);
  });

  renderChips();
  writeInputs();

  return {
    setValues(next) {
      v = { ...v, ...next, days: next.days ? [...next.days] : v.days };
      clearErrors();
      writeInputs();
      renderChips();
    },
    clearFields() {
      v = { ...v, name: '', unit: '', target: '' };
      clearErrors();
      writeInputs();
    },
    getValues() {
      readInputs();
      return { ...v, days: [...v.days] };
    },
  };
}
