# Panduan Deployment Produksi

Dokumen ini menjelaskan langkah-langkah men-deploy aplikasi POS Toko ke server produksi (VPS Linux/Ubuntu).

---

## 1. Persiapan Server VPS

1. Update package lists dan install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
2. Install PM2 secara global untuk mengelola proses aplikasi:
   ```bash
   sudo npm install -g pm2
   ```
3. Install Nginx untuk server reverse proxy:
   ```bash
   sudo apt-get install -y nginx
   ```

---

## 2. Setup Database MySQL di Produksi

1. Pastikan port 3306 terbuka atau gunakan koneksi internal localhost.
2. Buat user database khusus produksi dengan hak akses terbatas:
   ```sql
   CREATE DATABASE toko_pos_db;
   CREATE USER 'pos_user'@'localhost' IDENTIFIED BY 'PasswordProduksiYangSangatKuat';
   GRANT ALL PRIVILEGES ON toko_pos_db.* TO 'pos_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

---

## 3. Deploy Backend API

1. Pindahkan folder `backend` ke server VPS (misal di `/var/www/pos-backend`).
2. Buat file `.env` produksi:
   ```bash
   DATABASE_URL="mysql://pos_user:PasswordProduksiYangSangatKuat@localhost:3306/toko_pos_db"
   JWT_SECRET="ganti-dengan-kunci-jwt-acak-panjang-dan-unik"
   PORT=3001
   NODE_ENV=production
   FRONTEND_URL="http://ip-atau-domain-frontend-anda"
   ```
3. Pasang dependensi dan lakukan compile TypeScript:
   ```bash
   npm install --omit=dev
   npx prisma generate
   npm run build
   ```
4. Jalankan backend menggunakan PM2:
   ```bash
   pm2 start dist/server.js --name "pos-backend"
   pm2 save
   ```

---

## 4. Deploy Frontend Nuxt

1. Masuk ke direktori `frontend` di local machine Anda.
2. Jalankan perintah build untuk melakukan kompilasi file statis produksi:
   ```bash
   # Set base API url target backend produksi Anda
   NUXT_PUBLIC_API_BASE="http://domain-backend-anda.com/api" npm run build
   ```
3. Nuxt akan menghasilkan folder `.output`. Pindahkan isi folder `.output` ke server VPS Anda (misal di `/var/www/pos-frontend`).
4. Jalankan aplikasi frontend di server menggunakan PM2:
   ```bash
   pm2 start .output/server/index.mjs --name "pos-frontend" --env PORT=3000
   pm2 save
   ```

---

## 5. Konfigurasi Nginx Reverse Proxy

Konfigurasikan Nginx untuk mengarahkan port HTTP standard (80) ke port lokal aplikasi (3000 & 3001).
1. Edit file konfigurasi site default Nginx:
   ```bash
   sudo nano /etc/nginx/sites-available/default
   ```
2. Contoh blok server konfigurasi:
   ```nginx
   server {
       listen 80;
       server_name domain-anda.com;

       # Frontend proxy
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       # Backend API proxy
       location /api {
           proxy_pass http://localhost:3001/api;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       # Serve uploaded images directly
       location /uploads {
           alias /var/www/pos-backend/uploads;
       }
   }
   ```
3. Restart Nginx service:
   ```bash
   sudo systemctl restart nginx
   ```
