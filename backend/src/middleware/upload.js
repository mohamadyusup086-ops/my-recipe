// Upload foto resep dengan multer.
// File ditampung di memori dulu, lalu isinya diperiksa (bukan hanya ekstensi/mimetype
// dari klien) sebelum ditulis ke folder uploads/ dengan nama acak.
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const multer = require('multer');
const env = require('../config/env');
const HttpError = require('../utils/httpError');

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxPhotoSizeMb * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new HttpError(400, 'Format foto harus JPG, PNG, atau WEBP'));
    }
    cb(null, true);
  },
});

// Mendeteksi jenis gambar dari "magic bytes" di awal file.
function detectImageType(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

// Menyimpan file ke uploads/ dan mengembalikan nama file-nya.
async function savePhoto(file) {
  const ext = detectImageType(file.buffer);
  if (!ext) throw new HttpError(400, 'File yang diunggah bukan gambar yang valid');

  const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${ext}`;
  await fs.mkdir(env.uploadDir, { recursive: true });
  await fs.writeFile(path.join(env.uploadDir, name), file.buffer);
  return name;
}

// Menghapus file foto lama. Kegagalan hapus tidak menggagalkan request.
async function deletePhoto(name) {
  if (!name) return;
  try {
    await fs.unlink(path.join(env.uploadDir, path.basename(name)));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn('Gagal menghapus foto:', err.message);
  }
}

module.exports = { uploadPhoto: upload.single('photo'), savePhoto, deletePhoto };
