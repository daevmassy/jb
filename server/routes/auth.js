const express = require('express')
const router = express.Router()
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const db = require('../db')
const { v4: uuidv4 } = require('uuid')

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'

router.post('/register', async (req, res) => {
  const { name, email, password, ecocash_phone } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' })
  try {
    const hashed = await bcrypt.hash(password, 10)
    const id = 'USR-' + uuidv4()
    const stmt = db.prepare('INSERT INTO users (id,name,email,password,inbucks,ecocash_phone) VALUES (?,?,?,?,?,?)')
    stmt.run(id, name || null, email, hashed, 0, ecocash_phone || null)
    const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ id, email, token })
  } catch (err) {
    if (err && err.code === 'SQLITE_CONSTRAINT') return res.status(400).json({ error: 'Email already exists' })
    console.error(err)
    res.status(500).json({ error: 'Registration failed' })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' })
  try {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    if (!row) return res.status(401).json({ error: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, row.password)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
    const token = jwt.sign({ id: row.id, email: row.email }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ id: row.id, email: row.email, name: row.name, token })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Login failed' })
  }
})

router.get('/me', (req, res) => {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'Missing token' })
  const token = auth.replace('Bearer ', '')
  try {
    const data = jwt.verify(token, JWT_SECRET)
    const row = db.prepare('SELECT id,name,email,inbucks,ecocash_phone FROM users WHERE id = ?').get(data.id)
    if (!row) return res.status(404).json({ error: 'User not found' })
    const isAdmin = (process.env.ADMIN_EMAIL && row.email === process.env.ADMIN_EMAIL) || false
    res.json({ ...row, isAdmin })
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' })
  }
})

module.exports = router
