# Render Deployment & GitHub Actions

1. Create two services on Render (or let `render.yaml` handle it when connecting the repo):

   - A Web Service for the server (this repo's `server/` folder).
   - A Static Site for the frontend (publish `dist`).

2. In the Render Dashboard, after creating the services, copy each service's ID.

3. In your GitHub repository, add these secrets:

   - `RENDER_API_KEY` — your Render API key (create in Render dashboard Settings > API Keys).
   - `RENDER_SERVICE_ID_SERVER` — the service ID for the server service.
   - `RENDER_SERVICE_ID_FRONTEND` — the service ID for the static frontend.

4. The included GitHub Actions workflow `.github/workflows/render-deploy.yml` will trigger on pushes to `main` and call Render's Deploy API for both services using the secrets above.

5. Environment variables for the server should be configured in the Render service settings (or via `render.yaml`): `JWT_SECRET`, `ADMIN_EMAIL`, `SMTP_*`, `TWILIO_*`.

## Backups (S3)

- You can schedule automatic backups of `curated.db` by using Render's cron jobs or a scheduled task to invoke the backup script included in `server/tools/backup_db.js`.

Local test of backup script:

```bash
cd server
npm install
BACKUP_S3_BUCKET=your-bucket AWS_REGION=your-region AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... npm run backup
```

Render cron setup:

- In the Render Dashboard, create a new Cron Job that runs a shell command in the server service. Example command:

```bash
node tools/backup_db.js
```

- Ensure the server service has the required env vars set in Render: `BACKUP_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.
