// Middleware JWT: memastikan request membawa token yang valid
// dengan header "Authorization: Bearer <token>".
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Akses ditolak. Silakan login terlebih dahulu.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new HttpError(401, 'Sesi telah berakhir. Silakan login kembali.');
    }
    throw new HttpError(401, 'Token tidak valid. Silakan login kembali.');
  }

  // Pastikan akun pemilik token masih ada.
  const [rows] = await pool.query('SELECT id, name, email FROM users WHERE id = ?', [payload.id]);
  if (rows.length === 0) {
    throw new HttpError(401, 'Akun tidak ditemukan. Silakan login kembali.');
  }

  req.user = rows[0];
  next();
}

module.exports = requireAuth;
