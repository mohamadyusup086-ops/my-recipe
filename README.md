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
- **Frontend:** React Native, Expo, Expo Router, Redux Toolkit, `expo-secure-store`, `expo-image-picker`, `expo-notifications`, `react-native-webview`
- **Pengujian:** Postman & Black Box Testing

## Struktur Proyek

```text
my-recipe/
├── backend/                          # REST API Express.js, schema.sql, .env.example & Postman Collection
├── frontend/                         # Aplikasi mobile React Native Expo (app/, src/, assets/)
├── docs/
│   ├── Proposal_My_Recipe_Tugas1.docx
│   ├── ERD_Final_My_Recipe.png
│   └── bukti-pengujian/
│       ├── postman/                  # 9 screenshot bukti uji API (Tugas 2)
│       └── aplikasi/                 # 8 screenshot aplikasi berjalan (Tugas 3)
├── .postman/ & postman/              # Konfigurasi & koleksi v3 sinkronisasi Postman CLI
└── README.md
```

## Menjalankan Proyek

### 1. Backend
Panduan lengkap tersedia di [`backend/README.md`](backend/README.md).
```bash
cd backend
cp .env.example .env      # isi JWT_SECRET & konfigurasi MySQL
npm install
npm run dev
```

### 2. Frontend
Panduan lengkap tersedia di [`frontend/README.md`](frontend/README.md).
```bash
cd frontend
cp .env.example .env      # atur EXPO_PUBLIC_API_URL (localhost untuk web / IP lokal untuk HP)
npm install
npm start
```

## Pengujian API (Postman)

Import [`backend/postman/My_Recipe_API.postman_collection.json`](backend/postman/My_Recipe_API.postman_collection.json) ke Postman atau buka koleksi pada workspace Postman yang terhubung, lalu jalankan folder `01` hingga `05` secara berurutan.

## Progres Pengerjaan

- [x] **Tugas 1:** Proposal, analisis kebutuhan, wireframe, ERD, dan arsitektur
- [x] **Tugas 2:** Database MySQL (`schema.sql`), REST API Express.js, JWT, upload foto, validasi YouTube URL, Postman Collection, dan bukti pengujian
- [x] **Tugas 3:** Implementasi frontend React Native (Expo, Expo Router, Redux Toolkit), integrasi API, dan screenshot aplikasi
- [ ] **Tugas 4:** Fitur mobile penuh, integrasi akhir, dan tabel Black Box Testing
- [ ] **Tugas 5:** Finalisasi, laporan akhir, dan presentasi demo
