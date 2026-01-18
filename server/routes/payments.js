const express = require('express')
const router = express.Router()
const db = require('../db')
const { v4: uuidv4 } = require('uuid')
const jwt = require('jsonwebtoken')
const nodemailer = require('nodemailer')
let twilioClient = null
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try { twilioClient = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN) } catch (e) { twilioClient = null }
}

function verifyToken(req) {
  const auth = req.headers.authorization
  if (!auth) return null
  const token = auth.replace('Bearer ', '')
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'dev-secret')
  } catch (e) {
    return null
  }
}

function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
  }
  return null
}

// InBucks: simple wallet stored on user record `inbucks` (requires auth)
router.post('/inbucks/pay', (req, res) => {
  const payload = verifyToken(req)
  if (!payload) return res.status(401).json({ error: 'Invalid token' })
  const userId = payload.id
  const { amount } = req.body
  if (typeof amount !== 'number') return res.status(400).json({ error: 'Missing params' })
  const user = db.prepare('SELECT id,inbucks FROM users WHERE id = ?').get(userId)
  if (!user) return res.status(404).json({ error: 'User not found' })
  if (user.inbucks < amount) return res.status(400).json({ error: 'Insufficient InBucks balance' })
  const newBal = user.inbucks - amount
  db.prepare('UPDATE users SET inbucks = ? WHERE id = ?').run(newBal, userId)
  const paymentId = 'PAY-' + uuidv4()
  res.json({ success: true, paymentId })
})

// InBucks topup (requires auth) — increases user's inbucks balance
router.post('/inbucks/topup', (req, res) => {
  const payload = verifyToken(req)
  if (!payload) return res.status(401).json({ error: 'Invalid token' })
  const userId = payload.id
  const { amount } = req.body
  if (typeof amount !== 'number' || amount <= 0) return res.status(400).json({ error: 'Invalid amount' })
  const user = db.prepare('SELECT id,inbucks FROM users WHERE id = ?').get(userId)
  if (!user) return res.status(404).json({ error: 'User not found' })
  const newBal = (user.inbucks || 0) + amount
  db.prepare('UPDATE users SET inbucks = ? WHERE id = ?').run(newBal, userId)
  const paymentId = 'PAY-' + uuidv4()
  res.json({ success: true, paymentId, balance: newBal })
})

// EcoCash: mock OTP flow with optional email delivery
const ecoPending = {}
router.post('/ecocash/init', async (req, res) => {
  const { phone, amount, email } = req.body
  if (!phone || typeof amount !== 'number') return res.status(400).json({ error: 'Missing params' })
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const ref = 'ECO-' + uuidv4()
  ecoPending[ref] = { phone, amount, otp, createdAt: Date.now() }

  const transporter = createTransporter()
  // Try SMS via Twilio first if configured and phone provided
  if (twilioClient && phone) {
    try {
      await twilioClient.messages.create({
        body: `Your Curated EcoCash OTP is ${otp}. Ref: ${ref}`,
        from: process.env.TWILIO_FROM || process.env.FROM_EMAIL || '+15005550006',
        to: phone
      })
      return res.json({ ref, otpSent: true, method: 'sms' })
    } catch (err) {
      console.error('Twilio send failed', err)
    }
  }

  // Next try email if provided
  if (transporter && email) {
    try {
      await transporter.sendMail({
        from: process.env.FROM_EMAIL || 'no-reply@example.com',
        to: email,
        subject: `Your EcoCash OTP for Curated`,
        text: `Your OTP is ${otp}. Reference: ${ref}`
      })
      return res.json({ ref, otpSent: true, method: 'email' })
    } catch (err) {
      console.error('Email send failed', err)
    }
  }

  // fallback to console logging OTP
  console.log('EcoCash OTP for', phone || email, otp, 'ref', ref)
  res.json({ ref, otpSent: false, method: 'console' })
})

router.post('/ecocash/confirm', (req, res) => {
  const { ref, otp } = req.body
  const entry = ecoPending[ref]
  if (!entry) return res.status(400).json({ error: 'Invalid ref' })
  if (entry.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' })
  delete ecoPending[ref]
  const paymentId = 'PAY-' + uuidv4()
  res.json({ success: true, paymentId })
})

// Visa: mock card processing
router.post('/visa/pay', (req, res) => {
  const { cardNumber, expiry, cvv, amount } = req.body
  if (!cardNumber || !expiry || !cvv || typeof amount !== 'number') return res.status(400).json({ error: 'Missing card details' })
  // Very simple mock: accept if cardNumber ends with even digit
  const last = cardNumber.replace(/\s+/g, '').slice(-1)
  if (parseInt(last) % 2 === 0) {
    const paymentId = 'PAY-' + uuidv4()
    res.json({ success: true, paymentId })
  } else {
    res.status(402).json({ error: 'Card declined' })
  }
})

module.exports = router
