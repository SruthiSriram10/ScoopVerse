-- ScoopVerse schema (MySQL 8+ / MariaDB 10.5+)
CREATE DATABASE IF NOT EXISTS scoopverse CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE scoopverse;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  points        INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Menu products (the shop's ready-made flavours)
CREATE TABLE IF NOT EXISTS flavours (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  price       DECIMAL(10,2) NOT NULL CHECK (price > 0),
  category    VARCHAR(40)  NOT NULL DEFAULT 'Classic',
  stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  description VARCHAR(300) NOT NULL DEFAULT '',
  image       MEDIUMTEXT,                 -- URL or data URI
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ScoopLab building blocks. Prices are always read from here, never trusted from the browser.
CREATE TABLE IF NOT EXISTS lab_flavours (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(60) NOT NULL UNIQUE,
  emoji VARCHAR(8)  NOT NULL,
  price DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS toppings (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(60) NOT NULL UNIQUE,
  emoji VARCHAR(8)  NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  kind  ENUM('topping','sauce') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS containers (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(40) NOT NULL UNIQUE,
  emoji VARCHAR(8)  NOT NULL,
  price DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recipes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(100) NOT NULL,
  container   VARCHAR(40)  NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_recipes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_recipes_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recipe_items (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipe_id INT UNSIGNED NOT NULL,
  item_type ENUM('flavour','topping','sauce') NOT NULL,
  item_name VARCHAR(60) NOT NULL,
  position  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_recipe_items_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  INDEX idx_recipe_items_recipe (recipe_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  status     ENUM('Preparing','Ready','Delivered','Cancelled') NOT NULL DEFAULT 'Preparing',
  total      DECIMAL(10,2) NOT NULL,
  payment_method ENUM('upi','card','cod') NOT NULL DEFAULT 'cod',
  payment_status ENUM('pending','paid','refunded') NOT NULL DEFAULT 'pending',
  payment_ref    VARCHAR(40) NULL,        -- gateway reference for online payments (never card numbers)
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB AUTO_INCREMENT=10000;

CREATE TABLE IF NOT EXISTS order_items (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id   INT UNSIGNED NOT NULL,
  flavour_id INT UNSIGNED NULL,           -- NULL for ScoopLab custom scoops or a deleted flavour
  name       VARCHAR(200) NOT NULL,       -- name at time of purchase
  price      DECIMAL(10,2) NOT NULL,      -- unit price at time of purchase
  quantity   INT UNSIGNED NOT NULL,
  build      JSON NULL,                   -- ScoopLab recipe for custom items
  CONSTRAINT fk_order_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
  CONSTRAINT fk_order_items_flavour FOREIGN KEY (flavour_id) REFERENCES flavours(id) ON DELETE SET NULL,
  INDEX idx_order_items_order (order_id),
  INDEX idx_order_items_flavour (flavour_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mystery_challenges (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(60)  NOT NULL UNIQUE,   -- the correct answer
  emoji   VARCHAR(8)   NOT NULL,
  hint    VARCHAR(200) NOT NULL,
  options JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ratings (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  flavour_name VARCHAR(100) NOT NULL,
  rating      TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review      VARCHAR(500) NOT NULL DEFAULT '',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ratings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ratings_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inventory_logs (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  flavour_id INT UNSIGNED NOT NULL,
  quantity   INT UNSIGNED NOT NULL,
  type       ENUM('sale','restock','waste') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_flavour FOREIGN KEY (flavour_id) REFERENCES flavours(id) ON DELETE CASCADE,
  INDEX idx_logs_created (created_at)
) ENGINE=InnoDB;
