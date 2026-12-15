import { dkey, today } from '../domain/dates';
import { activeHabits, archivedHabits, restoreHabit } from '../domain/habit';
import { habitsToIcs } from '../domain/ics';
import { exportStore, parseStore } from '../domain/schema';
import { totalDone } from '../domain/stats';
import { clearAll, deleteHabit, replaceAll } from '../storage/db';
import { persistHabit } from './actions';
import { $, downloadBlob, esc } from './dom';
import { notificationsSupported, scheduleReminders } from './notifications';
import { showError } from './notify';
import { refresh } from './router';
import { removeHabit, setHabits, state, upsertHabit } from './state';
import { renderWrappedSettings } from './wrapped';

const ARM_MS = 4000;
let armedDelete: string | null = null;
let armedTimer: ReturnType<typeof setTimeout> | undefined;

const shortDate = (k: string): string => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export function renderSettings(): void {
  renderWrappedSettings();
  const active = activeHabits(state.habits);
  const archived = archivedHabits(state.habits);
  const total = totalDone(state.habits, today());
  $('#storeInfo').textContent =
    `${active.length} kebiasaan · ${total} catatan selesai` +
    (archived.length ? ` · ${archived.length} diarsipkan` : '');
  $<HTMLTextAreaElement>('#exportBox').value = exportStore(state.habits);
  $('#notifBtn').hidden = !notificationsSupported();

  const card = $('#archiveCard');
  card.hidden = archived.length === 0;
  $('#archiveList').innerHTML = archived
    .map((h) => {
      const n = esc(h.name);
      const count = Object.keys(h.done).length;
      const armed = armedDelete === h.id;
      return (
        `<li class="row archived" style="--c:${h.color}"><span class="tick" aria-hidden="true"></span>` +
        `<div class="info"><span class="name">${n}</span>` +
        `<span class="meta">Diarsipkan ${shortDate(h.archivedAt!)} · ${count} catatan selesai</span>` +
        `<div class="row-actions">` +
        `<button class="ghost-sm" type="button" data-restore="${h.id}" aria-label="Pulihkan: ${n}">Pulihkan</button>` +
        `<button class="ghost-sm danger" type="button" data-purge="${h.id}" aria-label="Hapus permanen: ${n}">` +
        `${armed ? 'Ketuk lagi untuk menghapus' : 'Hapus permanen'}</button>` +
        `</div></div></li>`
      );
    })
    .join('');
}

async function importText(text: string): Promise<void> {
  const err = $('#importErr');
  const store = parseStore(text);
  if (!store) {
    err.textContent = 'Data tidak valid. Pastikan isinya hasil ekspor dari aplikasi ini.';
    return;
  }
  const res = await replaceAll(store.habits);
  if (!res.ok) {
    showError(res.error);
    return;
  }
  err.textContent = '';
  $<HTMLTextAreaElement>('#importBox').value = '';
  setHabits(store.habits);
  refresh();
}

export function initSettings(): void {
  const copyBtn = $<HTMLButtonElement>('#copyBtn');
  copyBtn.addEventListener('click', async () => {
    const box = $<HTMLTextAreaElement>('#exportBox');
    try {
      await navigator.clipboard.writeText(box.value);
      copyBtn.textContent = 'Tersalin';
    } catch {
      box.select();
      copyBtn.textContent = 'Pilih lalu salin manual';
    }
    setTimeout(() => (copyBtn.textContent = 'Salin data'), 2500);
  });

  $('#downloadBtn').addEventListener('click', () => {
    const blob = new Blob([exportStore(state.habits)], { type: 'application/json' });
    downloadBlob(blob, `kebiasaan-harian-${dkey(today())}.json`);
  });

  $('#importBtn').addEventListener('click', () => {
    void importText($<HTMLTextAreaElement>('#importBox').value.trim());
  });
  const fileIn = $<HTMLInputElement>('#importFile');
  $('#importFileBtn').addEventListener('click', () => fileIn.click());
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files?.[0];
    fileIn.value = '';
    if (!f) return;
    await importText((await f.text()).trim());
  });

  const resetBtn = $<HTMLButtonElement>('#resetBtn');
  let resetTimer: ReturnType<typeof setTimeout> | undefined;
  resetBtn.addEventListener('click', async () => {
    if (!resetBtn.dataset.armed) {
      resetBtn.dataset.armed = '1';
      resetBtn.textContent = 'Ketuk lagi untuk menghapus';
      resetTimer = setTimeout(() => {
        delete resetBtn.dataset.armed;
        resetBtn.textContent = 'Hapus semua data';
      }, ARM_MS);
      return;
    }
    clearTimeout(resetTimer);
    delete resetBtn.dataset.armed;
    resetBtn.textContent = 'Hapus semua data';
    const res = await clearAll();
    if (!res.ok) {
      showError(res.error);
      return;
    }
    setHabits([]);
    refresh();
  });

  $('#archiveList').addEventListener('click', async (e) => {
    const t = e.target as HTMLElement;
    const restore = t.closest<HTMLButtonElement>('button[data-restore]');
    if (restore) {
      const h = state.habits.find((x) => x.id === restore.dataset.restore);
      if (!h) return;
      const next = restoreHabit(h);
      upsertHabit(next);
      refresh();
      await persistHabit(next);
      return;
    }
    const purge = t.closest<HTMLButtonElement>('button[data-purge]');
    if (!purge) return;
    const id = purge.dataset.purge!;
    if (armedDelete !== id) {
      armedDelete = id;
      clearTimeout(armedTimer);
      armedTimer = setTimeout(() => {
        armedDelete = null;
        refresh();
      }, ARM_MS);
      refresh();
      return;
    }
    clearTimeout(armedTimer);
    armedDelete = null;
    const res = await deleteHabit(id);
    if (!res.ok) {
      showError(res.error);
      refresh();
      return;
    }
    removeHabit(id);
    refresh();
  });

  $('#icsBtn').addEventListener('click', () => {
    const msg = $('#notifMsg');
    const habits = activeHabits(state.habits);
    if (!habits.length) {
      msg.textContent = 'Belum ada kebiasaan untuk diekspor.';
      return;
    }
    msg.textContent = '';
    $('#icsMsg').textContent =
      'Berkas diunduh. Buka berkasnya, lalu pilih kalender. Alarm berbunyi di jam pengingat tiap kebiasaan; yang tanpa waktu dicatat pukul 07:00 tanpa alarm.';
    const blob = new Blob([habitsToIcs(habits, today())], { type: 'text/calendar;charset=utf-8' });
    downloadBlob(blob, 'kebiasaan-harian.ics');
  });

  $('#notifBtn').addEventListener('click', async () => {
    $('#notifMsg').textContent = await scheduleReminders(activeHabits(state.habits));
  });
}
