# Sistem Reservasi Ruangan & Fasilitas Kampus

Aplikasi web berbasis **Next.js 16** dan **Prisma ORM** untuk mendigitalisasi proses peminjaman ruangan dan fasilitas akademik di lingkungan kampus. Sistem ini dirancang untuk menghilangkan proses birokrasi manual, mencegah bentrokan jadwal secara otomatis, serta memberikan transparansi status pengajuan bagi sivitas akademika.

---

## 1. Latar Belakang Masalah

Pengelolaan peminjaman ruangan kampus yang masih mengandalkan pencatatan manual (buku log, formulir kertas, atau pesan singkat) sering menimbulkan berbagai kendala operasional:
* **Risiko Bentrok Jadwal (*Double Booking*):** Tidak adanya pengecekan otomatis menyebabkan dua kegiatan atau lebih sering terjadwal pada ruangan, tanggal, dan jam yang sama.
* **Minimnya Transparansi Ketersediaan:** Mahasiswa maupun dosen kesulitan mengetahui ruangan mana yang sedang kosong beserta spesifikasi fasilitas dan kapasitasnya tanpa mendatangi bagian sarana prasarana.
* **Alur Persetujuan yang Lambat:** Pemohon tidak dapat memantau status pengajuan secara *real-time* (apakah masih diproses, disetujui, atau ditolak beserta alasannya).
* **Kesulitan Rekapitulasi Data:** Bagian administrasi (Admin Sarpras) kesulitan melacak riwayat penggunaan ruangan secara terstruktur.

---

## 2. Solusi & Tujuan Sistem

Sistem ini hadir sebagai platform terpusat dengan pemisahan hak akses berbasis peran (*Role-Based Access Control*):
1. **Katalog Fasilitas Terpusat:** Menampilkan seluruh daftar ruangan aktif lengkap dengan informasi gedung, kapasitas maksimum, dan daftar fasilitas pendukung (*amenities*).
2. **Validasi Anti-Bentrok Otomatis (*Overlap Detection*):** Mesin validasi di sisi server menolak setiap pengajuan yang beririsan waktu dengan reservasi berstatus `PENDING` maupun `APPROVED`.
3. **Pelacakan Status *Real-Time*:** Pemohon dapat memantau riwayat pengajuan, melihat catatan penolakan dari admin, hingga membatalkan pengajuan secara mandiri sebelum diproses.
4. **Manajemen Persetujuan Admin:** Admin dapat meninjau pengajuan masuk, menyetujui atau menolak dengan catatan resmi, serta mengelola master data ruangan.

---

## 3. Aktor Sistem & Rincian Kegiatannya

Sistem melibatkan **3 aktor utama** (2 aktor pengguna dan 1 aktor sistem otomatis) dengan pembagian wewenang dan aktivitas sebagai berikut:

