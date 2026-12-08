# Protokol uji pengguna (T6.8)

Tujuan: memastikan empat tugas inti bisa diselesaikan tanpa bantuan. Butuh 5 pengguna sungguhan, perangkat Android dengan Chrome, dan aplikasi yang sudah dipasang dari URL produksi.

## Persiapan

- Pasang aplikasi ke layar utama. Biarkan data contoh (tiga kebiasaan) apa adanya.
- Jangan menjelaskan fitur sebelumnya. Katakan: "Coba lakukan tugas ini sambil bersuara. Saya tidak akan membantu."
- Catat waktu dan titik bingung. Hentikan tugas bila pengguna menyerah atau melewati 3 menit.

## Tugas

| # | Tugas | Berhasil bila |
| --- | --- | --- |
| 1 | Centang kebiasaan "Belajar 30 menit" untuk **kemarin** | Centang kemarin tersimpan, hari ini tidak berubah |
| 2 | Buat kebiasaan terukur "Jalan kaki", target minimal 5 km, setiap hari | Muncul di Hari ini dengan "Min 5 km per hari" |
| 3 | Bagikan streak "Minum air" dengan foto dari galeri | Gambar hasil tampil dan pengguna menekan Bagikan atau Unduh PNG |
| 4 | Ubah nama "Olahraga ringan" menjadi "Olahraga", lalu arsipkan | Nama berubah, lalu kebiasaan hilang dari Hari ini |

Kriteria lolos: tiap tugas berhasil oleh minimal 4 dari 5 pengguna tanpa bantuan.

## Lembar catatan (satu baris per pengguna dan tugas)

| Pengguna | Tugas | Berhasil (ya/tidak) | Waktu (detik) | Titik bingung | Prioritas (tinggi/sedang/rendah) |
| --- | --- | --- | --- | --- | --- |

## Setelah uji

- Urutkan temuan berdasarkan prioritas, lalu kerjakan yang tinggi (T6.9).
- Bila ada perubahan visual, perbarui `design/` dan jelaskan di `CHANGELOG.md`.
