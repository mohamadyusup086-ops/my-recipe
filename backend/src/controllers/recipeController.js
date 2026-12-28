// Data resep: CRUD, pencarian, dan foto.
// Aturan hak akses:
//   - Semua pengguna yang login boleh MELIHAT semua resep.
//   - Hanya PEMILIK resep (recipes.user_id = id di token) yang boleh mengubah,
//     menghapus, dan mengganti foto resep.
const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { str, intInRange, toLines, parseId, throwIfErrors } = require('../utils/validation');
const { parseYoutubeUrl } = require('../utils/youtube');
const { savePhoto, deletePhoto } = require('../middleware/upload');

const MAX_TEXT = 5000;

// Kolom yang dipakai bersama oleh daftar, detail, dan favorit.
const SELECT_RECIPE = `
  SELECT r.id, r.user_id, u.name AS user_name, r.category_id, c.name AS category_name,
         r.title, r.description, r.cook_time, r.servings, r.ingredients, r.steps,
         r.photo_name, r.video_url, r.created_at, r.updated_at,
         (fav.id IS NOT NULL) AS is_favorite
    FROM recipes r
    JOIN users u ON u.id = r.user_id
    JOIN categories c ON c.id = r.category_id
    LEFT JOIN favorites fav ON fav.recipe_id = r.id AND fav.user_id = ?`;

function photoUrl(req, name) {
  return name ? `${req.protocol}://${req.get('host')}/uploads/${name}` : null;
}

// Mengubah baris database menjadi objek JSON yang rapi untuk aplikasi.
function formatRecipe(req, row, { detail = false } = {}) {
  const video = row.video_url ? parseYoutubeUrl(row.video_url) : null;
  const recipe = {
    id: row.id,
    title: row.title,
    description: row.description,
    cook_time: row.cook_time,
    servings: row.servings,
    category: { id: row.category_id, name: row.category_name },
    author: { id: row.user_id, name: row.user_name },
    photo_name: row.photo_name,
    photo_url: photoUrl(req, row.photo_name),
    video_url: row.video_url,
    video_id: video ? video.id : null,
    is_favorite: Boolean(row.is_favorite),
    is_owner: row.user_id === req.user.id,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
  if (detail) {
    recipe.ingredients = row.ingredients;
    recipe.ingredients_list = toLines(row.ingredients);
    recipe.steps = row.steps;
    recipe.steps_list = toLines(row.steps);
  }
  return recipe;
}

async function findRecipe(userId, recipeId) {
  const [rows] = await pool.query(`${SELECT_RECIPE} WHERE r.id = ?`, [userId, recipeId]);
  return rows[0] || null;
}

// Ambil resep dan pastikan pengguna adalah pemiliknya.
async function findOwnedRecipe(req) {
  const id = parseId(req.params.id, 'ID resep');
  const row = await findRecipe(req.user.id, id);
  if (!row) throw new HttpError(404, 'Resep tidak ditemukan');
  if (row.user_id !== req.user.id) {
    throw new HttpError(403, 'Anda tidak memiliki izin untuk mengubah resep ini');
  }
  return row;
}

// Validasi data resep. `current` berisi data lama (untuk update sebagian).
async function validateRecipe(body, current = null) {
  const pick = (key) => (body[key] !== undefined ? body[key] : current ? current[key] : undefined);
  const errors = {};

  const title = str(pick('title'));
  if (title.length < 3 || title.length > 150) errors.title = 'Judul harus 3–150 karakter';

  const description = str(pick('description'));
  if (description.length > MAX_TEXT) errors.description = `Deskripsi maksimal ${MAX_TEXT} karakter`;

  const categoryId = intInRange(pick('category_id'), 1, 4294967295);
  if (categoryId === null) {
    errors.category_id = 'Kategori wajib dipilih';
  } else {
    const [cats] = await pool.query('SELECT id FROM categories WHERE id = ?', [categoryId]);
    if (cats.length === 0) errors.category_id = 'Kategori tidak ditemukan';
  }

  const cookTime = intInRange(pick('cook_time'), 1, 1440);
  if (cookTime === null) errors.cook_time = 'Lama memasak harus angka 1–1440 menit';

  const servings = intInRange(pick('servings'), 1, 100);
  if (servings === null) errors.servings = 'Jumlah porsi harus angka 1–100';

  const ingredients = toLines(pick('ingredients')).join('\n');
  if (!ingredients) errors.ingredients = 'Bahan wajib diisi (satu baris per bahan)';
  else if (ingredients.length > MAX_TEXT) errors.ingredients = `Bahan maksimal ${MAX_TEXT} karakter`;

  const steps = toLines(pick('steps')).join('\n');
  if (!steps) errors.steps = 'Langkah wajib diisi (satu baris per langkah)';
  else if (steps.length > MAX_TEXT) errors.steps = `Langkah maksimal ${MAX_TEXT} karakter`;

  // Video tutorial opsional: kosong berarti tidak ada video.
  let videoUrl = null;
  const rawVideo = str(pick('video_url'));
  if (rawVideo) {
    const video = rawVideo.length <= 500 ? parseYoutubeUrl(rawVideo) : null;
    if (!video) errors.video_url = 'Tautan video harus berupa tautan YouTube yang valid';
    else videoUrl = video.url;
  }

  throwIfErrors(errors);
  return {
    title,
    description: description || null,
    category_id: categoryId,
    cook_time: cookTime,
    servings,
    ingredients,
    steps,
    video_url: videoUrl,
  };
}

// GET /api/recipes?q=&category_id=&mine=true&page=1&limit=20
async function listRecipes(req, res) {
  const where = [];
  const params = [req.user.id];

  const q = str(req.query.q);
  if (q) {
    // Escape karakter wildcard LIKE agar pencarian "50%" tidak dianggap pola.
    const like = `%${q.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
    where.push('(r.title LIKE ? OR r.ingredients LIKE ? OR r.description LIKE ?)');
    params.push(like, like, like);
  }

  if (req.query.category_id !== undefined && req.query.category_id !== '') {
    where.push('r.category_id = ?');
    params.push(parseId(req.query.category_id, 'ID kategori'));
  }

  if (req.query.mine === 'true' || req.query.mine === '1') {
    where.push('r.user_id = ?');
    params.push(req.user.id);
  }

  const page = intInRange(req.query.page ?? 1, 1, 100000) ?? 1;
  const limit = intInRange(req.query.limit ?? 20, 1, 50) ?? 20;
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [rows] = await pool.query(
    `${SELECT_RECIPE} ${whereSql} ORDER BY r.created_at DESC, r.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit],
  );
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM recipes r ${whereSql}`,
    params.slice(1),
  );
  const total = Number(countRows[0].total);

  res.json({
    data: rows.map((row) => formatRecipe(req, row)),
    meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
  });
}

// GET /api/recipes/:id
async function getRecipe(req, res) {
  const id = parseId(req.params.id, 'ID resep');
  const row = await findRecipe(req.user.id, id);
  if (!row) throw new HttpError(404, 'Resep tidak ditemukan');
  res.json({ data: formatRecipe(req, row, { detail: true }) });
}

// POST /api/recipes
async function createRecipe(req, res) {
  const data = await validateRecipe(req.body ?? {});
  const [result] = await pool.query(
    `INSERT INTO recipes
       (user_id, category_id, title, description, cook_time, servings, ingredients, steps, video_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      data.category_id,
      data.title,
      data.description,
      data.cook_time,
      data.servings,
      data.ingredients,
      data.steps,
      data.video_url,
    ],
  );
  const row = await findRecipe(req.user.id, result.insertId);
  res.status(201).json({
    message: 'Resep berhasil ditambahkan',
    data: formatRecipe(req, row, { detail: true }),
  });
}

