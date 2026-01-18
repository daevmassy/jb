# Render environment variables checklist

Server service required environment variables (set these in Render service settings):

- `JWT_SECRET` — generate a long random secret for signing JWTs.
- `ADMIN_EMAIL` — administrative contact email.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — for outgoing email (nodemailer).
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` — if SMS features are used.
- `BACKUP_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` — if using S3 backups.

Notes:
- The frontend is built to `dist` (see `render.yaml`). The static site on Render should use `dist` as the publish directory.
- `JWT_SECRET` can be generated with `openssl rand -hex 32` or any secure random generator.
- Keep secrets out of repo; use Render's dashboard or GitHub secrets for CI.
