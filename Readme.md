# Ecommerce API

API backend sederhana untuk aplikasi e-commerce menggunakan Node.js, Express, dan MySQL.

## Fitur

- Autentikasi & otorisasi JWT (role: buyer, seller)
- Manajemen user (register, login)
- Manajemen produk (CRUD produk oleh seller)
- Keranjang belanja (cart) untuk buyer
- Checkout & riwayat pesanan (order)

## Struktur Folder

```
ecommerce-api/
  .env
  app.js
  db.js
  package.json
  controllers/
    cartController.js
    orderController.js
    productController.js
    userController.js
  middleware/
    authMiddleware.js
  routes/
    cartRoutes.js
    orderRoutes.js
    productRoutes.js
    userRoutes.js
```

## Persiapan

1. **Clone repository & masuk ke folder**
   ```sh
   git clone <repo-url>
   cd ecommerce-api
   ```

2. **Install dependencies**
   ```sh
   npm install
   ```

3. **Buat file `.env`**
   Contoh isi:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=
   DB_NAME=ecommerce_app
   JWT_SECRET=sandiwara123
   ```

4. **Siapkan database MySQL**
   - Buat database sesuai `.env` (`ecommerce_app`)
   - Buat tabel `users`, `products`, `carts`, `orders`, `order_items` sesuai kebutuhan aplikasi.

## Menjalankan Aplikasi

```sh
node app.js
```

Server akan berjalan di port 3000 (lihat [app.js](ecommerce-api/app.js)).

## Endpoint Utama

- **User**
  - `POST /api/users/register` — Register user baru
  - `POST /api/users/login` — Login user

- **Product**
  - `GET /api/products` — Lihat semua produk
  - `POST /api/products` — Tambah produk (hanya seller)
  - `PUT /api/products/:productId` — Edit produk (hanya seller)
  - `DELETE /api/products/:productId` — Hapus produk (hanya seller)

- **Cart**
  - `POST /api/cart` — Tambah ke keranjang (buyer)
  - `GET /api/cart` — Lihat keranjang (buyer)
  - `PUT /api/cart/:productId` — Update quantity (buyer)
  - `DELETE /api/cart/:productId` — Hapus dari keranjang (buyer)

- **Order**
  - `POST /api/orders` — Checkout (buyer)
  - `GET /api/orders` — Lihat riwayat pesanan (buyer/seller)

## Catatan

- Semua endpoint (kecuali register & login) membutuhkan JWT token pada header:  
  `Authorization: Bearer <token>`
- Role user (`buyer` atau `seller`) menentukan akses endpoint tertentu.

---

**Pastikan database dan tabel sudah sesuai!**
Jika ada error koneksi database, cek konfigurasi di file [.env](ecommerce-api/.env).
