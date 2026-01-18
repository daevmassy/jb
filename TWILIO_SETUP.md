
# Twilio Setup & Test

1. Create a Twilio account and obtain these credentials:

   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - A Twilio phone number (use as `TWILIO_FROM`)

1. Add them to your server environment (Render env or local `.env`):

```bash
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_FROM=+1555xxxxxxx
```

1. Test locally (from the `server/` folder):

```bash
# install deps in server
cd server
npm install
# run test (replace recipient and message)
TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM=+1xxx node tools/send_test_sms.js +1234567890 "Hello from Curated"
```

## Notes

- If Twilio is configured and the EcoCash flow receives a `phone` param, the server will attempt to send OTP via SMS. If SMS fails, it will try email (if SMTP configured); otherwise it logs the OTP to the server console.
