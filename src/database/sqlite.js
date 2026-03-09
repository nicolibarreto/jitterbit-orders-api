const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

// Permite sobrescrever o caminho do banco via variável de ambiente.
const dbPath = process.env.SQLITE_PATH || path.join(__dirname, "..", "..", "data", "orders.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Conexão única do processo com SQLite.
const db = new sqlite3.Database(dbPath);

// Executa comandos sem retorno de linhas (INSERT/UPDATE/DELETE/DDL).
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) return reject(err);
      return resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

// Retorna uma única linha.
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      return resolve(row);
    });
  });
}

// Retorna múltiplas linhas.
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      return resolve(rows);
    });
  });
}

// Cria tabelas e restrições mínimas para Orders e Items.
async function initializeDatabase() {
  await run("PRAGMA foreign_keys = ON");

  await run(`
    CREATE TABLE IF NOT EXISTS Orders (
      orderId TEXT PRIMARY KEY,
      value REAL NOT NULL,
      creationDate TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS Items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId TEXT NOT NULL,
      productId INTEGER NOT NULL,
      quantity REAL NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY(orderId) REFERENCES Orders(orderId) ON DELETE CASCADE
    )
  `);
}

module.exports = {
  run,
  get,
  all,
  initializeDatabase,
};
