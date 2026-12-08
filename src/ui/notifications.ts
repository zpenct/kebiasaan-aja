import type { Habit } from '../domain/types';
import { isDue } from '../domain/habit';
import { addDays, dkey, today } from '../domain/dates';

/** Notifikasi terjadwal (Notification Triggers) hanya ada di sebagian browser. Tersembunyi bila tidak ada. */
export function notificationsSupported(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      'serviceWorker' in navigator &&
      'showTrigger' in Notification.prototype &&
      'TimestampTrigger' in window
    );
  } catch {
    return false;
  }
}

/** Jadwalkan notifikasi 7 hari ke depan. Izin diminta hanya setelah ketukan pengguna. */
export async function scheduleReminders(habits: Habit[]): Promise<string> {
  if (!notificationsSupported()) return '';
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return 'Izin notifikasi tidak diberikan.';
    const reg = await navigator.serviceWorker.ready;
    const Trigger = (window as unknown as { TimestampTrigger: new (t: number) => unknown })
      .TimestampTrigger;
    const now = Date.now();
    let count = 0;
    for (const h of habits) {
      if (!h.time) continue;
      const [hh, mm] = h.time.split(':').map(Number);
      for (let i = 0; i < 7; i++) {
        const d = addDays(today(), i);
        if (!isDue(h, dkey(d))) continue;
        d.setHours(hh, mm, 0, 0);
        if (d.getTime() <= now) continue;
        await reg.showNotification(h.name, {
          tag: `${h.id}-${dkey(d)}`,
          body: 'Waktunya mencentang kebiasaan ini.',
          showTrigger: new Trigger(d.getTime()),
        } as NotificationOptions);
        count++;
      }
    }
    return count
      ? `${count} pengingat dijadwalkan untuk 7 hari ke depan.`
      : 'Tidak ada pengingat yang perlu dijadwalkan.';
  } catch {
    return 'Notifikasi tidak bisa dijadwalkan di perangkat ini.';
  }
}
