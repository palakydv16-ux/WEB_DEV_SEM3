import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { env, isGoogleOAuthConfigured } from '../config/env.js';
import { requireDatabase } from '../config/db.js';
import { UserModel } from '../models/index.js';
import { requireAuth, serializeUser, signAuthToken } from '../middleware/auth.js';
import {
  notifyAdminCustomerLogin,
  notifyAdminNewRegistration,
  sendPasswordResetEmail,
} from '../services/emailService.js';
import { normalizeIndianMobile } from '../utils/phone.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TTL_MS = 60 * 60 * 1000;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AVATARS_DIR = path.resolve(__dirname, '../../uploads/avatars');

function hashToken(raw) {
  return crypto.createHash('sha256').update(String(raw)).digest('hex');
}

function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function removeLocalAvatar(photoUrl) {
  if (!photoUrl || typeof photoUrl !== 'string' || !photoUrl.startsWith('/uploads/avatars/')) {
    return;
  }
  const filename = path.basename(photoUrl);
  const resolved = path.resolve(AVATARS_DIR, filename);
  if (!resolved.startsWith(AVATARS_DIR + path.sep)) return;
  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing file
  }
}

// Public auth capability check (never exposes secrets)
router.get('/config', (_req, res) => {
  return res.json({
    googleOAuthConfigured: isGoogleOAuthConfigured(),
    googleClientId: env.googleClientId || '',
  });
});

router.use(requireDatabase);

