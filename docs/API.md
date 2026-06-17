# REST API Documentation — POS System

Semua endpoint API backend diakses melalui base URL: `http://localhost:3001/api`

---

## 1. Modul Autentikasi

### Login
- **Endpoint**: `POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "admin@tokoku.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "id": 1,
        "name": "Administrator",
        "email": "admin@tokoku.com",
        "role": "ADMIN"
      },
      "token": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi..."
    }
  }
  ```

### Refresh Token
- **Endpoint**: `POST /auth/refresh`
- **Request Body**:
  ```json
  {
    "refreshToken": "eyJhbGciOi..."
  }
  ```

### Get Current User Profile
- **Endpoint**: `GET /auth/me`
- **Headers**: `Authorization: Bearer <token>`

---

## 2. Modul Produk & Master Data

### Ambil Semua Kategori
- **Endpoint**: `GET /categories`
- **Query Params**: `page`, `limit`, `search`

### Tambah Produk
- **Endpoint**: `POST /products`
- **Headers**: `Content-Type: multipart/form-data`
- **Request Body (Form Data)**:
  - `sku`: MKN-003
  - `name`: Kopi Susu
  - `categoryId`: 1
  - `purchasePrice`: 4000
  - `sellingPrice`: 6000
  - `stock`: 50
  - `minStock`: 10
  - `unit`: cup
  - `isActive`: true
  - `image`: [File Upload]

---

## 3. Transaksi & POS Checkout

### Proses POS Checkout
- **Endpoint**: `POST /transactions`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "customerId": 1,
    "discount": 5000,
    "tax": 3000,
    "paidAmount": 50000,
    "paymentMethod": "CASH",
    "items": [
      {
        "productId": 2,
        "quantity": 3
      },
      {
        "productId": 4,
        "quantity": 1
      }
    ]
  }
  ```

---

## 4. Modul Laporan & Ekspor

### Ekspor Laporan PDF
- **Endpoint**: `GET /reports/export/pdf/:type`
- **Params**: `:type` dapat berupa `sales`, `stock`, atau `profit-loss`
- **Query Params**: `startDate`, `endDate`

### Ekspor Laporan Excel
- **Endpoint**: `GET /reports/export/excel/:type`
- **Params**: `:type` dapat berupa `sales`, `stock`, atau `profit-loss`
- **Query Params**: `startDate`, `endDate`
