// Fungsi bantu validasi input.
const HttpError = require('./httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmail(value) {
  return EMAIL_RE.test(value);
}

// Mengubah nilai apa pun menjadi string yang sudah di-trim ('' jika kosong).
function str(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

// Mengembalikan bilangan bulat dalam rentang [min, max], atau null jika tidak valid.
function intInRange(value, min, max) {
  if (value === '' || value === null || value === undefined || typeof value === 'boolean') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

// Bahan/langkah boleh dikirim sebagai teks (satu baris per item) atau array.
// Hasilnya array item yang sudah di-trim tanpa baris kosong.
function toLines(value) {
  let items = [];
  if (Array.isArray(value)) items = value;
  else if (typeof value === 'string') items = value.split(/\r?\n/);
  return items.map((item) => str(item)).filter(Boolean);
}

// Validasi parameter :id pada URL.
function parseId(value, label = 'ID') {
  const id = intInRange(value, 1, 4294967295);
  if (id === null) throw new HttpError(400, `${label} tidak valid`);
  return id;
}

// Lempar error 400 jika ada pesan validasi.
function throwIfErrors(errors) {
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Data yang dikirim tidak valid', errors);
  }
}

module.exports = { isEmail, str, intInRange, toLines, parseId, throwIfErrors };
