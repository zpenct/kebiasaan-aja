# Fase 3: Statistik dan grafik

- Tujuan: tab Statistik menampilkan progres per periode, sesuai `design/SCREENS.md` layar 2 dan `design/DESIGN-SYSTEM.md` bagian 7.12 sampai 7.13.
- Prasyarat: Fase 1 (logika periode dan chart data) selesai.
- Hanya kebiasaan aktif (`activeHabits`) yang dihitung dan ditampilkan di Statistik. Pencapaian memakai `totalDone` dari semua kebiasaan termasuk arsip (`PRD.md` 8.9, T1.16).

## T3.1 Chip periode

- Kerjakan: `src/ui/stats.ts`. Empat chip: Minggu, Bulan, Tahun, 12 bulan. Default Bulan.
- Selesai jika: chip aktif `aria-pressed="true"` dan memicu render ulang.

## T3.2 Kartu ringkasan periode

- Kerjakan: angka hit (34px Manrope 700), teks "dari {due} kesempatan selesai · {rate}%", bilah skor, motivasi, dua kotak fakta (streak terpanjang dan total catatan), tanggal "Perjalananmu dimulai", dan badge pencapaian.
- Judul eyebrow: "Ringkasan bulan ini", "minggu ini", "tahun ini", atau "12 bulan terakhir".
- Selesai jika: teks motivasi sama dengan PRD 8.7.

## T3.3 Kartu per kebiasaan

- Kerjakan: `.hcard` untuk setiap kebiasaan. Header: dot warna, nama (17px Manrope 700), tombol "Bagikan streak" (dipasang di fase 4).
- KPI tiga kotak: skor periode, streak, dan total (atau "Total {satuan}" untuk terukur).
- Selesai jika: KPI sesuai angka di T1.

## T3.4 Heatmap

- Kerjakan: `.heat` dengan 14 kolom untuk Bulan, 7 kolom untuk Minggu. Sel: kosong (`--line`), selesai (warna kebiasaan), libur (outline dashed), dan hari ini (cincin).
- Selesai jika: sel tidak dijadwalkan tidak pernah berisi warna selesai, meski ada entri.
- Atribut: `role="img"` dengan `aria-label` ringkasan.

## T3.5 Batang bulanan

- Kerjakan: `.months` untuk Tahun (1 sampai bulan ini) dan 12 bulan (12 bulan terakhir). Tiap batang: tinggi = skor bulan itu, label 3 huruf (Jan, Feb, dst).
- Selesai jika: bulan tanpa jadwal menampilkan batang 0%, bukan error.

## T3.6 Grafik garis (SVG)

- Kerjakan: fungsi `renderLineChart(h, keys, today)` mengembalikan SVG string dengan `viewBox="0 0 960 260"`.
- Margin: kiri 64, kanan 16, atas 16, bawah 44.
- Skala: ya/tidak 0 sampai 100%. Terukur 0 sampai `max(target * 1.2, nilai tertinggi)`.
- Elemen: 3 grid, label sumbu, area (opacity 0.12), garis (stroke 5), titik akhir (r 9), label tanggal awal dan akhir, garis target putus-putus (terukur).
- Teks caption: "Persentase hari selesai, dihitung kumulatif" atau "Rata-rata nilai per hari dibanding target".
- Selesai jika: tampilan cocok dengan `design/screens/02-statistik.png`.

## T3.7 Kasus kosong untuk grafik

- Kerjakan: kurang dari 2 titik menampilkan "Belum cukup data untuk grafik periode ini." dengan 12px muted.
- Selesai jika: tidak ada SVG kosong yang ditampilkan.

## T3.8 Legenda

- Kerjakan: legenda "Belum", "Selesai", "Libur" di bawah visual periode. Kotak 10px, radius 3.
- Selesai jika: warna kotak "Selesai" mengikuti warna kebiasaan.

## T3.9 Aksesibilitas grafik

- Kerjakan: SVG punya `role="img"` dan `aria-label="Grafik progres {nama}"`. Heatmap dan batang punya `role="img"` dengan ringkasan teks.
- Selesai jika: axe-core tidak melaporkan masalah pada layar Statistik.

## Checklist keluar fase

- [x] Empat periode tampil benar untuk data acuan pada 7 Desember 2026.
- [x] Grafik garis cocok dengan screenshot pada lebar 390 px. (Termasuk dalam selisih 2.5% layar Statistik.)
- [x] Kasus data kurang tampil dengan benar. (Unit test `chart.test.ts`.)
