// Membaca konfigurasi dari file .env dan memvalidasinya sekali saat aplikasi dimulai.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`Variabel lingkungan ${name} belum diisi di file .env`);
  }
  return value;
}

const env = {
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'my_recipe',
  },
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  maxPhotoSizeMb: Number(process.env.MAX_PHOTO_SIZE_MB) || 2,
  uploadDir: path.resolve(__dirname, '../../uploads'),
};

if (env.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET minimal 32 karakter. Ganti nilainya di file .env');
}

module.exports = env;
