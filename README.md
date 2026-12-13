# Sistem Reservasi Ruangan dan Fasilitas Kampus

Sistem berbasis web untuk mengelola peminjaman ruangan (ruang kuliah, aula, laboratorium, ruang rapat) serta fasilitas pendukung di lingkungan kampus secara terpusat. Aplikasi ini dirancang untuk mencegah bentrok jadwal (*double booking*), menyederhanakan birokrasi pengajuan izin, dan mendokumentasikan riwayat penggunaan aset kampus secara transparan.

---

## Daftar Isi
- [Latar Belakang](#latar-belakang)
- [Fitur Utama](#fitur-utama)
- [Aktor & Hak Akses](#aktor--hak-akses)
- [Alur Proses Bisnis](#alur-proses-bisnis)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Instalasi & Menjalankan Proyek](#instalasi--menjalankan-proyek)
- [Struktur Direktori](#struktur-direktori)
- [Tim Pengembang](#tim-pengembang)

---

## Latar Belakang
Proses peminjaman ruangan dan fasilitas kampus secara konvensional sering kali menghadapi kendala berupa:
1. **Bentrok Jadwal (*Double Booking*):** Pencatatan manual rentan menyebabkan dua kegiatan dijadwalkan pada ruangan dan waktu yang sama.
2. **Birokrasi Lambat:** Peminjam harus mengecek ketersediaan secara fisik ke bagian administrasi sebelum mengajukan surat izin.
3. **Minimnya Pelacakan Aset:** Riwayat peminjaman dan kondisi fasilitas setelah digunakan sulit diaudit secara berkala.

Sistem ini hadir sebagai solusi terintegrasi untuk mendigitalisasi seluruh siklus peminjaman dari pengecekan jadwal hingga laporan pengembalian.

---

## Fitur Utama
- **Katalog Ruangan & Fasilitas:** Informasi detail kapasitas ruangan, lokasi gedung, foto, serta daftar perlengkapan yang tersedia.
- **Kalender Ketersediaan Real-time:** Tampilan jadwal penggunaan ruangan untuk memudahkan peminjam memilih slot waktu kosong.
- **Deteksi Konflik Jadwal Otomatis:** Validasi sistem untuk menolak pengajuan jika rentang tanggal dan jam beririsan dengan jadwal yang sudah terisi.
- **Pengajuan Reservasi & Unggah Berkas:** Formulir peminjaman terstruktur dengan dukungan unggah surat pengantar/proposal kegiatan.
- **Dashboard Verifikasi Admin:** Panel persetujuan (*approve/reject*) beserta catatan alasan penolakan dan pembaruan status peminjaman.
- **Manajemen Pengembalian (*Check-in / Check-out*):** Pencatatan serah terima kunci/alat dan evaluasi kondisi fasilitas pasca-kegiatan.
- **Laporan & Rekapitulasi:** Ekspor riwayat peminjaman dan statistik okupansi ruangan per periode.

---

## Aktor & Hak Akses
| Aktor | Peran & Hak Akses |
| :--- | :--- |
| **Peminjam** *(Mahasiswa / Dosen / Staf)* | Melihat katalog & jadwal ruangan, mengajukan permohonan reservasi, mengunggah dokumen pendukung, dan memantau status pengajuan. |
| **Admin / Pengelola Sarpras** | Mengelola data master ruangan & fasilitas, memverifikasi berkas pengajuan, menyetujui/menolak reservasi, serta mencetak laporan. |
| **Petugas Lapangan** *(Opsional)* | Melakukan validasi serah terima kunci/fasilitas saat acara dimulai dan mengecek kondisi aset saat selesai digunakan. |

---

## Alur Proses Bisnis
```text
[Cek Ketersediaan] ──> [Ajukan Reservasi] ──> [Validasi Jadwal]
                                                      │
[Laporan Selesai]  <── [Penggunaan & Check-out] <── [Approval Admin]
