# My Recipe — Frontend Mobile (React Native + Expo)

Aplikasi mobile **My Recipe** menggunakan **React Native**, **Expo**, **Expo Router**, dan **Redux Toolkit**.

## Struktur Folder

```
frontend/
├── app/
│   ├── _layout.tsx                  # Root layout, Redux Provider & protected routes
│   ├── index.tsx                    # Redirect awal berdasarkan status login
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx                # 1. Halaman Masuk
│   │   └── register.tsx             # 2. Halaman Daftar
│   └── (private)/
│       ├── _layout.tsx
│       ├── (tabs)/
│       │   ├── _layout.tsx          # Bilah navigasi bawah (5 tab)
│       │   ├── index.tsx            # 3. Beranda
│       │   ├── explore.tsx          # 4. Jelajahi
│       │   ├── add.tsx              # Tombol Tambah (+) -> Tambah Resep
│       │   ├── favorites.tsx        # 8. Favorit
│       │   └── profile.tsx          # 9. Profil & Pengaturan akun
│       └── recipe/
│           ├── [id].tsx             # 5. Detail Resep (Video YouTube + Pengingat)
│           ├── create.tsx           # 6. Tambah Resep (Kamera/Galeri)
│           └── edit/[id].tsx        # 7. Edit Resep
└── src/
    ├── api.ts                       # Klien REST API (fetch)
    ├── session.ts                   # Penyimpanan token (SecureStore / localStorage)
    ├── authSlice.ts                 # Redux slice autentikasi & profil
    ├── recipesSlice.ts              # Redux slice resep, kategori & favorit
    ├── store.ts                     # Redux Toolkit store
    ├── photoPicker.ts               # Fitur mobile: kamera & galeri
    ├── notifications.ts             # Fitur mobile: pengingat lokal
    ├── theme.ts                     # Warna & radius antarmuka
    ├── types.ts                     # Tipe TypeScript
    └── components/                  # RecipeCard, CategoryChips, YoutubePlayerCard, RecipeForm
```

## Persiapan & Menjalankan Aplikasi

1. Pastikan **backend** sudah berjalan (`cd backend && npm run dev`).
2. Salin `.env.example` menjadi `.env` lalu sesuaikan `EXPO_PUBLIC_API_URL`:
   - **Web** (browser di komputer yang sama): `http://localhost:3000/api`
   - **Android Emulator**: `http://10.0.2.2:3000/api`
   - **HP Android fisik** (Expo Go, Wi-Fi sama dengan komputer): `http://<IP-LOKAL-KOMPUTER>:3000/api`
     *(IP lokal komputer langsung ditampilkan saat menjalankan backend.)*
3. Pasang dependency:
   ```bash
   npm install
   ```
4. Jalankan Expo:
   ```bash
   npm start          # scan QR di Expo Go (Android) atau tekan w untuk Web
   npm run android    # buka langsung di Android Emulator
   npm run web        # buka di browser
   ```
