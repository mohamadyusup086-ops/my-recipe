// Penanganan error terpusat: semua error diubah menjadi respons JSON
// { message, errors? } dengan kode status yang sesuai.
const multer = require('multer');
const env = require('../config/env');
const HttpError = require('../utils/httpError');

const DB_DOWN_CODES = new Set([
  'ECONNREFUSED',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ETIMEDOUT',
]);

function notFound(req, res) {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    const body = { message: err.message };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }

  // Body JSON rusak, mis. kurang tanda kutip.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Ukuran data terlalu besar' });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: `Ukuran foto maksimal ${env.maxPhotoSizeMb} MB` });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ message: 'Kirim satu foto pada field bernama "photo"' });
    }
    return res.status(400).json({ message: `Upload gagal: ${err.message}` });
  }

  if (DB_DOWN_CODES.has(err.code)) {
    console.error('Database error:', err.code, err.message);
    return res.status(503).json({ message: 'Database tidak dapat diakses. Coba lagi nanti.' });
  }

  console.error(err);
  return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
}

module.exports = { notFound, errorHandler };
