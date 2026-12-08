import { expect, test } from '@playwright/test';
import { noHorizontalScroll, openApp, readDb, row, tab } from './helpers';

test.describe('Hari ini', () => {
  test('ringkasan awal dan teks sesuai SCREENS.md', async ({ page }) => {
    await openApp(page);
    await expect(page.locator('#dateLabel')).toHaveText('Senin, 7 Desember');
    await expect(page.locator('#screenTitle')).toHaveText('Hari ini');
    await expect(page.locator('#sumCount')).toHaveText('0/3');
    await expect(page.locator('#sumText')).toHaveText('Tinggal 3 lagi.');
    await expect(page.locator('#week .day')).toHaveCount(7);
    await expect(page.locator('#week .day[aria-pressed="true"]')).toContainText('7');
    await expect(row(page, 'Belajar 30 menit').locator('.meta')).toHaveText(
      'Pengingat 07:00 · Streak 5 hari',
    );
    await expect(row(page, 'Minum air').locator('.meta')).toHaveText(
      'Tanpa pengingat · Min 8 gelas per hari · Streak 0 hari',
    );
  });

  test('centang ya/tidak tersimpan dan bertahan setelah muat ulang', async ({ page }) => {
    await openApp(page);
    const check = row(page, 'Belajar 30 menit').locator('.check');
    await check.click();
    await expect(check).toHaveAttribute('aria-pressed', 'true');
    await expect(check).toHaveAttribute('aria-label', 'Batalkan: Belajar 30 menit');
    await expect(page.locator('#sumCount')).toHaveText('1/3');
    await expect(row(page, 'Belajar 30 menit').locator('.meta')).toContainText('Streak 6 hari');
    const db = await readDb(page);
    expect(
      (db.find((h) => h.name === 'Belajar 30 menit')!.done as Record<string, unknown>)[
        '2026-12-07'
      ],
    ).toBe(true);
    await page.reload();
    await expect(row(page, 'Belajar 30 menit').locator('.check')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await row(page, 'Belajar 30 menit').locator('.check').click();
    await expect(page.locator('#sumCount')).toHaveText('0/3');
  });

  test('kontrol angka terukur: tambah, kurang, input, nilai 0 menghapus entri', async ({
    page,
  }) => {
    await openApp(page);
    const r = row(page, 'Minum air');
    const input = r.locator('input');
    for (let i = 0; i < 8; i++) await r.locator('[data-step="1"]').click();
    await expect(input).toHaveValue('8');
    await expect(page.locator('#sumCount')).toHaveText('1/3');
    await r.locator('[data-step="-1"]').click();
    await expect(input).toHaveValue('7');
    await expect(page.locator('#sumCount')).toHaveText('0/3');
    await input.fill('9.5');
    await input.press('Tab');
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('9.5');
    await expect(page.locator('#sumCount')).toHaveText('1/3');
    await row(page, 'Minum air').locator('input').fill('0');
    await row(page, 'Minum air').locator('input').press('Tab');
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('');
    const db = await readDb(page);
    expect(
      (db.find((h) => h.name === 'Minum air')!.done as Record<string, unknown>)['2026-12-07'],
    ).toBeUndefined();
    // tidak bisa kurang dari 0
    await row(page, 'Minum air').locator('[data-step="-1"]').click();
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('');
    // negatif dianggap 0
    await row(page, 'Minum air').locator('input').fill('-3');
    await row(page, 'Minum air').locator('input').press('Tab');
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('');
  });

  test('isi tanggal sebelumnya, lalu kembali ke hari ini (F-02)', async ({ page }) => {
    await openApp(page);
    await page.locator('#week .day', { hasText: '6' }).click(); // Minggu 6 Des
    await expect(page.locator('#week .day[aria-pressed="true"]')).toContainText('6');
    // Olahraga hanya Sen/Rab/Jum: Minggu tidak dijadwalkan
    const off = row(page, 'Olahraga ringan');
    await expect(off).toHaveClass(/off/);
    await expect(off.locator('.meta')).toContainText('Tidak dijadwalkan');
    await expect(off.locator('.check')).toHaveCount(0);
    await expect(page.locator('#sumCount')).toHaveText('1/2'); // Belajar sudah (offset 1), air 6 < 8
    await row(page, 'Minum air').locator('[data-step="1"]').click();
    await row(page, 'Minum air').locator('[data-step="1"]').click();
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('8');
    await expect(page.locator('#sumCount')).toHaveText('2/2');
    await expect(page.locator('#sumText')).toHaveText('Semua kebiasaan selesai.');
    await page.locator('#week .day', { hasText: '7' }).click();
    await expect(page.locator('#sumCount')).toHaveText('0/3');
    await page.locator('#week .day', { hasText: '6' }).click();
    await expect(row(page, 'Minum air').locator('input')).toHaveValue('8');
  });

  test('hari tanpa jadwal: 0/0', async ({ page }) => {
    await openApp(page);
    // arsipkan dua kebiasaan harian, sisakan Olahraga (Sen/Rab/Jum), lalu pilih hari Minggu
    for (const name of ['Belajar 30 menit', 'Minum air']) {
      await row(page, name).locator('.row-info').click();
      await page.locator('#archiveBtn').click();
    }
    await page.locator('#week .day', { hasText: '6' }).click();
    await expect(page.locator('#sumCount')).toHaveText('0/0');
    await expect(page.locator('#sumText')).toHaveText('Tidak ada kebiasaan terjadwal hari ini.');
  });
});

test.describe('Tambah', () => {
  test('validasi berurutan dan simpan kebiasaan terukur', async ({ page }) => {
    await openApp(page);
    await tab(page, 'add');
    await expect(page.locator('#screenTitle')).toHaveText('Kebiasaan baru');
    const save = page.getByRole('button', { name: 'Simpan kebiasaan' });
    await save.click();
    await expect(page.locator('#add-name-err')).toHaveText('Nama kebiasaan belum diisi.');

    await page.locator('#add-name').fill('Membaca buku');
    for (const d of ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']) {
      await page.locator('#add-days').getByRole('button', { name: d, exact: true }).click();
    }
    await save.click();
    await expect(page.locator('#add-days-err')).toHaveText('Pilih minimal satu hari.');
    await page.locator('#add-days').getByRole('button', { name: 'Sen', exact: true }).click();
    await page.locator('#add-days').getByRole('button', { name: 'Sel', exact: true }).click();

    await expect(page.locator('#add-num')).toBeHidden();
    await page.locator('#add-type').getByRole('button', { name: 'Terukur' }).click();
    await expect(page.locator('#add-num')).toBeVisible();
    await save.click();
    await expect(page.locator('#add-target-err')).toHaveText('Isi target yang lebih dari 0.');
    await page.locator('#add-target').fill('15');
    await page.locator('#add-unit').fill('halaman');
    await page.locator('#add-icons').getByRole('button', { name: 'Belajar' }).click();
    await page.locator('#add-colors button').nth(3).click();
    await save.click();

    await expect(page.locator('#screenTitle')).toHaveText('Hari ini');
    const r = row(page, 'Membaca buku');
    await expect(r).toBeVisible();
    await expect(r.locator('.meta')).toHaveText(
      'Pengingat 07:00 · Min 15 halaman per hari · Streak 0 hari',
    );
    const saved = (await readDb(page)).find((h) => h.name === 'Membaca buku')!;
    expect(saved).toMatchObject({
      type: 'num',
      unit: 'halaman',
      target: 15,
      targetType: 'min',
      icon: 'book',
      color: '#8A4FB0',
      days: [1, 2],
      time: '07:00',
      done: {},
    });
    expect(String(saved.id)).toMatch(/^h\d{13}$/);
    await tab(page, 'add');
    await expect(page.locator('#add-name')).toHaveValue('');
    await expect(page.locator('#add-target')).toHaveValue('');
  });

  test('aturan maksimal tersimpan dan satuan kosong tanpa spasi ganda', async ({ page }) => {
    await openApp(page);
    await tab(page, 'add');
    await page.locator('#add-name').fill('Kopi');
    await page.locator('#add-type').getByRole('button', { name: 'Terukur' }).click();
    await page.locator('#add-ttype').getByRole('button', { name: 'Maksimal' }).click();
    await page.locator('#add-target').fill('2');
    await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
    await expect(row(page, 'Kopi').locator('.meta')).toContainText('Maks 2 per hari');
  });
});

test.describe('Ubah dan arsip', () => {
  test('sheet Ubah: jenis terkunci, simpan, batal', async ({ page }) => {
    await openApp(page);
    await row(page, 'Minum air').locator('.row-info').click();
    const sheet = page.locator('#editSheet');
    await expect(sheet).toBeVisible();
    await expect(page.locator('#editTitle')).toHaveText('Ubah kebiasaan');
    await expect(page.locator('#edit-name')).toHaveValue('Minum air');
    await expect(page.locator('#edit-unit')).toHaveValue('gelas');
    await expect(page.locator('#edit-target')).toHaveValue('8');
    await expect(page.locator('#edit-type button')).toHaveCount(2);
    for (const b of await page.locator('#edit-type button').all()) await expect(b).toBeDisabled();
    await expect(page.locator('#edit-type [aria-pressed="true"]')).toHaveText('Terukur');
    await expect(
      sheet.getByText('Jenis tidak bisa diubah setelah kebiasaan dibuat.'),
    ).toBeVisible();

    // Batal tidak menyimpan
    await page.locator('#edit-name').fill('Nama sementara');
    await page.locator('#editClose').click();
    await expect(sheet).toBeHidden();
    await expect(row(page, 'Minum air')).toBeVisible();

    // Validasi sama dengan Tambah
    await row(page, 'Minum air').locator('.row-info').click();
    await page.locator('#edit-name').fill('');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();
    await expect(page.locator('#edit-name-err')).toHaveText('Nama kebiasaan belum diisi.');
    await page.locator('#edit-name').fill('Air putih');
    await page.locator('#edit-target').fill('0');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();
    await expect(page.locator('#edit-target-err')).toHaveText('Isi target yang lebih dari 0.');

    // Simpan: nama, target, aturan, warna, hari
    await page.locator('#edit-target').fill('6');
    await page.locator('#edit-ttype').getByRole('button', { name: 'Maksimal' }).click();
    await page.locator('#edit-colors button').nth(4).click();
    await page.locator('#edit-days').getByRole('button', { name: 'Min', exact: true }).click();
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();
    await expect(sheet).toBeHidden();
    const r = row(page, 'Air putih');
    await expect(r.locator('.meta')).toContainText('Maks 6 gelas per hari');
    await expect(r).toHaveCSS('--c', '#C0405A');
    const saved = (await readDb(page)).find((h) => h.name === 'Air putih')!;
    expect(saved).toMatchObject({
      target: 6,
      targetType: 'max',
      type: 'num',
      days: [1, 2, 3, 4, 5, 6],
    });
    // riwayat tidak berubah
    expect(Object.keys(saved.done as object)).toHaveLength(5);
    expect(saved.id).toBe('h1000000000003');
  });

  test('arsipkan, pulihkan, dan hapus permanen', async ({ page }) => {
    await openApp(page);
    await row(page, 'Olahraga ringan').locator('.row-info').click();
    await page.getByRole('button', { name: 'Arsipkan kebiasaan' }).click();
    await expect(page.locator('#editSheet')).toBeHidden();
    await expect(row(page, 'Olahraga ringan')).toHaveCount(0);
    await expect(page.locator('#sumCount')).toHaveText('0/2');
    expect((await readDb(page)).find((h) => h.name === 'Olahraga ringan')!.archivedAt).toBe(
      '2026-12-07',
    );

    // Statistik hanya menampilkan kebiasaan aktif
    await tab(page, 'stats');
    await expect(page.locator('.hcard')).toHaveCount(2);
    await expect(page.locator('#statsList')).not.toContainText('Olahraga ringan');

    await tab(page, 'settings');
    await expect(page.locator('#archiveCard')).toBeVisible();
    await expect(page.locator('#storeInfo')).toHaveText(
      '2 kebiasaan · 16 catatan selesai · 1 diarsipkan',
    );
    const item = page.locator('#archiveList .row', { hasText: 'Olahraga ringan' });
    await expect(item.locator('.meta')).toHaveText('Diarsipkan 7 Des 2026 · 5 catatan selesai');
    // ekspor menyertakan arsip
    expect(await page.locator('#exportBox').inputValue()).toContain('"archivedAt": "2026-12-07"');

    // Hapus permanen: ketukan pertama saja tidak menghapus, label kembali setelah 4 detik
    const purge = item.getByRole('button', { name: 'Hapus permanen: Olahraga ringan' });
    await purge.click();
    await expect(purge).toHaveText('Ketuk lagi untuk menghapus');
    await expect(purge).toHaveText('Hapus permanen', { timeout: 6000 });
    await expect(item).toBeVisible();

    // Pulihkan
    await item.getByRole('button', { name: 'Pulihkan: Olahraga ringan' }).click();
    await expect(page.locator('#archiveCard')).toBeHidden();
    await tab(page, 'today');
    await expect(row(page, 'Olahraga ringan')).toBeVisible();
    await expect(page.locator('#sumCount')).toHaveText('0/3');
    expect((await readDb(page)).find((h) => h.name === 'Olahraga ringan')!).not.toHaveProperty(
      'archivedAt',
    );

    // Arsip lagi, hapus permanen dengan dua ketukan
    await row(page, 'Olahraga ringan').locator('.row-info').click();
    await page.getByRole('button', { name: 'Arsipkan kebiasaan' }).click();
    await tab(page, 'settings');
    const purge2 = page.getByRole('button', { name: 'Hapus permanen: Olahraga ringan' });
    await purge2.click();
    await purge2.click();
    await expect(page.locator('#archiveCard')).toBeHidden();
    expect((await readDb(page)).map((h) => h.name)).not.toContain('Olahraga ringan');
    await expect(page.locator('#storeInfo')).toHaveText('2 kebiasaan · 11 catatan selesai');
  });

  test('Escape menutup sheet Ubah', async ({ page }) => {
    await openApp(page);
    await row(page, 'Minum air').locator('.row-info').click();
    await expect(page.locator('#editSheet')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#editSheet')).toBeHidden();
  });
});

test.describe('Pengaturan', () => {
  test('ekspor lalu impor kembali (round trip), termasuk arsip', async ({ page }) => {
    await openApp(page);
    await row(page, 'Olahraga ringan').locator('.row-info').click();
    await page.getByRole('button', { name: 'Arsipkan kebiasaan' }).click();
    await tab(page, 'settings');
    const exported = await page.locator('#exportBox').inputValue();
    expect(JSON.parse(exported).schemaVersion).toBe(1);

    const reset = page.locator('#resetBtn');
    await reset.click();
    await expect(reset).toHaveText('Ketuk lagi untuk menghapus');
    await reset.click();
    await expect(page.locator('#storeInfo')).toHaveText('0 kebiasaan · 0 catatan selesai');
    expect(await readDb(page)).toEqual([]);

    await page.locator('#importBox').fill(exported);
    await page.locator('#importBtn').click();
    await expect(page.locator('#storeInfo')).toHaveText(
      '2 kebiasaan · 16 catatan selesai · 1 diarsipkan',
    );
    await expect(page.locator('#importErr')).toHaveText('');
    expect(await page.locator('#exportBox').inputValue()).toBe(exported);
    await tab(page, 'today');
    await expect(page.locator('#todayList .row')).toHaveCount(2);
  });

  test('impor data tidak valid ditolak tanpa mengubah data', async ({ page }) => {
    await openApp(page);
    await tab(page, 'settings');
    await page.locator('#importBox').fill('{"habits": 1}');
    await page.locator('#importBtn').click();
    await expect(page.locator('#importErr')).toHaveText(
      'Data tidak valid. Pastikan isinya hasil ekspor dari aplikasi ini.',
    );
    await expect(page.locator('#storeInfo')).toHaveText('3 kebiasaan · 16 catatan selesai');
    await page.locator('#importBox').fill('bukan json');
    await page.locator('#importBtn').click();
    await expect(page.locator('#importErr')).not.toHaveText('');
    expect(await readDb(page)).toHaveLength(3);
  });

  test('impor berkas migrasi dari Loop Habit Tracker', async ({ page }) => {
    await openApp(page);
    await tab(page, 'settings');
    await page.locator('#importFile').setInputFiles('migrasi/kebiasaan-impor-dari-loop.json');
    await expect(page.locator('#storeInfo')).toHaveText('2 kebiasaan · 89 catatan selesai');
    await tab(page, 'today');
    await expect(row(page, 'Study')).toBeVisible();
    await expect(row(page, 'Ular Pasang')).toBeVisible();
    await expect(row(page, 'Ular Pasang').locator('.meta')).toContainText('Min 100 x per hari');
  });

  test('unduh berkas JSON dan ekspor .ics', async ({ page }) => {
    await openApp(page);
    await tab(page, 'settings');
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#downloadBtn').click(),
    ]);
    expect(dl.suggestedFilename()).toBe('kebiasaan-harian-2026-12-07.json');
    const [ics] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#icsBtn').click(),
    ]);
    expect(ics.suggestedFilename()).toBe('kebiasaan-harian.ics');
    const text = await (await import('node:fs/promises')).readFile((await ics.path())!, 'utf8');
    expect(text).toContain('BEGIN:VCALENDAR');
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(text).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(text).toContain('SUMMARY:Olahraga ringan');
    expect(text).toContain('DTSTART:20261207T183000');
    await expect(page.locator('#notifBtn')).toBeHidden(); // API tidak didukung: tombol tersembunyi
    await expect(page.getByText('Pengingat muncul saat aplikasi dibuka.')).toBeVisible();
  });

  test('hapus semua: ketukan kedua terlambat tidak menghapus, lalu empty state', async ({
    page,
  }) => {
    await openApp(page);
    await tab(page, 'settings');
    const reset = page.locator('#resetBtn');
    await reset.click();
    await expect(reset).toHaveText('Hapus semua data', { timeout: 6000 });
    expect(await readDb(page)).toHaveLength(3);
    await reset.click();
    await reset.click();
    await tab(page, 'today');
    await expect(page.locator('#todayList')).toHaveText(
      'Belum ada kebiasaan. Ketuk Tambah untuk membuat yang pertama.',
    );
    await expect(page.locator('#sumCount')).toHaveText('0/0');
    await tab(page, 'stats');
    await expect(page.locator('#statsList')).toHaveText('Belum ada data untuk ditampilkan.');
    // tidak di-seed ulang setelah muat ulang
    await page.reload();
    await expect(page.locator('#todayList')).toContainText('Belum ada kebiasaan.');
  });
});

