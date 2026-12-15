import { addDays, dkey } from './dates';
import type { Habit } from './types';

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const pad = (n: number): string => String(n).padStart(2, '0');
const enc = new TextEncoder();

/** Lipat baris sesuai RFC 5545: maks 75 oktet per baris, lanjutan diawali spasi. */
export function foldLine(line: string): string {
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > limit) {
      out.push(cur);
      cur = ' ';
      bytes = 1;
      limit = 75;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}

export function escapeText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function utcStamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/** Hari pertama pada atau setelah `from` yang ada di jadwal. */
function firstOccurrence(h: Habit, from: Date): Date {
  let d = from;
  for (let i = 0; i < 7; i++) {
    if (h.days.includes(d.getDay())) return d;
    d = addDays(d, 1);
  }
  return from;
}

function veventLines(h: Habit, todayDate: Date, now: Date): string[] {
  const time = /^\d{2}:\d{2}$/.test(h.time) ? h.time : '07:00';
  const start = firstOccurrence(h, todayDate);
  const [hh, mm] = time.split(':');
  const dtstart = `${dkey(start).replace(/-/g, '')}T${hh}${mm}00`;
  const byday = [...h.days]
    .sort((a, b) => a - b)
    .map((d) => BYDAY[d])
    .join(',');
  return [
    'BEGIN:VEVENT',
    `UID:${h.id}@kebiasaan-harian`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${dtstart}`,
    'DURATION:PT15M',
    `RRULE:FREQ=WEEKLY;BYDAY=${byday}`,
    `SUMMARY:${escapeText(h.name)}`,
    // Alarm kalender tepat di waktu pengingat, hanya bila kebiasaan punya waktu pengingat.
    ...(/^\d{2}:\d{2}$/.test(h.time)
      ? [
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:${escapeText(`Waktunya ${h.name}`)}`,
          'TRIGGER:PT0M',
          'END:VALARM',
        ]
      : []),
    'END:VEVENT',
  ];
}

/** Satu VEVENT berulang per kebiasaan. DTSTART = hari terjadwal pertama mulai hari ini. */
export function habitsToIcs(habits: Habit[], todayDate: Date, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kebiasaan Harian//ID',
    'CALSCALE:GREGORIAN',
    ...habits.flatMap((h) => veventLines(h, todayDate, now)),
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export function habitToIcs(h: Habit, todayDate: Date, now: Date = new Date()): string {
  return habitsToIcs([h], todayDate, now);
}
