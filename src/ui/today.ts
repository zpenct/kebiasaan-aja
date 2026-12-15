import { DAY_LABELS } from '../domain/constants';
import { addDays, dkey, today } from '../domain/dates';
import { activeHabits, isDone, isDue } from '../domain/habit';
import { badgeFor } from '../domain/badge';
import { bestStreak, streak } from '../domain/streak';
import type { Habit } from '../domain/types';
import { persistHabit } from './actions';
import { badgeSvg } from './badge-art';
import { $, CHECK_SVG, esc, restoreFocus } from './dom';
import { openEdit } from './edit';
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
  if (scheduled) {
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
    `<li class="row${scheduled ? '' : ' off'}" style="--c:${h.color}">` +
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
  const habits = activeHabits(state.habits);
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
  list.innerHTML = habits.map(renderRow).join('');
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
      void setEntry(h, h.done[state.sel] ? null : true).then(() =>
        restoreFocus(`[data-check="${h.id}"]`),
      );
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
