const { Router } = require('express');
const requireAuth = require('../middleware/auth');
const auth = require('../controllers/authController');
const categories = require('../controllers/categoryController');
const recipes = require('../controllers/recipeController');
const favorites = require('../controllers/favoriteController');
const { uploadPhoto } = require('../middleware/upload');

const router = Router();

// Cek status server (tanpa token)
router.get('/health', (req, res) => res.json({ message: 'My Recipe API berjalan' }));

// Autentikasi
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/logout', requireAuth, auth.logout);
router.get('/auth/me', requireAuth, auth.me);
router.put('/auth/me', requireAuth, auth.updateMe);

// Semua endpoint di bawah ini wajib membawa token JWT
router.use(requireAuth);

// Kategori
router.get('/categories', categories.listCategories);

// Resep
router.get('/recipes', recipes.listRecipes);
router.post('/recipes', recipes.createRecipe);
router.get('/recipes/:id', recipes.getRecipe);
router.put('/recipes/:id', recipes.updateRecipe);
router.delete('/recipes/:id', recipes.deleteRecipe);
router.post('/recipes/:id/photo', uploadPhoto, recipes.uploadRecipePhoto);
router.delete('/recipes/:id/photo', recipes.deleteRecipePhoto);

// Favorit
router.get('/favorites', favorites.listFavorites);
router.post('/favorites', favorites.addFavorite);
router.delete('/favorites/:recipeId', favorites.removeFavorite);

module.exports = router;
