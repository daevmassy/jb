# Curated â€” Minimal Eâ€‘commerce Demo

This is a small, local demo of the Curated e-commerce site (Groceries, Fashion, Home goods, hyperlocal & import orders).

## Quick start

1. Install dependencies

```bash
npm install
```

1. Run in development

```bash
npm run dev
```

1. Build for production

```bash
npm run build
```

## Deployment

- Netlify / Vercel: set build command to `npm run build` and publish directory to `dist`.
- GitHub Pages: build then serve `dist` with a static host.

## Notes

- This is a frontend-first demo with mock product data in `src/data/products.js`.
- Track Order is mocked; replace with real backend/tracking API for production.

## Deployment with Render

- Push this repository to GitHub.
- On Render, create a new service by connecting your GitHub repo. The included `render.yaml` will create two services:

  - `curated-server` (Node web service) â€” runs the server in `server/` with `npm start`.
  - `curated-frontend` (Static site) â€” builds the frontend (`npm run build`) and serves `dist`.

- Configure environment variables in Render (or edit `render.yaml`) â€” at minimum set `JWT_SECRET` and `ADMIN_EMAIL`.

- To enable EcoCash OTP email delivery, configure SMTP vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `FROM_EMAIL`.

- Note: `curated.db` is a SQLite file created at runtime. For production, consider using a managed database or ensure a persistent filesystem for the server service.
