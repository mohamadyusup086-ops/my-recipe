# My Recipe

> **Berbagi Resep, Masak Lebih Mudah!**

Aplikasi mobile Android untuk menyimpan, mengelompokkan, mencari, dan mengikuti resep masakan secara terstruktur (bahan beserta takaran, langkah memasak, foto, kategori, daftar favorit, pengingat memasak, serta tautan video tutorial YouTube opsional).

Proyek ini dibuat untuk memenuhi **Tugas Mini Project** mata kuliah **Mobile Multi Platform / Mobile Programming**, Program Studi Teknik Informatika, Fakultas Sains dan Teknologi, Universitas Muhammadiyah Sukabumi (2026).

## Anggota Kelompok

| Nama | NIM | Peran |
| --- | --- | --- |
| Mohamad Yusup | 2440511006 | Backend & Database |
| Bembie Marvie Yuansa | 2430511088 | Frontend & Integrasi |
| Zakwan Abdurahman | 2430511043 | UI/UX, Fitur Mobile & Pengujian |

**Dosen Pengampu:** Prajoko, M.Kom.

## Teknologi

- **Backend:** Node.js, Express.js, MySQL (`mysql2`), JWT (`jsonwebtoken`), `bcryptjs`, `multer`
- **Frontend (Tugas 3):** React Native, Expo, Expo Router, Redux Toolkit
- **Pengujian:** Postman & Black Box Testing

## Struktur Proyek

```
my-recipe/
├── backend/       # REST API Express.js, schema.sql, dan Postman Collection
└── frontend/      # Aplikasi mobile React Native Expo (Tugas 3)
```

## Menjalankan Backend

Panduan lengkap instalasi, konfigurasi `.env`, import `schema.sql`, daftar endpoint, dan pengujian Postman tersedia di [`backend/README.md`](backend/README.md).

Ringkasnya:
```bash
cd backend
cp .env.example .env      # lalu isi JWT_SECRET & konfigurasi MySQL
npm install
npm run dev
```

Import koleksi Postman dari [`backend/postman/My_Recipe_API.postman_collection.json`](backend/postman/My_Recipe_API.postman_collection.json) untuk menguji seluruh endpoint.

## Progres Pengerjaan

- [x] **Tugas 1:** Proposal, analisis kebutuhan, wireframe, ERD, dan arsitektur
- [x] **Tugas 2:** Database MySQL (`schema.sql`), REST API Express.js, JWT, upload foto, validasi YouTube URL, dan Postman Collection
- [x] **Tugas 3:** Implementasi frontend React Native (Expo, Expo Router, Redux Toolkit) & integrasi API
- [ ] **Tugas 4:** Fitur mobile (kamera/galeri & notifikasi lokal), integrasi penuh, dan Black Box Testing
- [ ] **Tugas 5:** Finalisasi, laporan akhir, dan presentasi demo
 