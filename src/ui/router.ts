import { $ } from './dom';

export type View = 'today' | 'stats' | 'add' | 'settings';

const VIEWS: View[] = ['today', 'stats', 'add', 'settings'];
export const TITLES: Record<View, string> = {
  today: 'Hari ini',
  stats: 'Statistik',
  add: 'Kebiasaan baru',
  settings: 'Pengaturan',
};

const renderers: Partial<Record<View, () => void>> = {};
let current: View = 'today';

export function registerView(view: View, render: () => void): void {
  renderers[view] = render;
}

export function currentView(): View {
  return current;
}

/** Render ulang layar yang sedang tampil. */
export function refresh(): void {
  renderers[current]?.();
}

export function showView(view: View): void {
  current = view;
  for (const v of VIEWS) $(`#v-${v}`).hidden = v !== view;
  document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => {
    if (b.dataset.view === view) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('#screenTitle').textContent = TITLES[view];
  refresh();
  window.scrollTo(0, 0);
}

export function initRouter(): void {
  $('.tabs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-view]');
    if (b) showView(b.dataset.view as View);
  });
}