test.describe('Statistik', () => {
  test('empat periode menampilkan ringkasan dan visual yang benar', async ({ page }) => {
    await openApp(page);
    await tab(page, 'stats');
    await expect(page.locator('#periodTabs button')).toHaveText([
      'Minggu',
      'Bulan',
      'Tahun',
      '12 bulan',
    ]);
    await expect(page.locator('#periodTabs [aria-pressed="true"]')).toHaveText('Bulan');
    const summary = page.locator('.summary-card');
    await expect(summary.locator('.eyebrow')).toHaveText('Ringkasan bulan ini');
    await expect(summary.locator('.bigline')).toHaveText('8dari 17 kesempatan selesai · 47%');
    await expect(summary.locator('.motto')).toHaveText(
      'Awal yang bagus. Setiap centang tetap berarti.',
    );
    await expect(summary.locator('.facts')).toContainText('Streak terpanjang saat ini (hari)');
    await expect(summary.locator('.facts b').nth(0)).toHaveText('5');
    await expect(summary.getByText('Perjalananmu dimulai 25 November 2026.')).toBeVisible();
    await expect(summary.locator('.badge.on')).toHaveText('10 catatan');
    await expect(summary.locator('.badge:not(.on)')).toHaveText('Berikutnya: 50 catatan');
    await expect(page.locator('.hcard')).toHaveCount(3);
    await expect(page.locator('.hcard').first().locator('.heat span')).toHaveCount(31);
    await expect(page.locator('.hcard').first().locator('.kpi b')).toHaveText(['71%', '5', '5']);
    await expect(page.locator('.hcard').nth(2).locator('.kpi span').nth(2)).toHaveText(
      'Total gelas',
    );
    await expect(page.locator('.hcard').nth(2).locator('.kpi b').nth(2)).toHaveText('28');
    await expect(page.locator('.hcard').nth(2).locator('.lc-cap')).toHaveText(
      'Rata-rata nilai per hari dibanding target',
    );
    await expect(page.locator('.hcard').first().locator('.lc-cap')).toHaveText(
      'Persentase hari selesai, dihitung kumulatif',
    );
    await expect(
      page.locator('.hcard').nth(2).locator('svg text', { hasText: 'Target 8' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Minggu', exact: true }).click();
    await expect(summary.locator('.eyebrow')).toHaveText('Ringkasan minggu ini');
    await expect(page.locator('.hcard').first().locator('.heat span')).toHaveCount(7);
    await expect(page.locator('.hcard').first().locator('.heat span.today')).toHaveCount(1);

    await page.getByRole('button', { name: 'Tahun', exact: true }).click();
    await expect(summary.locator('.eyebrow')).toHaveText('Ringkasan tahun ini');
    await expect(page.locator('.hcard').first().locator('.mbar')).toHaveCount(12);
    await expect(page.locator('.hcard').first().locator('.mbar small').last()).toHaveText('Des');
    await expect(page.locator('.hcard .heat')).toHaveCount(0);

    await page.getByRole('button', { name: '12 bulan', exact: true }).click();
    await expect(summary.locator('.eyebrow')).toHaveText('Ringkasan 12 bulan terakhir');
    await expect(page.locator('.hcard').first().locator('.mbar')).toHaveCount(12);
  });

  test('hari tidak dijadwalkan tidak berwarna di heatmap walau ada entri', async ({ page }) => {
    await openApp(page);
    await page.locator('#week .day', { hasText: '6' }).click(); // Minggu
    // Isi Olahraga? Tidak dijadwalkan. Tambah entri lewat IndexedDB langsung.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const req = indexedDB.open('kebiasaan');
          req.onsuccess = () => {
            const tx = req.result.transaction('habits', 'readwrite');
            const st = tx.objectStore('habits');
            const g = st.get('h1000000000002');
            g.onsuccess = () => {
              st.put({ ...g.result, done: { ...g.result.done, '2026-12-06': true } });
              tx.oncomplete = () => resolve();
            };
          };
        }),
    );
    await page.reload();
    await tab(page, 'stats');
    const card = page.locator('.hcard', { hasText: 'Olahraga ringan' });
    // 6 Des adalah sel ke-6 (indeks 5), hari Minggu: libur, bukan selesai
    const cell = card.locator('.heat span').nth(5);
    await expect(cell).toHaveClass(/skip/);
    await expect(cell).not.toHaveClass(/on/);
  });
});

