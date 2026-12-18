# Launch checklist

## Done and verified in development
- [x] 29 backend tests including embedded PostgreSQL integration tests pass (orders, stock under concurrency, coupons, reviews, reset flow, payment signatures and webhook, expiry job).
- [x] Server boots, seeds repeatably, compresses responses, rate-limits `/auth`, shuts down cleanly.
- [x] `npm audit` reports no known vulnerabilities in the installed packages (re-run before launch).

## Must do before real customers
**Payments**
- [ ] Complete a full test-mode flow with Razorpay test keys: success, failure, closing the tab (webhook), retry.
- [ ] Finish Razorpay KYC and switch to Live keys; update the webhook to the live secret.
- [ ] Decide your refund process (not built; use the Razorpay dashboard) and who watches for `[PAYMENT NEEDS REVIEW]` log lines.

**Security**
- [ ] Unique, long `JWT_SECRET` in production; admin password is long and not reused.
- [ ] `CLIENT_ORIGINS` lists only your real domains; HTTPS everywhere.
- [ ] Supabase database user has least privilege; IP access list is restricted; backups enabled and one restore tested.
- [ ] Add an uptime monitor on `/ready` and error alerting (e.g. Sentry) before launch.
- [ ] Decide on session length: logins last 7 days and cannot be revoked. Consider shorter tokens with refresh for the website.

**Email**
- [ ] Choose an email provider and implement sending for password reset and order confirmation (currently the reset link is only printed to the console in development).

**Website (not built yet: still the HTML prototypes)**
- [x] Next.js site, part 1: homepage, shop, product, bag, wishlist (see `web/README.md`).
- [ ] Next.js site, part 2: checkout + Razorpay, login/signup/account, orders, contact, admin dashboard.
- [ ] Real product photography uploaded through Cloudinary; use `f_auto,q_auto` URLs and `next/image`.
- [ ] Browser-test at 1440, 1280, 768, 390 and 360 px in English, Tamil and Hindi; check keyboard navigation and screen-reader labels; run Lighthouse (aim for 90+ performance and accessibility on the homepage).
- [ ] Real Tamil and Hindi copy reviewed by a native speaker (my translations are a first draft).

**Business and legal (confirm with an accountant/lawyer)**
- [ ] Final Privacy Policy, Terms, Shipping & Returns pages; GST invoices; seller details and grievance contact shown as required for Indian e-commerce.
- [ ] Courier/shipping integration and real delivery estimates.
