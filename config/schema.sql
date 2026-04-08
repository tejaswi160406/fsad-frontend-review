-- ============================================
-- Farming Awareness Platform - Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS farming_platform;
USE farming_platform;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('farmer', 'expert', 'public', 'admin') NOT NULL DEFAULT 'public',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_email VARCHAR(150) NOT NULL,
  farmer_name VARCHAR(100),
  question TEXT NOT NULL,
  answer TEXT DEFAULT NULL,
  answered_by VARCHAR(150) DEFAULT NULL,
  date DATE DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_email) REFERENCES users(email) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_questions_farmer ON questions(farmer_email);
CREATE INDEX idx_questions_answered ON questions(answered_by);
CREATE INDEX idx_users_role ON users(role);

-- Default admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, role) VALUES
('Admin User', 'admin@farming.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
