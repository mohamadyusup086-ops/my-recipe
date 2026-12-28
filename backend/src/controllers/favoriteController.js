// Resep favorit. Setiap pengguna hanya bisa melihat dan mengubah favoritnya sendiri
// karena semua query memakai id pengguna dari token JWT.
const pool = require('../config/db');
const HttpError = require('../utils/httpError');
const { parseId } = require('../utils/validation');
const { SELECT_RECIPE, formatRecipe } = require('./recipeController');

// GET /api/favorites
async function listFavorites(req, res) {
  const [rows] = await pool.query(
    `${SELECT_RECIPE} WHERE fav.id IS NOT NULL ORDER BY fav.created_at DESC, fav.id DESC`,
    [req.user.id],
  );
  res.json({ data: rows.map((row) => formatRecipe(req, row)) });
}

// POST /api/favorites   body: { "recipe_id": 1 }
async function addFavorite(req, res) {
  const recipeId = parseId((req.body ?? {}).recipe_id, 'ID resep');
  const [recipes] = await pool.query('SELECT id FROM recipes WHERE id = ?', [recipeId]);
  if (recipes.length === 0) throw new HttpError(404, 'Resep tidak ditemukan');

  const [result] = await pool.query(
    'INSERT IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)',
    [req.user.id, recipeId],
  );
  const created = result.affectedRows > 0;
  res.status(created ? 201 : 200).json({
    message: created ? 'Resep ditambahkan ke favorit' : 'Resep sudah ada di favorit',
    data: { recipe_id: recipeId, is_favorite: true },
  });
}

// DELETE /api/favorites/:recipeId
async function removeFavorite(req, res) {
  const recipeId = parseId(req.params.recipeId, 'ID resep');
  const [result] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [
    req.user.id,
    recipeId,
  ]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Resep tidak ada di daftar favorit');
  res.json({
    message: 'Resep dihapus dari favorit',
    data: { recipe_id: recipeId, is_favorite: false },
  });
}

module.exports = { listFavorites, addFavorite, removeFavorite };
