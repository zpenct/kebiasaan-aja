import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import { registerSW } from 'virtual:pwa-register';
import { dkey, today } from './domain/dates';
import { seedIfEmpty } from './storage/seed';
import { initAdd } from './ui/add';
import { $ } from './ui/dom';
import { initEdit } from './ui/edit';
import { showError } from './ui/notify';
import { initReminder, renderReminder } from './ui/reminder';
import { currentView, initRouter, refresh, registerView, showView } from './ui/router';
import { initSettings, renderSettings } from './ui/settings';
import { initShare } from './ui/share';
import { setHabits, state } from './ui/state';
import { initSort } from './ui/sort';
import { initStats, renderStats } from './ui/stats';
import { initToday, renderToday } from './ui/today';
import { initWrapped } from './ui/wrapped';

function renderHeader(): void {
  $('#dateLabel').textContent = today().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** Minta penyimpanan persisten sekali saat startup. Aman bila API tidak didukung. */
function requestPersistence(): void {
  try {
    void navigator.storage
      ?.persist?.()
      .then((granted) => console.info('storage.persist:', granted))
      .catch(() => undefined);
  } catch {
    /* tidak didukung */
  }
}

async function boot(): Promise<void> {
  renderHeader();
  registerView('today', renderToday);
  registerView('stats', renderStats);
  registerView('settings', renderSettings);
  registerView('add', () => undefined);
  initRouter();
  initSort();
  initToday();
  initStats();
  initAdd();
  initEdit();
  initSettings();
  initShare();
  initReminder();
  initWrapped();

  try {
    const { habits, error } = await seedIfEmpty(today());
    setHabits(habits);
    if (error) showError(error);
  } catch {
    setHabits([]);
    showError('Penyimpanan di perangkat tidak bisa dibuka. Perubahan tidak akan tersimpan.');
  }
  showView('today');
  requestPersistence();

  // Aplikasi dibiarkan terbuka melewati tengah malam atau waktu pengingat
  let lastDay = dkey(today());
  const tick = (): void => {
    const now = dkey(today());
    if (now !== lastDay) {
      if (state.sel === lastDay) state.sel = now;
      lastDay = now;
      renderHeader();
      refresh();
    } else if (currentView() === 'today') {
      renderReminder();
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  setInterval(tick, 60_000);

  if (import.meta.env.PROD) registerSW({ immediate: true });
}

void boot();
