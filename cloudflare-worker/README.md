# AI Vahana Mitra — Cloudflare Email OTP Worker

This Cloudflare Worker delivers real 6-digit OTP verification emails for new user signup and password recovery, paired with Cloudflare Turnstile verification in the backend.

## Deploy to Cloudflare Workers

1. Install Wrangler and authenticate:
   ```bash
   npx wrangler login
   ```
2. Set your Worker secret & email provider key (Resend or Cloudflare `SEND_EMAIL` binding):
   ```bash
   cd cloudflare-worker
   npx wrangler secret put WORKER_SECRET
   npx wrangler secret put RESEND_API_KEY
   ```
3. Deploy:
   ```bash
   npx wrangler deploy
   ```
4. Copy the deployed `https://ai-vahan-mitra-email-otp.<subdomain>.workers.dev` URL and your `WORKER_SECRET` into the **Cloudflare & Email OTP Setup** modal on the Login page (or `backend/.env` as `CLOUDFLARE_OTP_WORKER_URL` and `CLOUDFLARE_OTP_WORKER_SECRET`).
