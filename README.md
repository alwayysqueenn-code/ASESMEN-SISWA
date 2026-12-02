# Aplikasi Pendataan Kondisi dan Dukungan Siswa

## Deskripsi
Aplikasi berbasis web untuk mendata kondisi siswa dan memberikan dukungan melalui tindak lanjut petugas. Aplikasi memiliki dua hak akses, yaitu siswa dan petugas.

## Teknologi
- Node.js
- Express.js
- MySQL
- EJS
- HTML dan CSS

## Fitur

### Siswa
- Login dan logout
- Mengisi dan mengubah formulir pengajuan
- Melihat status pengajuan
- Melihat pesan tindak lanjut dari petugas

### Petugas
- Login dan logout
- Melihat dashboard jumlah pengajuan
- Melihat daftar dan detail pengajuan siswa
- Mengubah status pengajuan
- Mengisi pesan tindak lanjut dan catatan internal
- Mengekspor laporan PDF
- Melihat audit log

## Database
Database yang digunakan adalah `asesmen`, dengan tiga tabel:
- `users`
- `pengajuan`
- `audit_log`

File skema database: `skema.sql`

## Cara Menjalankan Aplikasi

1. Pastikan Node.js dan MySQL sudah terinstal.
2. Jalankan MySQL.
3. Import file `skema.sql` ke database.
4. Pastikan konfigurasi database pada file `.env` sudah sesuai.
5. Buka terminal pada folder project.
6. Install dependency dengan perintah:

   `npm install`

7. Buat akun dummy dengan perintah:

   `npm run seed`

8. Jalankan aplikasi dengan perintah:

   `npm start`

9. Buka browser dan akses:

   `http://localhost:3000/login`

## Akun Dummy

| Role | Username | Password |
|---|---|---|
| Siswa 1 | siswa1 | siswa123 |
| Siswa 2 | siswa2 | siswa123 |
| Petugas | petugas1 | petugas123 |

## Keamanan
- Password disimpan dalam bentuk hash menggunakan bcrypt.
- Siswa hanya dapat melihat pengajuan miliknya sendiri.
- Catatan internal petugas tidak ditampilkan kepada siswa.
- Halaman petugas dilindungi pemeriksaan role.
- Query database menggunakan placeholder.
- Aktivitas pengguna dicatat dalam audit log.

## Pengembang
Nama: Queen Nasya Ashila  
Kelas: XI RPL C  
Absen: 24
