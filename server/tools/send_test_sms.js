#!/usr/bin/env node
// Simple Twilio test script. Usage:
// TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM=+1xxx node send_test_sms.js +1234567890 "Hello from Curated"

const to = process.argv[2]
const text = process.argv.slice(3).join(' ') || 'Test message from Curated'

if (!to) {
  console.error('Usage: node send_test_sms.js <to-phone> [message]')
  process.exit(1)
}

if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM) {
  console.error('TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM must be set as env vars')
  process.exit(1)
}

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

client.messages.create({ body: text, from: process.env.TWILIO_FROM, to })
  .then(msg => {
    console.log('Sent SMS, sid=', msg.sid)
    process.exit(0)
  })
  .catch(err => { console.error('Send failed', err); process.exit(2) })
