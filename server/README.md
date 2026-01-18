# Curated Server

Simple Express API for development.

Run:

```bash
cd server
npm install
npm run dev
```

Endpoints:
- `GET /api/products` — list products
- `GET /api/products/:id` — product details
- `POST /api/orders` — place an order (JSON: `{ items: [...], total: 123.45, customer: { name, email } }`)
- `GET /api/orders/:id` — fetch placed order

Database:
- Orders are persisted in `curated.db` (SQLite) located in the `server/` folder. The DB file and table are created automatically on first run.

To reset orders, remove `server/curated.db` and restart the server.

Environment (.env):

- Copy `.env.example` to `.env` and set values. Key vars:

  - `JWT_SECRET` — secret for signing tokens
  - `ADMIN_EMAIL` — owner email allowed to manage products
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL` — optional SMTP settings to enable EcoCash OTP email delivery. If not set, OTPs are logged to the server console.

## Twilio SMS (EcoCash)

- You can enable EcoCash OTP SMS delivery by setting these environment variables in Render (or `.env` during local dev):

  - `TWILIO_ACCOUNT_SID` — your Twilio Account SID
  - `TWILIO_AUTH_TOKEN` — your Twilio Auth Token
  - `TWILIO_FROM` — a Twilio phone number to send SMS from

If `TWILIO_*` variables are set and a phone number is supplied to the EcoCash flow, the server will send the OTP via SMS. Otherwise it will try email (if `SMTP_*` is configured) or log the OTP to console.

## Deployment notes

- Render: create two services or a monorepo setup. For the server (this folder):

  - Build/Start: set `Start Command` to `npm start` in the `server/` directory.
  - Set environment variables (JWT_SECRET, ADMIN_EMAIL, SMTP_*).
  - Ensure the `curated.db` file is persisted (use a filesystem or a managed DB for production).

- Vercel: recommended to deploy the frontend to Vercel and host the server as a separate service (Render/Heroku) or convert server endpoints into Vercel Serverless Functions. Remember to set env vars in Vercel/Render dashboards.

