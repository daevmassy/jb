const express = require('express')
const router = express.Router()
const db = require('../db')
const jwt = require('jsonwebtoken')

function requireAdmin(req, res) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'Missing token' })
  const token = auth.replace('Bearer ', '')
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret')
    if (!process.env.ADMIN_EMAIL || data.email !== process.env.ADMIN_EMAIL) {
      return res.status(403).json({ error: 'Admin required' })
    }
    return { ok: true, data }
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM products').all()
  res.json(rows)
})

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Product not found' })
  res.json(row)
})

// Admin: create product
router.post('/', (req, res) => {
  const check = requireAdmin(req, res)
  if (!check || check.ok === false) return
  const { id, name, category, price, image, description, rating, stock } = req.body
  if (!id || !name) return res.status(400).json({ error: 'Invalid product data' })
  try {
    const stmt = db.prepare('INSERT INTO products (id,name,category,price,image,description,rating,stock) VALUES (?,?,?,?,?,?,?,?)')
    stmt.run(id, name, category || '', price || 0, image || '', description || '', rating || 0, stock || 0)
    res.status(201).json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create product' })
  }
})

// Admin: update product / restock
router.put('/:id', (req, res) => {
  const check = requireAdmin(req, res)
  if (!check || check.ok === false) return
  const { name, category, price, image, description, rating, stock } = req.body
  try {
    const stmt = db.prepare('UPDATE products SET name = COALESCE(?, name), category = COALESCE(?, category), price = COALESCE(?, price), image = COALESCE(?, image), description = COALESCE(?, description), rating = COALESCE(?, rating), stock = COALESCE(?, stock) WHERE id = ?')
    stmt.run(name, category, price, image, description, rating, stock, req.params.id)
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to update product' })
  }
})

module.exports = router
