CREATE DATABASE IF NOT EXISTS moneytrack;
USE moneytrack;

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL REFERENCES users(id),
  label VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  amount INT NOT NULL,
  type ENUM('income','expense') NOT NULL,
  date DATE NOT NULL,
  icon_name VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE budgets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL REFERENCES users(id),
  label VARCHAR(100) NOT NULL,
  budget INT NOT NULL DEFAULT 0,
  spent INT NOT NULL DEFAULT 0,
  icon_name VARCHAR(80),
  month VARCHAR(7) NOT NULL,         -- format: 'YYYY-MM'
  UNIQUE KEY uq_user_label_month (user_id, label, month)
);
