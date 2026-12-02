-- ===================================
-- CREO — Database schema
-- Run this once in your Cloudflare D1 database.
-- Stores one row per user: their email and current credits.
-- ===================================

CREATE TABLE IF NOT EXISTS users (
  email TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 150,
  last_reset_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
