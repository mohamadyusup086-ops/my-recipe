# My Recipe — Backend REST API

Backend REST API untuk aplikasi mobile **My Recipe** menggunakan **Express.js**, **MySQL**, **JWT**, dan **Multer**.

## Struktur Folder

```
backend/
├── postman/
│   └── My_Recipe_API.postman_collection.json
├── src/
│   ├── config/        # Konfigurasi .env dan pool koneksi MySQL
│   ├── controllers/   # Logika auth, categories, recipes, favorites
│   ├── middleware/    # Autentikasi JWT, upload foto, error handler
│   ├── routes/        # Daftar endpoint /api/*
│   ├── utils/         # Validasi input, parser tautan YouTube, HttpError
│   ├── app.js         # Setup Express
│   └── server.js      # Entry point server
├── uploads/           # Penyimpanan berkas foto resep
├── .env.example       # Contoh variabel lingkungan
├── package.json
└── schema.sql         # Skema database & data awal kategori
```

## Persiapan & Instalasi

1. **Aktifkan MySQL** (misalnya lewat Laragon).
2. **Import database** dengan menjalankan `schema.sql` melalui HeidiSQL, phpMyAdmin, atau MySQL CLI:
   ```sql
   SOURCE d:/laragon/www/my-recipe/backend/schema.sql;
   ```
3. **Salin konfigurasi environment**:
   ```bash
   cp .env.example .env
   ```
   Lalu isi `JWT_SECRET` dengan teks acak minimal 32 karakter serta sesuaikan koneksi MySQL jika berbeda dari default Laragon.
4. **Pasang dependency**:
   ```bash
   npm install
   ```
5. **Jalankan server**:
   ```bash
   npm run dev     # mode pengembangan (auto-reload)
   npm start       # mode normal
   ```
   Server berjalan di `http://localhost:3000/api`.

## Daftar Endpoint

Semua endpoint selain `/api/health`, `/api/auth/register`, dan `/api/auth/login` wajib menyertakan header `Authorization: Bearer <token>`.

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/api/health` | Cek status server |
| `POST` | `/api/auth/register` | Daftar akun baru (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Login dan memperoleh JWT |
| `POST` | `/api/auth/logout` | Konfirmasi logout |
| `GET` | `/api/auth/me` | Profil pengguna + jumlah resep & favorit |
| `PUT` | `/api/auth/me` | Ubah profil (`name`, `email`, `current_password`, `new_password`) |
| `GET` | `/api/categories` | Daftar kategori resep global |
| `GET` | `/api/recipes` | Daftar resep (query: `q`, `category_id`, `mine=true`, `page`, `limit`) |
| `POST` | `/api/recipes` | Tambah resep baru (mendukung `video_url` YouTube opsional) |
| `GET` | `/api/recipes/:id` | Detail resep |
| `PUT` | `/api/recipes/:id` | Ubah resep (khusus pemilik) |
| `DELETE` | `/api/recipes/:id` | Hapus resep beserta fotonya (khusus pemilik) |
| `POST` | `/api/recipes/:id/photo` | Unggah/ganti foto resep (`multipart/form-data`, field `photo`, JPG/PNG/WEBP maks 2 MB) |
| `DELETE` | `/api/recipes/:id/photo` | Hapus foto resep (khusus pemilik) |
| `GET` | `/api/favorites` | Daftar resep favorit akun aktif |
| `POST` | `/api/favorites` | Tambah resep ke favorit (`{ "recipe_id": 1 }`) |
| `DELETE` | `/api/favorites/:recipeId` | Hapus resep dari favorit |

## Pengujian dengan Postman

1. Import file `postman/My_Recipe_API.postman_collection.json` ke Postman.
2. Pastikan server backend sudah berjalan (`npm run dev`).
3. Jalankan request secara berurutan dari folder **01. Health & Auth** hingga **05. Cleanup** (token dan `recipeId` otomatis tersimpan ke variabel koleksi).
4. Pada request **Upload Foto Resep**, pilih file gambar JPG/PNG/WEBP dari komputer pada field `photo`.

> **Catatan Pengumpulan:** Jangan sertakan folder `node_modules/`, file `.env` asli, token aktif, maupun foto pribadi saat mengumpulkan proyek.
