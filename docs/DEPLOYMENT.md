# Deployment guide

## Shape of the system
- **API**: this `server/` project (Node 20+). Stateless, so it can run on any host.
- Database uses Supabase PostgreSQL.
- **Website** (after the Next.js port): Vercel or similar; set `NEXT_PUBLIC_API_URL` to the API's https URL.
- **Images**: Cloudinary. **Payments**: Razorpay.

## Option A: managed hosting (simplest)
1. Follow the Supabase setup in the root README before deploying the server.
2. **API host** (Render, Railway, Fly.io, etc.): deploy the `server/` folder (it has a Dockerfile, or use `npm ci && npm start`). Set the environment variables below. Set the health check path to `/ready`.
3. **Seed once**: `npm run seed` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` set. Remove the seed password variable afterwards.
4. **Scheduled job**: run `npm run expire-orders` every 10 minutes (platform cron job). Without it, abandoned online payments keep stock locked.
5. **Razorpay webhook**: URL `https://<api-domain>/api/v1/payments/razorpay/webhook`, events `payment.captured`, `payment.failed`, `order.paid`, secret = `RAZORPAY_WEBHOOK_SECRET`.

## Option B: your own server (Docker)
`cp server/.env.example server/.env`, fill it in, then `docker compose up -d --build`. Put Caddy or nginx in front for HTTPS. (The compose file and Dockerfile were written but not built in my environment; run a test build first.)

## Environment variables (API)
| Variable | Production value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `JWT_SECRET` | 48+ random bytes, unique per environment |
| `CLIENT_ORIGINS` | exact website origins, comma-separated (e.g. `https://shivanisilks.in,https://www.shivanisilks.in`) |
| `TRUST_PROXY` | `1` when behind a platform load balancer |
| `CLOUDINARY_*` | from Cloudinary dashboard |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | **Test** keys first; Live keys only after the launch checklist |

Never commit `.env`. Never put secrets in `NEXT_PUBLIC_*` variables (those are visible in the browser).