router.post('/login', async (req, res, next) => {
  try {
    const { email, phone, password } = req.body || {};

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const rawPhone = typeof phone === 'string' || typeof phone === 'number' ? String(phone).trim() : '';
    if (!rawPhone) {
      return res.status(400).json({ error: 'Please enter your 10-digit mobile number (+91).' });
    }
    const normalizedSubmittedPhone = normalizeIndianMobile(rawPhone);
    if (!normalizedSubmittedPhone) {
      return res.status(400).json({
        error: 'Please enter a valid 10-digit Indian mobile number (+91).',
      });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Please enter your password.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userDoc = await UserModel.findOne({ email: normalizedEmail });
    if (!userDoc) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!userDoc.passwordHash) {
      return res.status(401).json({
        error:
          'This account was created with Google Sign-In. Please sign in with Google or use Forgot Password to set a password.',
      });
    }

    const valid = await bcrypt.compare(password, userDoc.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const storedPhone = normalizeIndianMobile(userDoc.phone);
    if (userDoc.phone && userDoc.phone.trim()) {
      if (!storedPhone || normalizedSubmittedPhone !== storedPhone) {
        return res.status(401).json({
          error: 'The mobile number entered does not match the number registered to this account.',
        });
      }
    }

    const needsPhoneCollection = !storedPhone;
    const user = serializeUser(userDoc);
    const token = signAuthToken(userDoc);

    notifyAdminCustomerLogin(user).catch(() => {});

    return res.json({ token, user, needsPhoneCollection });
  } catch (err) {
    return next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    if (!isGoogleOAuthConfigured()) {
      return res.status(503).json({
        error: 'Google Sign-In is not configured on the server (GOOGLE_CLIENT_ID missing).',
      });
    }

    const credential = String(req.body?.credential || '').trim();
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google credential token.' });
    }

    const client = new OAuth2Client(env.googleClientId);
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: env.googleClientId,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ error: 'Unable to verify Google Sign-In token.' });
    }

    if (!payload || !payload.email || !payload.email_verified) {
      return res
        .status(401)
        .json({ error: 'Google account email must be verified before signing in.' });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const googleSub = String(payload.sub);
    const displayName = String(payload.name || normalizedEmail.split('@')[0]).trim();

    let userDoc = await UserModel.findOne({
      $or: [{ googleId: googleSub }, { email: normalizedEmail }],
    });

    if (!userDoc) {
      userDoc = await UserModel.create({
        name: displayName,
        email: normalizedEmail,
        passwordHash: '',
        authProvider: 'google',
        googleId: googleSub,
        role: 'customer',
      });
      notifyAdminNewRegistration(userDoc).catch(() => {});
    } else {
      // Safely link Google ID to existing email account without creating duplicates
      let dirty = false;
      if (!userDoc.googleId) {
        userDoc.googleId = googleSub;
        dirty = true;
      }
      const desiredProvider = userDoc.passwordHash ? 'both' : 'google';
      if (userDoc.authProvider !== desiredProvider) {
        userDoc.authProvider = desiredProvider;
        dirty = true;
      }
      if (dirty) await userDoc.save();
    }

    const needsPhoneCollection = !Boolean(normalizeIndianMobile(userDoc.phone));
    const user = serializeUser(userDoc);
    const token = signAuthToken(userDoc);

    notifyAdminCustomerLogin(user).catch(() => {});

    return res.json({ token, user, needsPhoneCollection });
  } catch (err) {
    return next(err);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const userDoc = await UserModel.findOne({ email });
    if (userDoc) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      userDoc.resetPasswordTokenHash = hashToken(rawToken);
      userDoc.resetPasswordExpiresAt = new Date(Date.now() + RESET_TTL_MS);
      await userDoc.save();
      await sendPasswordResetEmail(userDoc, rawToken);
    }

    return res.json({
      message:
        'If an account exists for that email address, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const rawToken = String(req.body?.token || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!rawToken || rawToken.length < 20) {
      return res.status(400).json({ error: 'Invalid password reset token.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const userDoc = await UserModel.findOne({
      resetPasswordTokenHash: hashToken(rawToken),
    });

    if (!userDoc) {
      return res.status(404).json({
        error: 'This password reset link is invalid or has already been used.',
      });
    }

    if (
      !userDoc.resetPasswordExpiresAt ||
      userDoc.resetPasswordExpiresAt.getTime() < Date.now()
    ) {
      userDoc.resetPasswordTokenHash = null;
      userDoc.resetPasswordExpiresAt = null;
      await userDoc.save();
      return res.status(410).json({
        error: 'This password reset link has expired. Please request a new one.',
      });
    }

    userDoc.passwordHash = await bcrypt.hash(newPassword, 12);
    userDoc.authProvider = userDoc.googleId ? 'both' : 'local';
    userDoc.resetPasswordTokenHash = null;
    userDoc.resetPasswordExpiresAt = null;
    await userDoc.save();

    return res.json({
      message: 'Your password has been updated. You may now sign in with your new password.',
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

// Authenticated phone collection for Google Sign-In or existing accounts missing a stored phone
router.put('/phone', requireAuth, async (req, res, next) => {
  try {
    const rawPhone =
      typeof req.body?.phone === 'string' || typeof req.body?.phone === 'number'
        ? String(req.body.phone).trim()
        : '';

    if (!rawPhone) {
      return res.status(400).json({ error: 'Please enter your 10-digit mobile number (+91).' });
    }

    const normalizedPhone = normalizeIndianMobile(rawPhone);
    if (!normalizedPhone) {
      return res.status(400).json({
        error: 'Please enter a valid 10-digit Indian mobile number (+91).',
      });
    }

    const userDoc = await UserModel.findById(req.user.id);
    if (!userDoc) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    if (normalizeIndianMobile(userDoc.phone)) {
      return res.status(409).json({
        error: 'A mobile number is already saved on your account. Manage it from My Profile.',
      });
    }

    const duplicate = await UserModel.findOne({
      phone: normalizedPhone,
      _id: { $ne: userDoc._id },
    }).lean();
    if (duplicate) {
      return res.status(409).json({
        error: 'An account with this mobile number already exists.',
      });
    }

    userDoc.phone = normalizedPhone;
    userDoc.phoneVerified = false;
    if (!userDoc.defaultAddress?.phone) {
      const existingAddr = userDoc.defaultAddress?.toObject
        ? userDoc.defaultAddress.toObject()
        : userDoc.defaultAddress || {};
      userDoc.defaultAddress = { ...existingAddr, phone: normalizedPhone };
    }
    await userDoc.save();

    return res.json({
      user: serializeUser(userDoc),
      message: 'Mobile number saved to your SÉVÉN account.',
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const { name, phone, defaultAddress = {} } = req.body || {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters long.' });
    }

    const existingDoc = await UserModel.findById(req.user.id);
    if (!existingDoc) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    let normalizedPhone = existingDoc.phone || '';
    let phoneVerified = Boolean(existingDoc.phoneVerified);
    if (phone !== undefined) {
      const rawPhone = String(phone || '').trim();
      if (rawPhone) {
        const parsed = normalizeIndianMobile(rawPhone);
        if (!parsed) {
          return res.status(400).json({
            error: 'Please enter a valid 10-digit Indian mobile number (with or without +91).',
          });
        }
        const duplicate = await UserModel.findOne({
          phone: parsed,
          _id: { $ne: req.user.id },
        }).lean();
        if (duplicate) {
          return res.status(409).json({
            error: 'An account with this mobile number already exists.',
          });
        }
        if (parsed !== existingDoc.phone) {
          phoneVerified = false;
        }
        normalizedPhone = parsed;
      } else {
        normalizedPhone = '';
        phoneVerified = false;
      }
    }

    const addressPhone = String(defaultAddress.phone ?? normalizedPhone).trim();

    const updated = await UserModel.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          name: name.trim(),
          phone: normalizedPhone,
          phoneVerified,
          defaultAddress: {
            fullName: String(defaultAddress.fullName || name).trim(),
            phone: addressPhone,
            email: String(defaultAddress.email || req.user.email).trim().toLowerCase(),
            street: String(defaultAddress.street || '').trim(),
            area: String(defaultAddress.area || '').trim(),
            city: String(defaultAddress.city || '').trim(),
            state: String(defaultAddress.state || '').trim(),
            pinCode: String(defaultAddress.pinCode || '').trim(),
          },
        },
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    return res.json({ user: serializeUser(updated), message: 'Profile updated successfully.' });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/profile/photo',
  requireAuth,
  express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_AVATAR_BYTES }),
  async (req, res, next) => {
    try {
      const buffer = req.body;
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        return res.status(400).json({
          error: 'Please upload a valid JPG, JPEG, PNG, or WebP image file (max 2 MB).',
        });
      }

      if (buffer.length > MAX_AVATAR_BYTES) {
        return res.status(413).json({ error: 'Profile photo must be 2 MB or smaller.' });
      }

      const ext = detectImageExtension(buffer);
      if (!ext) {
        return res.status(400).json({
          error: 'Invalid image format. Only JPG, JPEG, PNG, and WebP images are supported.',
        });
      }

      const userDoc = await UserModel.findById(req.user.id);
      if (!userDoc) {
        return res.status(404).json({ error: 'Account not found.' });
      }

      await fs.mkdir(AVATARS_DIR, { recursive: true });
      const filename = `${req.user.id}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const destination = path.resolve(AVATARS_DIR, filename);
      await fs.writeFile(destination, buffer);

      const previousPhoto = userDoc.profilePhoto;
      userDoc.profilePhoto = `/uploads/avatars/${filename}`;
      await userDoc.save();

      if (previousPhoto && previousPhoto !== userDoc.profilePhoto) {
        removeLocalAvatar(previousPhoto).catch(() => {});
      }

      return res.json({
        user: serializeUser(userDoc),
        message: 'Profile photo updated.',
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete('/profile/photo', requireAuth, async (req, res, next) => {
  try {
    const userDoc = await UserModel.findById(req.user.id);
    if (!userDoc) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const previousPhoto = userDoc.profilePhoto;
    userDoc.profilePhoto = '';
    await userDoc.save();

    if (previousPhoto) {
      removeLocalAvatar(previousPhoto).catch(() => {});
    }

    return res.json({
      user: serializeUser(userDoc),
      message: 'Profile photo removed.',
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }

    const userDoc = await UserModel.findById(req.user.id);
    if (!userDoc) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    if (userDoc.passwordHash) {
      if (!currentPassword || typeof currentPassword !== 'string') {
        return res.status(400).json({ error: 'Please enter your current password.' });
      }
      const valid = await bcrypt.compare(currentPassword, userDoc.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
    }

    userDoc.passwordHash = await bcrypt.hash(newPassword, 12);
    userDoc.authProvider = userDoc.googleId ? 'both' : 'local';
    await userDoc.save();

    return res.json({ message: 'Password updated securely.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
