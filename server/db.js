const path = require('path');
const Database = require('better-sqlite3');

// Sukuriame arba atidarome SQLite duomenų bazės failą server aplanke
const db = new Database(path.join(__dirname, 'database.db'));

// SVARBU: SQLite pagal nutylėjimą išjungia FOREIGN KEY tikrinimą, todėl jį įjungiame
db.pragma('foreign_keys = ON');

// 1. Vartotojų lentelė (users)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// 2. Skelbimų lentelė (listings) su 1:N ryšiu į users(id)
db.exec(`
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL CHECK (price >= 0),
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

console.log('Duomenų bazė paruošta (lentelės users ir listings aktyvios).');

module.exports = db;
