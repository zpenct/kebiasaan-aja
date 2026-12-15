import { DAY_LABELS } from '../domain/constants';
import { addDays, dkey, today } from '../domain/dates';
import { activeHabits, isDone, isDue } from '../domain/habit';
import { badgeFor } from '../domain/badge';
import { bestStreak, streak } from '../domain/streak';
import type { Habit } from '../domain/types';
import { reorder } from '../domain/sort';
import { persistHabit } from './actions';
import { badgeSvg } from './badge-art';
import { $, CHECK_SVG, esc, restoreFocus } from './dom';
import { openEdit } from './edit';
import { icon } from './icons';
import { sortBar, sorted } from './sort';
import { refresh } from './router';
import { renderReminder } from './reminder';
import { state, upsertHabit } from './state';
import { renderWrappedCta } from './wrapped';

const longDate = (d: Date): string =>
  d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

function renderWeek(): void {
  const t = today();
  let html = '';
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i);
    const k = dkey(d);
    html +=
      `<button class="day" type="button" data-key="${k}" aria-pressed="${k === state.sel}" ` +
      `title="${longDate(d)}"><span>${DAY_LABELS[d.getDay()]}</span><strong>${d.getDate()}</strong></button>`;
  }
  $('#week').innerHTML = html;
}

function metaText(h: Habit, scheduled: boolean): string {
  const parts: string[] = [];
  parts.push(
    scheduled ? (h.time ? `Pengingat ${h.time}` : 'Tanpa pengingat') : 'Tidak dijadwalkan',
  );
  if (h.type === 'num') {
    const unit = h.unit ? ` ${h.unit}` : '';
    parts.push(`${h.targetType === 'max' ? 'Maks' : 'Min'} ${h.target}${unit} per hari`);
  }
  parts.push(`Streak ${streak(h, today())} hari`);
  return parts.join(' · ');
}

function renderRow(h: Habit): string {
  const k = state.sel;
  const scheduled = isDue(h, k);
  const v = h.done[k];
  const name = esc(h.name);
  let control = '';
  if (state.reorder) {
    control =
      `<button class="grip" type="button" data-grip="${h.id}" ` +
      `aria-label="Geser: ${name}. Panah atas atau bawah untuk memindahkan">${icon('grip', 22)}</button>`;
  } else if (scheduled) {
    if (h.type === 'num') {
      control =
        `<div class="numctl">` +
        `<button class="step" type="button" data-step="-1" data-id="${h.id}" aria-label="Kurangi: ${name}">−</button>` +
        `<input type="number" inputmode="decimal" min="0" step="any" data-val="${h.id}" ` +
        `value="${typeof v === 'number' ? v : ''}" placeholder="0" aria-label="Nilai ${name} untuk tanggal ini">` +
        `<button class="step" type="button" data-step="1" data-id="${h.id}" aria-label="Tambah: ${name}">+</button>` +
        `</div>`;
    } else {
      const checked = isDone(h, k);
      control =
        `<button class="check" type="button" data-check="${h.id}" aria-pressed="${checked}" ` +
        `aria-label="${checked ? 'Batalkan' : 'Tandai selesai'}: ${name}">${checked ? CHECK_SVG : ''}</button>`;
    }
  }
  const badge = badgeFor(bestStreak(h, today()));
  const mini =
    badge.level >= 2
      ? `<span class="bd-mini">${badgeSvg(badge.level, 16)}<span class="sr-only"> (level ${badge.name})</span></span>`
      : '';
  return (
    `<li class="row${scheduled ? '' : ' off'}" style="--c:${h.color}" data-id="${h.id}">` +
    `<span class="tick" aria-hidden="true"></span>` +
    `<button class="row-info" type="button" data-edit="${h.id}">` +
    `<span class="sr-only">Ubah kebiasaan: </span><span class="name">${name}${mini}</span><span class="meta">${metaText(h, scheduled)}</span></button>` +
    `${control}</li>`
  );
}

export function renderToday(): void {
  renderReminder();
  renderWrappedCta();
  renderWeek();
  const habits = sorted(activeHabits(state.habits));
  if (activeHabits(state.habits).length < 2) state.reorder = false;
  $('#todayBar').innerHTML = activeHabits(state.habits).length > 1 ? sortBar(true) : '';
  const due = habits.filter((h) => isDue(h, state.sel));
  const doneCount = due.filter((h) => isDone(h, state.sel)).length;
  const total = due.length;

  $('#sumCount').textContent = `${doneCount}/${total}`;
  $('#sumText').textContent =
    total === 0
      ? 'Tidak ada kebiasaan terjadwal hari ini.'
      : doneCount === total
        ? 'Semua kebiasaan selesai.'
        : `Tinggal ${total - doneCount} lagi.`;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  $('#sumBar').style.setProperty('--p', `${pct}%`);
  const prog = $('#sumProgress');
  prog.setAttribute('aria-valuenow', String(pct));
  prog.setAttribute('aria-valuemin', '0');
  prog.setAttribute('aria-valuemax', '100');

  const list = $('#todayList');
  if (!habits.length) {
    list.innerHTML =
      '<li class="empty" style="padding: 16px 0">Belum ada kebiasaan. Ketuk Tambah untuk membuat yang pertama.</li>';
    return;
  }
  list.classList.toggle('reordering', state.reorder);
  list.innerHTML = habits.map(renderRow).join('');
}

