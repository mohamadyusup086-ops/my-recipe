-- ============================================================
-- schema.sql - Database My Recipe
-- Mengikuti ERD proposal: users, categories, recipes, favorites
-- Jalankan file ini di HeidiSQL / phpMyAdmin / MySQL CLI.
-- PERINGATAN: perintah DROP di bawah akan menghapus data lama.
-- ============================================================

DROP DATABASE IF EXISTS my_recipe;
CREATE DATABASE my_recipe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE my_recipe;

-- ------------------------------------------------------------
-- 1. users : data akun pengguna
--    Kata sandi disimpan dalam bentuk hash (bcrypt), bukan teks asli.
-- ------------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. categories : kategori resep global (dipakai bersama)
-- ------------------------------------------------------------
CREATE TABLE categories (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. recipes : data resep
--    ingredients & steps ditulis satu baris per item.
--    photo_name hanya menyimpan NAMA file foto (file ada di folder uploads/).
--    video_url berisi tautan YouTube opsional (boleh NULL).
--    File video TIDAK disimpan di server.
-- ------------------------------------------------------------
CREATE TABLE recipes (
  id          INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED      NOT NULL,
  category_id INT UNSIGNED      NOT NULL,
  title       VARCHAR(150)      NOT NULL,
  description TEXT              NULL,
  cook_time   SMALLINT UNSIGNED NOT NULL COMMENT 'lama memasak dalam menit',
  servings    SMALLINT UNSIGNED NOT NULL COMMENT 'jumlah porsi',
  ingredients TEXT              NOT NULL COMMENT 'satu baris = satu bahan beserta takaran',
  steps       TEXT              NOT NULL COMMENT 'satu baris = satu langkah',
  photo_name  VARCHAR(255)      NULL,
  video_url   VARCHAR(500)      NULL COMMENT 'tautan YouTube opsional',
  created_at  TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_recipes_title (title),
  KEY idx_recipes_user (user_id),
  KEY idx_recipes_category (category_id),
  CONSTRAINT fk_recipes_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_recipes_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. favorites : resep favorit pengguna
--    Kombinasi user_id + recipe_id unik (tidak boleh dobel).
-- ------------------------------------------------------------
CREATE TABLE favorites (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  recipe_id  INT UNSIGNED NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_favorites_user_recipe (user_id, recipe_id),
  KEY idx_favorites_recipe (recipe_id),
  CONSTRAINT fk_favorites_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_favorites_recipe
    FOREIGN KEY (recipe_id) REFERENCES recipes (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Data awal kategori (global)
-- ------------------------------------------------------------
INSERT INTO categories (name) VALUES
  ('Makanan Utama'),
  ('Sarapan'),
  ('Sup & Soto'),
  ('Camilan'),
  ('Kue & Dessert'),
  ('Minuman'),
  ('Resep Keluarga'),
  ('Lainnya');
