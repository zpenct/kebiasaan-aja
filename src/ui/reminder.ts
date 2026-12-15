import { dkey, today } from '../domain/dates';
import { pendingReminders } from '../domain/reminder';
import { $ } from './dom';
import { icon } from './icons';
import { state } from './state';

const KEY = 'reminderDismissed';

function readDismissed(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function writeDismissed(k: string): void {
  try {
    localStorage.setItem(KEY, k);
  } catch {
    /* abaikan: banner muncul lagi saat dibuka ulang */
  }
}

/** Banner pengingat dalam aplikasi (F-09). Hanya saat aplikasi dibuka. */
export function renderReminder(now: Date = new Date()): void {
  const box = $('#reminder');
  const pending = pendingReminders(state.habits, now);
  if (!pending.length || readDismissed() === dkey(today())) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML =
    `<div class="banner" role="status"><p>Belum dicentang hari ini: ${pending.length} kebiasaan.</p>` +
    `<button class="icon-btn sm" type="button" data-dismiss-reminder aria-label="Tutup">${icon('close', 18)}</button></div>`;
}

export function initReminder(): void {
  $('#reminder').addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-dismiss-reminder]')) {
      writeDismissed(dkey(today()));
      renderReminder();
    }
  });
}
