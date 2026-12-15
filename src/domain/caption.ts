/** Caption bawaan saat membagikan kartu streak (design/SCREENS.md layar 5). Murni, tanpa DOM. */
export function streakCaption(name: string, days: number, url: string): string {
  const head =
    days >= 2
      ? `✨ Akhirnya ${days} hari konsisten ${name}. Tiap centang kecil ternyata ada gunanya 💪`
      : `🌱 Mulai ${name} dari hari ini. Satu centang kecil dulu, yang penting jalan 💪`;
  const tail = `🙌 Kalau kamu juga lagi bangun kebiasaan, coba Kebiasaan Harian. Ringan, rapi, dan privat: ${url}`;
  return `${head}\n\n${tail}`;
}
