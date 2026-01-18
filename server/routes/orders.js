const express = require('express')
const router = express.Router()
const db = require('../db')

router.post('/', (req, res) => {
  const { items, total, customer } = req.body
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Invalid items' })
  }
  const id = 'ORD' + Math.floor(Math.random() * 900000 + 10000)
  const createdAt = new Date().toISOString()
  const status = 'received'

  const stmt = db.prepare('INSERT INTO orders (id, items, total, customer, status, createdAt) VALUES (?,?,?,?,?,?)')
  try {
    stmt.run(id, JSON.stringify(items), total, customer ? JSON.stringify(customer) : null, status, createdAt)
    const order = { id, items, total, customer: customer || null, status, createdAt }
    return res.status(201).json(order)
  } catch (err) {
    console.error('DB insert error', err)
    return res.status(500).json({ error: 'Failed to create order' })
  }
})

router.get('/:id', (req, res) => {
  const stmt = db.prepare('SELECT * FROM orders WHERE id = ?')
  const row = stmt.get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Order not found' })
  try {
    const order = {
      id: row.id,
      items: JSON.parse(row.items || '[]'),
      total: row.total,
      customer: row.customer ? JSON.parse(row.customer) : null,
      status: row.status,
      createdAt: row.createdAt
    }
    res.json(order)
  } catch (err) {
    console.error('DB parse error', err)
    res.status(500).json({ error: 'Failed to parse order data' })
  }
})

module.exports = router
