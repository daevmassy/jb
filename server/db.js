const Database = require('better-sqlite3')
const path = require('path')

const dbPath = path.join(__dirname, 'curated.db')
const db = new Database(dbPath)

db.prepare(
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    items TEXT,
    total REAL,
    customer TEXT,
    status TEXT,
    createdAt TEXT
  )`
).run()

db.prepare(
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    price REAL,
    image TEXT,
    description TEXT,
    rating REAL,
    stock INTEGER DEFAULT 0
  )`
).run()

db.prepare(
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    inbucks REAL DEFAULT 0,
    ecocash_phone TEXT
  )`
).run()

// Seed products from data file if table empty
const count = db.prepare('SELECT COUNT(1) as c FROM products').get().c
if (count === 0) {
  const seed = require('./data/products')
  const insert = db.prepare('INSERT INTO products (id,name,category,price,image,description,rating,stock) VALUES (?,?,?,?,?,?,?,?)')
  const insertMany = db.transaction((rows)=>{
    for (const p of rows) insert.run(p.id, p.name, p.category, p.price, p.image, p.description, p.rating, p.stock || 10)
  })
  insertMany(seed)
} else {
  // Try adding stock column if missing (older DBs)
  try {
    db.prepare('ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 0').run()
  } catch (e) {
    // ignore if column exists
  }
}

module.exports = db
