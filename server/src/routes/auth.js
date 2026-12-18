import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError, asyncHandler, validate } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const email = z.string().trim().toLowerCase().email().max(120);
const password = z.string().min(8).max(72).regex(/[A-Za-z]/, 'Needs a letter').regex(/\d/, 'Needs a number');
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number').optional(),
  password,
});
const loginSchema = z.object({ email, password: z.string().min(1).max(72) });

const sign = (user) => jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

router.post('/register', validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
  // Role is never taken from the request: everyone who registers is a customer.
  const user = await User.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: sign(user), user });
}));

router.post('/login', validate(loginSchema), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // Always run bcrypt so response time does not reveal whether the email exists.
  const ok = await bcrypt.compare(req.body.password, user?.passwordHash || DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');
  res.json({ token: sign(user), user });
}));

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

// Always answers the same way so it cannot be used to discover registered emails.
router.post('/forgot-password', validate(z.object({ email })), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    // TODO(Phase 10): send `${CLIENT_ORIGIN}/reset-password?token=${token}` through an email provider.
    if (env.NODE_ENV === 'development') console.log(`[dev only] password reset token for ${user.email}: ${token}`);
  }
  res.json({ message: 'If an account exists for this email, a reset link has been sent.' });
}));

router.post('/reset-password', validate(z.object({ token: z.string().length(64), password })), asyncHandler(async (req, res) => {
  const hash = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, 'Reset link is invalid or has expired');
  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined; user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. Please log in.' });
}));

export default router;