| Aktor | Role di Sistem | Deskripsi Peran | Daftar Kegiatan Utama (*Activities*) |
| :--- | :--- | :--- | :--- |
| **Pemohon** *(Mahasiswa / Dosen / Organisasi)* | `USER` | Civitas akademika yang membutuhkan ruangan atau fasilitas kampus untuk kegiatan akademik maupun non-akademik. | • Melakukan registrasi akun dan login ke sistem.<br>• Menjelajahi katalog ruangan aktif (`/rooms`) serta melakukan pencarian/filter berdasarkan gedung dan kapasitas.<br>• Melihat detail spesifikasi ruangan, fasilitas (*amenities*), dan slot jadwal yang sudah terisi pada tanggal tertentu (`/rooms/[id]`).<br>• Mengajukan permohonan peminjaman ruangan dengan mengisi tanggal, jam mulai–selesai, nama kegiatan, dan jumlah peserta.<br>• Memantau status pengajuan (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`) di halaman riwayat (`/reservations`).<br>• Membatalkan pengajuan secara mandiri selama status masih `PENDING`. |
| **Admin Sarpras** *(Pengelola Fasilitas)* | `ADMIN` | Staf atau pengelola sarana prasarana kampus yang berwenang memvalidasi peminjaman dan mengelola data ruangan. | • Masuk ke sistem menggunakan akun administrator.<br>• Melihat seluruh daftar pengajuan reservasi yang masuk dari berbagai pemohon.<br>• Memverifikasi kelayakan acara dan menyetujui (`APPROVED`) atau menolak (`REJECTED`) pengajuan disertai catatan/alasan.<br>• Mengelola master data ruangan/fasilitas (menambah ruangan baru, memperbarui kapasitas/fasilitas, dan mengatur status aktif ruangan). |
| **Sistem Otomatis** *(Server & Middleware)* | `SYSTEM` | Mesin validasi *backend* dan penjaga keamanan rute yang berjalan otomatis di latar belakang. | • Memverifikasi sesi JWT (`session_token`) dan membatasi akses halaman sesuai hak akses peran via `middleware.ts`.<br>• Melakukan pengecekan irisan waktu (*overlap detection*) secara otomatis saat pengajuan dikirim (`POST /api/reservations`).<br>• Menolak pengajuan yang berbenturan jadwal atau melebihi kapasitas ruangan dengan respons `HTTP 409 Conflict`. |

---

## 4. Alur Proses Bisnis (*Business Process Flow*)

```text
[Pemohon Login] 
       │
       ▼
[Eksplorasi Katalog Ruangan (/rooms)] ──► Filter Gedung & Kapasitas
       │
       ▼
[Pilih Ruangan & Cek Jadwal Terpakai (/rooms/[id])]
       │
       ▼
[Isi Form Pengajuan] ──► Validasi Sistem (Cek Bentrok & Kapasitas)
       │                        │
       │ (Lolos Validasi)       ├─► [Bentrok / Penuh] ──► Tolak (HTTP 409 Conflict)
       ▼
[Status: PENDING] ──► Pemohon dapat membatalkan (Status: CANCELLED)
       │
       ▼
[Verifikasi Admin Sarpras]
       ├──► Disetujui ──► [Status: APPROVED] (Jadwal terkunci di sistem)
       └──► Ditolak   ──► [Status: REJECTED] + Catatan Alasan Penolakan
```

### Rincian Tahapan Proses Bisnis:
1. **Autentikasi & Otorisasi:** Pengguna masuk menggunakan akun kampus (`USER` atau `ADMIN`). Sesi dikelola menggunakan JWT yang disimpan dalam *HTTP-only cookie* (`session_token`).
2. **Pencarian & Pemilihan Ruangan:** Pemohon membuka halaman `/rooms`, memfilter ruangan berdasarkan gedung atau kapasitas peserta, lalu memilih ruangan yang sesuai.
3. **Pengecekan Slot & Pengajuan:** Pada halaman detail (`/rooms/[id]`), pemohon melihat daftar jadwal yang sudah terisi pada tanggal tujuan sebelum mengisi formulir peminjaman.
4. **Validasi Anti-Bentrok:** Saat formulir dikirim ke `POST /api/reservations`, sistem memeriksa irisan waktu (`startTime < existingEndTime && endTime > existingStartTime`) untuk ruangan dan tanggal yang sama. Jika aman, data disimpan dengan status `PENDING`.
5. **Tinjauan & Keputusan Admin:** Admin memverifikasi kelayakan pengajuan. Jika disetujui (`APPROVED`), slot waktu resmi terkunci; jika ditolak (`REJECTED`), sistem menampilkan alasan penolakan di halaman riwayat pemohon (`/reservations`).

---

## 5. Arsitektur & *Tech Stack*

| Lapisan | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework Utama** | Next.js 16 (App Router) | *Server Components*, *Route Handlers*, dan `<Suspense>` *streaming* |
| **Bahasa Pemrograman** | TypeScript | *Static type-checking* untuk keamanan kode |
| **Database & ORM** | MySQL & Prisma ORM | Pengelolaan skema `User`, `Facility`, dan `Reservation` |
| **Autentikasi & Keamanan** | `jose` (JWT) & `bcryptjs` | Hashing password dan proteksi rute via `middleware.ts` |
| **Styling & UI** | Tailwind CSS & shadcn/ui | Desain *light airy* modern dengan aksen *Royal Blue* |

---

## 6. Struktur Direktori Utama

```text
├── prisma/
│   ├── schema.prisma              # Definisi model User, Facility, dan Reservation
│   └── seed.ts                    # Data awal ruangan & akun demo
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/              # Endpoint login, register, dan logout
│   │   │   └── reservations/      # Endpoint pengajuan & pembatalan reservasi
│   │   ├── login/                 # Halaman masuk sistem (dengan akun demo)
│   │   ├── register/              # Halaman pendaftaran akun baru
│   │   ├── rooms/
│   │   │   ├── page.tsx           # Katalog ruangan & filter pencarian
│   │   │   └── [id]/page.tsx      # Detail ruangan & form pengajuan
│   │   └── reservations/
│   │       └── page.tsx           # Riwayat status reservasi pemohon
│   ├── components/                # Komponen UI reusable (Navbar, dll.)
│   ├── lib/
│   │   ├── auth.ts                # Utilitas enkripsi & pembacaan sesi JWT
│   │   └── prisma.ts              # Singleton instance Prisma Client
│   └── middleware.ts              # Proteksi rute & pengalihan berbasis role
```

---

## 7. Panduan Instalasi & Menjalankan Proyek

### Prasyarat
* **Node.js** versi 18.18 atau lebih baru
* **MySQL Server** aktif (lokal maupun *cloud*)

### Langkah Instalasi
1. **Clone repositori dan masuk ke direktori proyek:**
   ```bash
   git clone <url-repositori-anda>
   cd <nama-folder-proyek>
   ```

2. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi variabel lingkungan (`.env`):**
   Buat file `.env` di *root* proyek dan sesuaikan koneksi database serta kunci rahasia JWT:
   ```env
   DATABASE_URL="mysql://root:password@localhost:3306/reservasi_kampus"
   JWT_SECRET="rahasia_jwt_kampus_yang_aman"
   ```

4. **Sinkronisasi skema database dan jalankan *seeding*:**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

5. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Akses aplikasi melalui browser di `http://localhost:3000`.

---

## 8. Akun Demo Pengujian

Setelah menjalankan `npx prisma db seed`, gunakan kredensial berikut untuk menguji alur sistem:

| Peran (*Role*) | Email | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Pemohon (`USER`)** | `rizal@mhs.kampus.ac.id` | `password123` | Melihat katalog, mengajukan & membatalkan reservasi |
| **Admin (`ADMIN`)** | `admin@kampus.ac.id` | `password123` | Mengelola ruangan & menyetujui/menolak pengajuan |
