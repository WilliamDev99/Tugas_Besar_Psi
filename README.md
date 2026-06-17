# Sistem Informasi Penjualan Toko (Store POS System)

Aplikasi POS Kasir dan Manajemen Penjualan Toko berbasis web modern dengan menggunakan arsitektur monorepo **Nuxt 3** dan **Express.js** full TypeScript.

## Fitur Utama

- 🔐 **Autentikasi & RBAC (Role-Based Access Control)**: Peran khusus untuk **Admin** (kelola staff & setting), **Manajer** (stok barang & laporan), dan **Kasir** (checkout POS cepat).
- 🛒 **POS / Kasir Interface**: Layar penjualan responsif dilengkapi dengan input diskon, kalkulasi pajak otomatis, dan cetak bukti struk belanja fisik maupun pdf.
- 📦 **Manajemen Master Data**: Kontrol penuh untuk Produk (disertai upload gambar), Kategori, Supplier, dan Pelanggan (sistem poin loyalitas).
- 📈 **Stok & Restock**: Pencatatan pembelian stok baru (Purchase Order) yang otomatis menambah kuantitas barang fisik.
- 📊 **Dashboard Analisis**: Visualisasi diagram garis tren penjualan vs pembelian mingguan dan diagram batang 5 produk terlaris menggunakan **Chart.js**.
- 📋 **Pelaporan Finansial**: Laporan Penjualan Harian, Laporan Stok (Valuasi Aset), dan Laporan Laba Rugi (Perhitungan Margin Keuntungan & COGS).
- 📥 **Ekspor Data**: Download laporan finansial langsung dalam format **PDF** dan **Excel**.

---

## Struktur Folder Proyek

```
Tugas Besar Psi/
├── backend/        # Express.js + TypeScript Backend (Prisma ORM + MySQL)
├── frontend/       # Nuxt 3 + TypeScript Frontend (PrimeVue + Tailwind CSS)
├── docs/           # Panduan Instalasi, API Reference, & Deployment
├── package.json    # Konfigurasi Monorepo Workspaces
└── README.md       # Dokumentasi Proyek Utama
```

---

## Panduan Cepat Menjalankan Aplikasi Lokal

1. **Persiapan Database**: Buat database MySQL baru bernama `toko_pos_db`.
2. **Setup Env**: Sesuaikan koneksi database di file `backend/.env`.
3. **Instalasi Backend & Database**:
   ```bash
   cd backend
   npx prisma migrate dev --name init
   npx prisma db seed
   ```
4. **Instalasi Frontend**:
   ```bash
   cd ../frontend
   npm install
   ```
5. **Jalankan Aplikasi (Mode Dev)**:
   Kembali ke direktori root, lalu jalankan:
   ```bash
   npm run dev
   ```

*Untuk instruksi instalasi lengkap, silakan kunjungi: [docs/INSTALLATION.md](file:///c:/Users/PC/OneDrive/Desktop/Tugas%20Besar%20Psi/docs/INSTALLATION.md)*
