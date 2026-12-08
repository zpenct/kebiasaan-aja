// Membuat ikon PNG dari SVG: kotak aksen #2F7D5B dengan centang putih (T0.4).
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const ACCENT = '#2F7D5B';
const CHECK = 'M5 12l5 5 9-10';

function svg(size, { maskable }) {
  // Ikon biasa: sudut membulat. Maskable: penuh, centang di area aman 80%.
  const radius = maskable ? 0 : size * 0.22;
  const scale = ((maskable ? 0.8 : 0.62) * size) / 24;
  const off = (size - 24 * scale) / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" rx="${radius}" fill="${ACCENT}"/>
      <g transform="translate(${off} ${off}) scale(${scale})" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${CHECK}"/></g>
    </svg>`,
  );
}

mkdirSync('public/icons', { recursive: true });
const jobs = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-512-maskable.png', 512, true],
  ['apple-touch-icon-180.png', 180, true],
];
for (const [name, size, maskable] of jobs) {
  await sharp(svg(size, { maskable })).png().toFile(`public/icons/${name}`);
  console.log('dibuat', name);
}
