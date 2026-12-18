# SHIVANI SILKS backend technology stack

## 1. Runtime and framework
The REST API runs on Node.js 20 or later with native ES modules. Express.js (^5.3.0) handles routing and middleware. Node.js 22 is recommended for the full project.

## 2. Database and data modelling
Supabase hosts PostgreSQL. The Express server connects over TLS using node-postgres (pg ^8.16.3) and a private DATABASE_URL. The silk schema contains users, products, categories, orders, coupons and reviews. Each table stores a text primary key and JSONB record. SQL indexes enforce uniqueness. The server uses parameterised queries and the schema enables row-level security. Product photos ship with the website. PostgreSQL stores their paths.

## 3. Authentication and security
The API signs JWTs with jsonwebtoken and hashes passwords with bcryptjs using 12 salt rounds. Helmet sets HTTP security headers. CORS checks CLIENT_ORIGINS and express-rate-limit limits authentication requests. The application manages login independently of Supabase Auth.

## 4. Validation and verification
Zod validates API inputs. Node.js crypto verifies Razorpay checkout and webhook signatures using HMAC-SHA256.

## 5. Payments
The server calls the Razorpay REST API at https://api.razorpay.com/v1/. Express preserves req.rawBody for webhook verification. The handler processes payment.captured, order.paid and payment.failed events.

## 6. Performance and configuration
Compression provides gzip response compression, Morgan logs HTTP requests and dotenv loads server configuration from .env. Automated database tests use an isolated PostgreSQL engine through PGlite.