// PUT /api/recipes/:id  (hanya pemilik; field yang tidak dikirim tetap seperti semula)
async function updateRecipe(req, res) {
  const current = await findOwnedRecipe(req);
  const data = await validateRecipe(req.body ?? {}, current);
  await pool.query(
    `UPDATE recipes
        SET category_id = ?, title = ?, description = ?, cook_time = ?, servings = ?,
            ingredients = ?, steps = ?, video_url = ?
      WHERE id = ? AND user_id = ?`,
    [
      data.category_id,
      data.title,
      data.description,
      data.cook_time,
      data.servings,
      data.ingredients,
      data.steps,
      data.video_url,
      current.id,
      req.user.id,
    ],
  );
  const row = await findRecipe(req.user.id, current.id);
  res.json({ message: 'Resep berhasil diperbarui', data: formatRecipe(req, row, { detail: true }) });
}

// DELETE /api/recipes/:id  (hanya pemilik)
async function deleteRecipe(req, res) {
  const current = await findOwnedRecipe(req);
  await pool.query('DELETE FROM recipes WHERE id = ? AND user_id = ?', [current.id, req.user.id]);
  await deletePhoto(current.photo_name);
  res.json({ message: 'Resep berhasil dihapus' });
}

// POST /api/recipes/:id/photo  (multipart/form-data, field "photo"; hanya pemilik)
async function uploadRecipePhoto(req, res) {
  const current = await findOwnedRecipe(req);
  if (!req.file) throw new HttpError(400, 'Pilih foto terlebih dahulu (field "photo")');

  const name = await savePhoto(req.file);
  await pool.query('UPDATE recipes SET photo_name = ? WHERE id = ?', [name, current.id]);
  await deletePhoto(current.photo_name);

  const row = await findRecipe(req.user.id, current.id);
  res.json({ message: 'Foto resep berhasil diunggah', data: formatRecipe(req, row, { detail: true }) });
}

// DELETE /api/recipes/:id/photo  (hanya pemilik)
async function deleteRecipePhoto(req, res) {
  const current = await findOwnedRecipe(req);
  if (!current.photo_name) throw new HttpError(404, 'Resep ini belum memiliki foto');

  await pool.query('UPDATE recipes SET photo_name = NULL WHERE id = ?', [current.id]);
  await deletePhoto(current.photo_name);

  const row = await findRecipe(req.user.id, current.id);
  res.json({ message: 'Foto resep berhasil dihapus', data: formatRecipe(req, row, { detail: true }) });
}

module.exports = {
  SELECT_RECIPE,
  formatRecipe,
  listRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  uploadRecipePhoto,
  deleteRecipePhoto,
};
