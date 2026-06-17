# Panduan Instalasi Sistem POS Toko (Store POS System)

Sistem Informasi Penjualan Toko dibangun menggunakan Nuxt 3 (Frontend) dan Express.js (Backend) dengan database MySQL dan Prisma ORM.

## Prasyarat
Sebelum memulai, pastikan perangkat Anda telah terinstall:
- **Node.js**: Versi 18 atau lebih baru.
- **MySQL**: Versi 8.0 atau lebih baru (sedang berjalan).
- **NPM**: Versi 9 atau lebih baru.

---

## 1. Konfigurasi Database

1. Buka database client Anda (misal: phpMyAdmin, DBeaver, atau MySQL CLI).
2. Buat database baru bernama `toko_pos_db`:
   ```sql
   CREATE DATABASE toko_pos_db;
   ```

---

## 2. Instalasi Backend

1. Masuk ke direktori backend:
   ```bash
   cd backend
   ```
2. Salin template `.env` dan sesuaikan dengan konfigurasi MySQL lokal Anda:
   ```bash
   # Di dalam backend/.env
   DATABASE_URL="mysql://username:password@127.0.0.1:3306/toko_pos_db"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL="http://localhost:3000"
   ```
   *Catatan: Pastikan meng-url-encode password jika mengandung karakter khusus (misal `/` diubah menjadi `%2F`).*

3. Jalankan migrasi database Prisma untuk menyinkronkan tabel:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Jalankan perintah seeder untuk mengisi data demo awal (users, produk, kategori, pelanggan):
   ```bash
   npx prisma db seed
   ```

---

## 3. Instalasi Frontend

1. Masuk ke direktori frontend:
   ```bash
   cd ../frontend
   ```
2. Pasang semua dependensi proyek:
   ```bash
   npm install
   ```

---

## 4. Menjalankan Aplikasi di Mode Development

Anda dapat menjalankan backend dan frontend secara bersamaan dari root folder menggunakan script monorepo:
1. Kembali ke root folder:
   ```bash
   cd ..
   ```
2. Jalankan perintah start dev:
   ```bash
   npm run dev
   ```
   *Script ini menggunakan `concurrently` untuk menyalakan:*
   - Backend: [http://localhost:3001](http://localhost:3001)
   - Frontend Nuxt: [http://localhost:3000](http://localhost:3000)

---

## 5. Akun Uji Coba (Demo Accounts)

Gunakan akun berikut untuk login dan menguji sistem:

| Peran (Role) | Email | Kata Sandi | Hak Akses |
|--------------|-------|------------|-----------|
| **Admin** | `admin@tokoku.com` | `password123` | Akses penuh (termasuk kelola staff/user) |
| **Kasir** | `kasir@tokoku.com` | `password123` | Hanya akses POS Kasir, Pelanggan, & Riwayat Transaksi |
| **Manajer** | `manajer@tokoku.com` | `password123` | Akses Dashboard, Stok, Produk, Supplier, & Laporan |