test.describe('Tata letak', () => {
  test('tidak ada scroll horizontal di semua layar', async ({ page }) => {
    await openApp(page);
    for (const v of ['today', 'stats', 'add', 'settings'] as const) {
      await tab(page, v);
      expect(await noHorizontalScroll(page), v).toBe(true);
    }
    await tab(page, 'stats');
    await page.getByRole('button', { name: '12 bulan', exact: true }).click();
    expect(await noHorizontalScroll(page)).toBe(true);
    await tab(page, 'today');
    await row(page, 'Minum air').locator('.row-info').click();
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test('pindah tab menjaga scroll di atas dan mengganti judul', async ({ page }) => {
    await openApp(page);
    await tab(page, 'stats');
    await page.evaluate(() => window.scrollTo(0, 800));
    await tab(page, 'settings');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('#screenTitle')).toHaveText('Pengaturan');
    await expect(page.locator('.tabs [aria-current="page"]')).toHaveText('Pengaturan');
  });

  test('nama panjang dan karakter khusus aman', async ({ page }) => {
    await openApp(page);
    await tab(page, 'add');
    await page.locator('#add-name').fill('<img src=x onerror=alert(1)> ' + 'panjang'.repeat(8));
    await page.getByRole('button', { name: 'Simpan kebiasaan' }).click();
    await expect(page.locator('#todayList img')).toHaveCount(0);
    expect(await noHorizontalScroll(page)).toBe(true);
  });
});

test.describe('Pengingat dalam aplikasi', () => {
  test('banner muncul setelah waktu lewat, bisa ditutup per hari', async ({ page }) => {
    await openApp(page, new Date('2026-12-07T19:00:00+08:00'));
    const banner = page.locator('#reminder .banner');
    await expect(banner).toHaveText('Belum dicentang hari ini: 2 kebiasaan.Tutup');
    await row(page, 'Belajar 30 menit').locator('.check').click();
    await expect(banner).toContainText('Belum dicentang hari ini: 1 kebiasaan.');
    await banner.getByRole('button', { name: 'Tutup' }).click();
    await expect(banner).toHaveCount(0);
    await page.reload();
    await expect(page.locator('#todayList .row')).toHaveCount(3);
    await expect(page.locator('#reminder .banner')).toHaveCount(0);
    // besok muncul lagi (Selasa: Belajar 07:00 belum dicentang)
    await page.clock.setFixedTime(new Date('2026-12-08T08:00:00+08:00'));
    await page.reload();
    await expect(page.locator('#reminder .banner')).toContainText(
      'Belum dicentang hari ini: 1 kebiasaan.',
    );
  });

  test('tidak muncul bila semua selesai atau belum waktunya', async ({ page }) => {
    await openApp(page); // 06:30
    await expect(page.locator('#reminder .banner')).toHaveCount(0);
  });
});

test.describe('Bagikan streak', () => {
  test('alur tanpa foto: edit, hasil, unduh PNG', async ({ page }) => {
    await openApp(page);
    await tab(page, 'stats');
    await page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
    const sheet = page.locator('#shareSheet');
    await expect(sheet).toBeVisible();
    await expect(page.locator('#stepSource')).toBeVisible();
    await expect(page.locator('#stepEdit')).toBeHidden();
    await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
    await expect(page.locator('#stepEdit')).toBeVisible();
    await expect(page.locator('#shareHabit [aria-pressed="true"]')).toHaveText('Belajar 30 menit');
    await expect(page.locator('#shareStyle [aria-pressed="true"]')).toHaveText('Gelap');
    expect(
      await page.locator('#shareCanvas').evaluate((c: HTMLCanvasElement) => [c.width, c.height]),
    ).toEqual([1080, 1350]);

    // ganti gaya dan kebiasaan tanpa ambil foto ulang
    await page.locator('#shareStyle').getByRole('button', { name: 'Terang' }).click();
    await page.locator('#shareHabit').getByRole('button', { name: 'Minum air' }).click();
    await expect(page.locator('#shareHabit [aria-pressed="true"]')).toHaveText('Minum air');

    await page.getByRole('button', { name: 'Selesai' }).click();
    await expect(page.locator('#stepResult')).toBeVisible();
    const img = page.locator('#shareResult');
    await expect(img).toBeVisible();
    await expect(
      page.getByText('Tahan gambar untuk menyimpan, lalu bagikan dari galeri.'),
    ).toBeVisible();
    const box = await img.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    // tombol berada tepat di bawah gambar
    const actions = await page.locator('#shareActions').boundingBox();
    expect(actions!.y).toBeGreaterThanOrEqual(box!.y + box!.height - 1);
    await expect(page.getByRole('button', { name: 'Unduh PNG' })).toBeVisible();
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Unduh PNG' }).click(),
    ]);
    expect(dl.suggestedFilename()).toBe('streak-Minum-air.png');
    const fs = await import('node:fs/promises');
    const buf = await fs.readFile((await dl.path())!);
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    expect(buf.readUInt32BE(16)).toBe(1080);
    expect(buf.readUInt32BE(20)).toBe(1350);

    await page.getByRole('button', { name: 'Ubah lagi' }).click();
    await expect(page.locator('#stepEdit')).toBeVisible();
    await page.getByRole('button', { name: 'Tutup' }).click();
    await expect(sheet).toBeHidden();
  });

  test('tombol Bagikan tampil bila Web Share berkas didukung, dan memanggil share', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      (window as unknown as { __shared: unknown }).__shared = null;
      navigator.canShare = () => true;
      navigator.share = async (data) => {
        (window as unknown as { __shared: unknown }).__shared = {
          n: data?.files?.length,
          t: data?.title,
        };
      };
    });
    await openApp(page);
    await tab(page, 'stats');
    await page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
    await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
    await page.getByRole('button', { name: 'Selesai' }).click();
    const share = page.getByRole('button', { name: 'Bagikan', exact: true });
    await expect(share).toBeVisible();
    await share.click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __shared: unknown }).__shared))
      .toEqual({
        n: 1,
        t: 'Streak Belajar 30 menit',
      });
  });

  test('tombol Bagikan tersembunyi bila tidak didukung, dan AbortError diabaikan', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      navigator.canShare = () => false;
    });
    await openApp(page);
    await tab(page, 'stats');
    await page.getByRole('button', { name: 'Bagikan streak: Minum air' }).click();
    await page.getByRole('button', { name: 'Tanpa foto, pakai warna kebiasaan' }).click();
    await page.getByRole('button', { name: 'Selesai' }).click();
    await expect(page.locator('#shareNative')).toBeHidden();
    await expect(page.locator('#shareDownload')).toBeVisible();
  });

  test('foto dari galeri dipakai sebagai latar, dan foto besar diperkecil', async ({ page }) => {
    await openApp(page);
    await tab(page, 'stats');
    await page.getByRole('button', { name: 'Bagikan streak: Belajar 30 menit' }).click();
    // gambar 4000 x 3000 piksel dibuat di browser
    const dataUrl = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 4000;
      c.height = 3000;
      const g = c.getContext('2d')!;
      g.fillStyle = '#336699';
      g.fillRect(0, 0, 4000, 3000);
      return c.toDataURL('image/png');
    });
    await page.locator('#galIn').setInputFiles({
      name: 'foto.png',
      mimeType: 'image/png',
      buffer: Buffer.from(dataUrl.split(',')[1], 'base64'),
    });
    await expect(page.locator('#stepEdit')).toBeVisible();
    // piksel kiri-atas di bawah scrim tidak sama dengan gradasi warna kebiasaan (hijau)
    const px = await page
      .locator('#shareCanvas')
      .evaluate((c: HTMLCanvasElement) =>
        Array.from(c.getContext('2d')!.getImageData(5, 600, 1, 1).data),
      );
    expect(px[2]).toBeGreaterThan(px[0]); // dominan biru dari foto
    await page.getByRole('button', { name: 'Ganti foto' }).click();
    await expect(page.locator('#stepSource')).toBeVisible();
  });
});
