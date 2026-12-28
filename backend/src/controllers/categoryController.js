// Kategori resep bersifat global (dipakai bersama semua pengguna).
const pool = require('../config/db');

// GET /api/categories
async function listCategories(req, res) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, COUNT(r.id) AS recipe_count
       FROM categories c
       LEFT JOIN recipes r ON r.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY c.id`,
  );
  res.json({ data: rows.map((row) => ({ ...row, recipe_count: Number(row.recipe_count) })) });
}

module.exports = { listCategories };
