# Remedial UTS

Proyek ini adalah backend sederhana untuk sistem manajemen perpustakaan dengan fitur pencatatan lokasi peminjaman (Geolocation). Dibuat untuk memenuhi tugas Remedial UTS Pengembangan Aplikasi Web.

- Nama: Farhat Asharfillah
- NIM: 20230140093
- Kelas: B

Cara Menjalankan Aplikasi

1. Clone/Extract folder proyek ini.
2. Install Dependencies melalui terminal:
   npm install
3. Konfigurasi Database:
- Pastikan XAMPP (MySQL) sudah berjalan.
- Buat database baru di phpMyAdmin dengan nama: remedial_db.
4. Jalankan Server dengan node app.js

# Daftar Endpoint API
1. Public (Tanpa Header Auth)
- GET /api/books : Melihat daftar semua buku.
- GET /api/books/:id : Melihat detail buku.

2. Endpoint Sebagai Admin
- Header Wajib: x-user-role: admin
- POST /api/books : Menambah buku baru.
- PUT /api/books/:id : Update data buku.
- DELETE /api/books/:id : Hapus buku.

3. Endpoint Sebagai User (Peminjaman Buku)
Header Wajib: x-user-role: user & x-user-id: [Angka apa saja]
- POST /api/borrow : Meminjam buku & mencatat lokasi (Latitude/Longitude).

# Dokumentasi / Screenshot
1. Struktur Database (Tabel Books & BorrowLogs)
![DATABASE](./SS_REMEDIAL/DATABASE.png)
2. Test Endpoint: Tambah Buku (Admin)
![POST TAMBAH BUKU](./SS_REMEDIAL/POST.png)
3. Test Endpoint: Lihat Daftar Buku
![GET DAFTAR BUKU](./SS_REMEDIAL/GET.png)
4. Test Endpoint: Peminjaman dengan Lokasi (User)
![POST PEMINJAMAN BUKU OLEH USER](./SS_REMEDIAL/POST_PINJAM_BUKU.png)