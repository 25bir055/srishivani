# Shivani Silks for Windows

## Grey Handloom and order tracking

The launcher imports Grey Handloom Saree (Charcoal Grey, ₹1,900) and fills missing product pictures. If upgrading a configured store, preserve your private server/.env and web/.env.local files. Run npm run catalogue inside server once, then start the API and website. This command skips existing product slugs and preserves stock. See PHOTO-SOURCES.md for illustrative online images and source links.

Both uploaded sarees default to zero stock until you enter available quantities. Sign in at /admin with the seeded account, choose Products and use Edit beside the stock count. Allow 30 seconds for cached lists to update. Use the actual admin credentials from the first seed.

After checkout, click Track this order or open /track. Enter the SS order number and checkout mobile number. Use Refresh to see updates. Only status, item names, quantities, payment status, dates and order number are returned.
In /admin open Orders and refresh. Choose the next step and save. Processing means Order placed. Steps are Packed, Shipped, Out for delivery and Delivered. Cancellation closes the order. Online orders require verified payment before dispatch. Admins can change the estimated date. The estimate starts at five weekdays after checkout in India, excluding weekends but including public holidays. There is no automatic carrier feed. The order list shows the latest 200 entries.


See [Backend technology stack](BACKEND-STACK.md). The launcher adds Semi Taar on first use. For an existing installation run npm run catalogue in server. This skips matching slugs and inserts no demo products. Set SEMI_TAAR_STOCK in server/.env before first insertion if a verified quantity is available. The default is zero. To change it later edit the stock field inside silk.products.data in Supabase Table Editor for the semi-taar-sky-blue row. Open http://localhost:3000/product/semi-taar-sky-blue to view the gallery.

Open the extracted folder containing Start-Shivani.cmd in Android Studio. Install Node.js 22 with npm.
The web UI uses Next.js. Express connects to Supabase PostgreSQL over TLS. Existing JWT login and Razorpay routes are retained.

1. Use a new Supabase project. In SQL Editor run all of server/schema.sql once as the project owner. Look under the silk schema in Table Editor. Tables store the existing application records in JSONB with 24-character IDs. RLS is enabled. The server needs an owner connection, never a browser key.
2. Run Start-Shivani.cmd from the project root. On the first run it creates server/.env with random local credentials and opens it in Notepad. Replace the DATABASE_URL placeholder with the project's PostgreSQL Session pooler URI (port 5432). Replace [YOUR-PASSWORD] with the URL-encoded database password. Keep the full URI private. If your certificate requires a custom root, set SUPABASE_CA_FILE in server/.env to the path of the Supabase CA certificate. Choose your SEED_ADMIN_EMAIL before first seed. Keep the generated password private.
3. Save, close Notepad and run Start-Shivani.cmd again. First startup installs dependencies and inserts demo categories, eight products, a coupon and an admin into the new database. Existing matching records are skipped. No previous database records are imported. Use a fresh project for this demo. For existing data skip seeding and use the manual commands below.
4. Keep both terminals open. Check http://localhost:5000/ready and open http://localhost:3000 in Chrome. Use cash on delivery for a demo. Online payment requires your Razorpay keys and webhook configuration. Guest checkout uses a browser-tab key. Account history needs login.

Manual startup after configuring schema and environment
- In server run npm ci, optionally npm run seed, then npm start.
- In web run npm ci and npm run dev.
- Run npm test inside each directory. Server tests use isolated PostgreSQL via PGlite.
- Before public deployment configure the unpaid-order expiry job, email delivery, payment credentials and production secrets. Never publish server/.env.
