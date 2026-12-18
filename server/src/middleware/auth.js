import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { HttpError, asyncHandler } from '../utils/http.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(payload.sub).select('-passwordHash -resetTokenHash -resetTokenExpires');
      if (user) {
        req.user = user;
        return next();
      }
    } catch {
      // token invalid or expired
    }
  }
  
  throw new HttpError(401,'Sign in required');
});

export function checkoutAuth(req,res,next) {
  const key=req.get('X-Guest-Key');
  if(req.headers.authorization || !/^[a-f0-9-]{36}$/.test(key||'')) return requireAuth(req,res,next);
  const id='guest-'+crypto.createHmac('sha256',env.JWT_SECRET).update(key).digest('hex');
  req.user={id,_id:id,role:'guest'};
  next();
}

const adminOnly = (req, _res, next) =>
  req.user?.role === 'admin' ? next() : next(new HttpError(403, 'Admin access required'));
export const requireAdmin = [requireAuth, adminOnly];
