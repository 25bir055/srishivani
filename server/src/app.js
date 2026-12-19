import express from 'express';
import { ready } from './config/db.js';
import helmet from 'helmet';
import compression from 'compression';

import cors from 'cors';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import { env, allowedOrigins } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import auth from './routes/auth.js';
import users from './routes/users.js';
import products from './routes/products.js';
import categories from './routes/categories.js';
import orders from './routes/orders.js';
import coupons from './routes/coupons.js';
import reviews from './routes/reviews.js';
import admin from './routes/admin.js';
import payments from './routes/payments.js';
import { router as customRequests } from './routes/customRequests.js';

const app = express();
app.disable('x-powered-by');
// Behind a load balancer (Render, Railway, nginx) set TRUST_PROXY=1 so rate limits use the real client IP.
app.set('trust proxy', env.TRUST_PROXY);
app.use(helmet());
app.use(compression());
app.use(cors({
  // Browsers must come from an allowed origin. Requests with no Origin (mobile apps, curl) are allowed through.
  origin: (origin, cb) => (!origin || allowedOrigins.includes(origin) ? cb(null, true) : cb(null, false)),
}));
app.use(express.json({
  limit: '100kb',
  // The webhook signature is computed over the exact raw bytes, so keep them for that one route.
  verify: (req, _res, buf) => { if (req.originalUrl.startsWith('/api/v1/payments/razorpay/webhook')) req.rawBody = buf; },
}));
if (env.NODE_ENV !== 'test') app.use(morgan('tiny'));

app.get('/health', (_req, res) => res.json({ status: 'ok' })); // liveness: the process is up
app.get('/ready', async (_req, res) => // readiness: safe to send traffic (database connected)
  await ready() ? res.json({ status: 'ready' }) : res.status(503).json({ status: 'not ready' }));

const api = express.Router();
api.use('/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }), auth);
api.use('/users', users);
api.use('/products', products);
api.use('/categories', categories);
api.use('/orders', orders);
api.use('/coupons', coupons);
api.use('/reviews', reviews);
api.use('/admin', admin);
api.use('/payments', payments);
api.use('/custom-requests', customRequests);
app.use('/api/v1', api);

app.use(notFound);
app.use(errorHandler);
export default app;
