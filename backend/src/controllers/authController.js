// Register, login, logout, dan profil pengguna.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { isEmail, str, throwIfErrors } = require('../utils/validation');

const BCRYPT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign({ id: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email, created_at: row.created_at };
}

function validateName(name, errors) {
  if (name.length < 2 || name.length > 100) errors.name = 'Nama harus 2–100 karakter';
}

function validateEmail(email, errors) {
  if (!email) errors.email = 'Email wajib diisi';
  else if (email.length > 150 || !isEmail(email)) errors.email = 'Format email tidak valid';
}

// bcrypt hanya memakai 72 byte pertama, jadi panjang kata sandi dibatasi.
function validatePassword(password, errors, field = 'password') {
  if (password.length < 8) errors[field] = 'Kata sandi minimal 8 karakter';
  else if (Buffer.byteLength(password) > 72) errors[field] = 'Kata sandi maksimal 72 karakter';
}

// POST /api/auth/register
async function register(req, res) {
  const body = req.body ?? {};
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  const errors = {};
  validateName(name, errors);
  validateEmail(email, errors);
  validatePassword(password, errors);
  throwIfErrors(errors);

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    throw new HttpError(409, 'Email sudah terdaftar', { email: 'Email sudah terdaftar' });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash],
  );

  const [rows] = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [
    result.insertId,
  ]);
  const user = rows[0];

  res.status(201).json({
    message: 'Registrasi berhasil',
    data: { token: signToken(user), user: publicUser(user) },
  });
}

// POST /api/auth/login
async function login(req, res) {
  const body = req.body ?? {};
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  const errors = {};
  if (!email) errors.email = 'Email wajib diisi';
  if (!password) errors.password = 'Kata sandi wajib diisi';
  throwIfErrors(errors);

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?',
    [email],
  );
  const user = rows[0];

  // Pesan dibuat sama agar tidak membocorkan email mana yang terdaftar.
  const valid = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!valid) throw new HttpError(401, 'Email atau kata sandi salah');

  res.json({
    message: 'Login berhasil',
    data: { token: signToken(user), user: publicUser(user) },
  });
}

// POST /api/auth/logout
// JWT bersifat stateless: sesi diakhiri dengan menghapus token di aplikasi.
// Endpoint ini memastikan token masih valid dan memberi konfirmasi ke klien.
async function logout(req, res) {
  res.json({ message: 'Logout berhasil. Hapus token yang tersimpan di aplikasi.' });
}

async function loadProfile(userId) {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.created_at,
            (SELECT COUNT(*) FROM recipes r WHERE r.user_id = u.id) AS recipe_count,
            (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) AS favorite_count
       FROM users u
      WHERE u.id = ?`,
    [userId],
  );
  const row = rows[0];
  return {
    ...publicUser(row),
    recipe_count: Number(row.recipe_count),
    favorite_count: Number(row.favorite_count),
  };
}

// GET /api/auth/me
async function me(req, res) {
  res.json({ data: await loadProfile(req.user.id) });
}

// PUT /api/auth/me  (edit profil: nama, email, dan/atau kata sandi)
async function updateMe(req, res) {
  const body = req.body ?? {};
  const errors = {};
  const fields = [];
  const values = [];

  if (body.name !== undefined) {
    const name = str(body.name);
    validateName(name, errors);
    fields.push('name = ?');
    values.push(name);
  }

  if (body.email !== undefined) {
    const email = str(body.email).toLowerCase();
    validateEmail(email, errors);
    if (!errors.email && email !== req.user.email) {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ?', [
        email,
        req.user.id,
      ]);
      if (existing.length > 0) errors.email = 'Email sudah dipakai akun lain';
    }
    fields.push('email = ?');
    values.push(email);
  }

  if (body.new_password !== undefined) {
    const newPassword = typeof body.new_password === 'string' ? body.new_password : '';
    const currentPassword = typeof body.current_password === 'string' ? body.current_password : '';
    validatePassword(newPassword, errors, 'new_password');

    if (!currentPassword) {
      errors.current_password = 'Kata sandi lama wajib diisi';
    } else {
      const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
      if (!(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
        errors.current_password = 'Kata sandi lama salah';
      }
    }
    if (!errors.new_password && !errors.current_password) {
      fields.push('password_hash = ?');
      values.push(await bcrypt.hash(newPassword, BCRYPT_ROUNDS));
    }
  }

  throwIfErrors(errors);
  if (fields.length === 0) {
    throw new HttpError(400, 'Tidak ada data yang diubah. Kirim name, email, atau new_password.');
  }

  await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, [...values, req.user.id]);
  res.json({ message: 'Profil berhasil diperbarui', data: await loadProfile(req.user.id) });
}

module.exports = { register, login, logout, me, updateMe };
