import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UserModel } from '../models/index.js';

export function signAuthToken(user) {
  const id = (user._id || user.id).toString();
  return jwt.sign(
    {
      kind: 'auth-session',
      sub: id,
      email: user.email,
      name: user.name,
      role: user.role || 'customer',
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

export function serializeUser(userDoc) {
  return {
    id: (userDoc._id || userDoc.id).toString(),
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role || 'customer',
    authProvider: userDoc.authProvider || 'local',
    hasPassword: Boolean(userDoc.passwordHash),
    phone: userDoc.phone || '',
    phoneVerified: Boolean(userDoc.phoneVerified),
    profilePhoto: userDoc.profilePhoto || '',
    defaultAddress: userDoc.defaultAddress || {},
    createdAt: userDoc.createdAt,
  };
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.kind && decoded.kind !== 'auth-session') {
      return res.status(401).json({ error: 'Complete verification to access your account.' });
    }
    const userDoc = await UserModel.findById(decoded.sub).lean();
    if (!userDoc) {
      return res.status(401).json({ error: 'Account session is no longer valid.' });
    }
    req.user = serializeUser(userDoc);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token. Please sign in again.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required.' });
  }
  return next();
}