// ---------- atur urutan: seret atau panah ----------

/** Animasi halus saat baris berpindah (FLIP). */
function flip(list: HTMLElement, change: () => void): void {
  const rows = [...list.children] as HTMLElement[];
  const before = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));
  change();
  for (const r of rows) {
    const dy = before.get(r)! - r.getBoundingClientRect().top;
    if (!dy || r.classList.contains('dragging')) continue;
    r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
      duration: 180,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
  }
}

/** Simpan berurutan agar pemindahan cepat beruntun tidak saling menimpa. */
let saveChain: Promise<unknown> = Promise.resolve();

async function commitOrder(id: string, index: number): Promise<void> {
  const current = sorted(activeHabits(state.habits));
  const changed = reorder(current, id, index);
  for (const h of changed) upsertHabit(h);
  refresh();
  restoreFocus(`[data-grip="${id}"]`);
  saveChain = saveChain.then(async () => {
    for (const h of changed) await persistHabit(h);
  });
  await saveChain;
}

function initReorder(): void {
  const list = $('#todayList');
  let drag: { id: string; li: HTMLElement; grip: HTMLElement } | null = null;

  list.addEventListener('pointerdown', (e) => {
    const grip = (e.target as HTMLElement).closest<HTMLElement>('[data-grip]');
    if (!grip || !state.reorder) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const li = grip.closest<HTMLElement>('li')!;
    li.classList.add('dragging');
    drag = { id: grip.dataset.grip!, li, grip };
  });
  list.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const others = ([...list.children] as HTMLElement[]).filter((r) => r !== drag!.li);
    const next = others.find((r) => {
      const b = r.getBoundingClientRect();
      return e.clientY < b.top + b.height / 2;
    });
    if ((next ?? null) === drag.li.nextElementSibling) return;
    flip(list, () => list.insertBefore(drag!.li, next ?? null));
  });
  const end = (): void => {
    if (!drag) return;
    const { id, li } = drag;
    drag = null;
    li.classList.remove('dragging');
    const index = ([...list.children] as HTMLElement[]).indexOf(li);
    void commitOrder(id, index);
  };
  list.addEventListener('pointerup', end);
  list.addEventListener('pointercancel', end);

  list.addEventListener('keydown', (e) => {
    const grip = (e.target as HTMLElement).closest<HTMLElement>('[data-grip]');
    if (!grip || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const id = grip.dataset.grip!;
    const index = sorted(activeHabits(state.habits)).findIndex((h) => h.id === id);
    void commitOrder(id, index + (e.key === 'ArrowUp' ? -1 : 1));
  });
}

/** Ubah entri `done` untuk tanggal terpilih, simpan, dan render ulang. */
async function setEntry(h: Habit, value: number | true | null): Promise<void> {
  const done = { ...h.done };
  if (value === null || value === 0) delete done[state.sel];
  else done[state.sel] = value;
  const next = { ...h, done };
  upsertHabit(next);
  refresh();
  await persistHabit(next);
}

export function initToday(): void {
  initReorder();
  $('#week').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-key]');
    if (!b) return;
    state.sel = b.dataset.key!;
    renderToday();
    restoreFocus(`.day[data-key="${state.sel}"]`);
  });

  $('#todayList').addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const find = (id: string | undefined): Habit | undefined =>
      state.habits.find((x) => x.id === id);

    const edit = target.closest<HTMLButtonElement>('button[data-edit]');
    if (edit) {
      const h = find(edit.dataset.edit);
      if (h) openEdit(h.id, edit);
      return;
    }
    const chk = target.closest<HTMLButtonElement>('button[data-check]');
    if (chk) {
      const h = find(chk.dataset.check);
      if (!h) return;
      const turningOn = !h.done[state.sel];
      void setEntry(h, turningOn ? true : null).then(() => {
        restoreFocus(`[data-check="${h.id}"]`);
        if (turningOn) {
          document.querySelector(`[data-check="${h.id}"]`)?.classList.add('pop');
          navigator.vibrate?.(8);
        }
      });
      return;
    }
    const step = target.closest<HTMLButtonElement>('button[data-step]');
    if (step) {
      const h = find(step.dataset.id);
      if (!h) return;
      const cur = Number(h.done[state.sel]) || 0;
      const next = Math.max(0, Math.round((cur + Number(step.dataset.step)) * 100) / 100);
      void setEntry(h, next).then(() =>
        restoreFocus(`[data-step="${step.dataset.step}"][data-id="${h.id}"]`),
      );
    }
  });

  $('#todayList').addEventListener('change', (e) => {
    const inp = (e.target as HTMLElement).closest<HTMLInputElement>('input[data-val]');
    if (!inp) return;
    const h = state.habits.find((x) => x.id === inp.dataset.val);
    if (!h) return;
    const n = Number(inp.value);
    void setEntry(h, Number.isFinite(n) && n > 0 ? n : 0);
  });
}
