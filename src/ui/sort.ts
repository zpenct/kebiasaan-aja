import { dkey, addDays, today } from '../domain/dates';
import { isDone } from '../domain/habit';
import { periodStat } from '../domain/stats';
import { SORT_LABEL, SORT_MODES, sortHabits } from '../domain/sort';
import { streak } from '../domain/streak';
import type { Habit } from '../domain/types';
import { icon } from './icons';
import { refresh } from './router';
import { saveSort, state } from './state';

/** Urutkan kebiasaan sesuai mode terpilih. `scoreKeys` = rentang untuk mode skor. */
export function sorted(habits: Habit[], scoreKeys?: string[]): Habit[] {
  const t = today();
  const keys = scoreKeys ?? Array.from({ length: 30 }, (_, i) => dkey(addDays(t, -i)));
  return sortHabits(habits, state.sort, {
    streak: (h) => streak(h, t),
    score: (h) => periodStat(h, keys, t).rate,
    done: (h) => isDone(h, state.sel),
  });
}

/** Bilah di atas daftar: pilihan urutan, atau penanda mode atur urutan (hanya Hari ini). */
export function sortBar(withReorder: boolean): string {
  if (withReorder && state.reorder) {
    return (
      `<div class="listbar"><span class="muted small">Seret untuk mengatur urutan</span>` +
      `<button class="ghost-sm" type="button" data-reorder-done>Selesai</button></div>`
    );
  }
  const items = SORT_MODES.map(
    (m) =>
      `<button type="button" role="menuitemradio" aria-checked="${m === state.sort}" data-sort-mode="${m}">` +
      `<span>${SORT_LABEL[m]}</span>${m === state.sort ? icon('check', 16) : ''}</button>`,
  ).join('');
  const extra = withReorder
    ? `<hr/><button type="button" role="menuitem" data-reorder-start><span>Atur urutan sendiri</span></button>`
    : '';
  return (
    `<div class="listbar"><span class="muted small">${SORT_LABEL[state.sort]}</span>` +
    `<div class="menuwrap"><button class="icon-btn" type="button" data-sort-open aria-label="Urutkan" ` +
    `aria-haspopup="menu" aria-expanded="${state.sortMenu}">${icon('sort')}</button>` +
    (state.sortMenu
      ? `<div class="sortmenu" role="menu" aria-label="Urutkan">${items}${extra}</div>`
      : '') +
    `</div></div>`
  );
}

function closeMenu(): void {
  if (!state.sortMenu) return;
  state.sortMenu = false;
  refresh();
}

export function initSort(): void {
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-sort-open]')) {
      state.sortMenu = !state.sortMenu;
      refresh();
      document
        .querySelector<HTMLElement>(
          state.sortMenu ? '.sortmenu [aria-checked="true"]' : '[data-sort-open]',
        )
        ?.focus();
      return;
    }
    const mode = t.closest<HTMLButtonElement>('[data-sort-mode]');
    if (mode) {
      saveSort(mode.dataset.sortMode as (typeof SORT_MODES)[number]);
      state.sortMenu = false;
      refresh();
      document.querySelector<HTMLElement>('[data-sort-open]')?.focus();
      return;
    }
    if (t.closest('[data-reorder-start]')) {
      saveSort('manual');
      state.sortMenu = false;
      state.reorder = true;
      refresh();
      return;
    }
    if (t.closest('[data-reorder-done]')) {
      state.reorder = false;
      refresh();
      return;
    }
    if (state.sortMenu && !t.closest('.sortmenu')) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sortMenu) {
      e.preventDefault();
      closeMenu();
      document.querySelector<HTMLElement>('[data-sort-open]')?.focus();
    }
  });
}
