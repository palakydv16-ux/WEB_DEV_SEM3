import crypto from 'crypto';
import dns from 'dns/promises';
import { Router } from 'express';
import { requireDatabase } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { NewsletterModel } from '../models/index.js';
import {
  notifyAdminNewsletterSubscribe,
  sendNewsletterVerificationEmail,
  sendNewsletterWelcome,
} from '../services/emailService.js';

const router = Router();
const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

router.use(requireDatabase);

export function isValidEmailFormat(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length > 254 || trimmed.includes('..')) return false;
  if (!STRICT_EMAIL_REGEX.test(trimmed)) return false;
  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;
  const tld = parts[1].split('.').pop() || '';
  return /^[a-zA-Z]{2,}$/.test(tld);
}

export async function hasValidMxRecords(domain) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('DNS_TIMEOUT')), 4000)
  );
  try {
    const records = await Promise.race([dns.resolveMx(domain), timeout]);
    return Array.isArray(records) && records.some((r) => Boolean(r.exchange));
  } catch {
    return false;
  }
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

function maskEmail(email) {
  const [local, domain] = String(email).split('@');
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(1, local.length - 2))}@${domain}`;
}

// Authenticated customer newsletter status
router.get('/status', requireAuth, async (req, res, next) => {
  try {
    const subscriber = await NewsletterModel.findOne({ email: req.user.email })
      .select('-verificationTokenHash -unsubscribeToken')
      .lean();
    return res.json({
      email: req.user.email,
      status: subscriber ? subscriber.status : 'Not Subscribed',
      subscribedAt: subscriber?.subscribedAt || null,
      verifiedAt: subscriber?.verifiedAt || null,
      unsubscribedAt: subscriber?.unsubscribedAt || null,
    });
  } catch (err) {
    return next(err);
  }
});

// Authenticated subscribe (uses customer's verified account email)
async function handleAuthenticatedSubscribe(req, res, next) {
  try {
    const email = req.user.email;
    if (!isValidEmailFormat(email)) {
      return res.status(400).json({
        error: 'Your account email format is invalid for newsletter dispatches.',
      });
    }

    const normalized = email.trim().toLowerCase();
    const domain = normalized.split('@')[1];
    const validMx = await hasValidMxRecords(domain);
    if (!validMx) {
      return res.status(400).json({
        error: `The email domain "${domain}" does not appear to accept mail (no valid MX records found).`,
      });
    }

    const existing = await NewsletterModel.findOne({ email: normalized });
    if (existing && existing.status === 'Subscribed') {
      return res.status(200).json({
        subscribed: true,
        alreadySubscribed: true,
        status: 'Subscribed',
        message: 'You are already subscribed to SÉVÉN dispatches.',
      });
    }

    const rawVerificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenHash = hashToken(rawVerificationToken);
    const verificationExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);

    if (existing) {
      existing.status = 'Pending';
      existing.verificationTokenHash = verificationTokenHash;
      existing.verificationExpiresAt = verificationExpiresAt;
      existing.unsubscribedAt = null;
      await existing.save();
    } else {
      await NewsletterModel.create({
        email: normalized,
        status: 'Pending',
        verificationTokenHash,
        verificationExpiresAt,
        unsubscribeToken: crypto.randomBytes(24).toString('hex'),
        subscribedAt: new Date(),
      });
    }

    const emailResult = await sendNewsletterVerificationEmail(normalized, rawVerificationToken);
    if (!emailResult.sent) {
      return res.status(503).json({
        error:
          'Unable to send the verification email right now. Please check SMTP configuration or try again shortly.',
      });
    }

    return res.status(202).json({
      pendingVerification: true,
      alreadySubscribed: false,
      status: 'Pending',
      message:
        'A confirmation link has been sent to your registered email. Click it within 24 hours to activate your subscription.',
    });
  } catch (err) {
    return next(err);
  }
}

router.post('/', requireAuth, handleAuthenticatedSubscribe);
router.post('/subscribe', requireAuth, handleAuthenticatedSubscribe);

// Authenticated unsubscribe from Customer Dashboard or Homepage
router.post('/account-unsubscribe', requireAuth, async (req, res, next) => {
  try {
    const subscriber = await NewsletterModel.findOne({ email: req.user.email });
    if (!subscriber || subscriber.status === 'Unsubscribed') {
      return res.json({
        status: 'Unsubscribed',
        message: 'You are unsubscribed from SÉVÉN newsletter communications.',
      });
    }

    subscriber.status = 'Unsubscribed';
    subscriber.unsubscribedAt = new Date();
    subscriber.verificationTokenHash = null;
    subscriber.verificationExpiresAt = null;
    await subscriber.save();

    return res.json({
      status: 'Unsubscribed',
      message: 'You have been unsubscribed from SÉVÉN newsletter communications.',
    });
  } catch (err) {
    return next(err);
  }
});

// Double-opt-in email verification link
router.post('/verify', async (req, res, next) => {
  try {
    const rawToken = String(req.body?.token || '').trim();
    if (!rawToken || rawToken.length < 20) {
      return res.status(400).json({ error: 'Invalid verification token.' });
    }

    const tokenHash = hashToken(rawToken);
    const subscriber = await NewsletterModel.findOne({ verificationTokenHash: tokenHash });
    if (!subscriber) {
      return res.status(404).json({
        error: 'This confirmation link is invalid or has already been used.',
      });
    }

    if (
      !subscriber.verificationExpiresAt ||
      subscriber.verificationExpiresAt.getTime() < Date.now()
    ) {
      subscriber.verificationTokenHash = null;
      subscriber.verificationExpiresAt = null;
      await subscriber.save();
      return res.status(410).json({
        error:
          'This confirmation link has expired. Please subscribe again to receive a new link.',
      });
    }

    subscriber.status = 'Subscribed';
    subscriber.verifiedAt = new Date();
    subscriber.subscribedAt = new Date();
    subscriber.unsubscribedAt = null;
    subscriber.verificationTokenHash = null;
    subscriber.verificationExpiresAt = null;
    if (!subscriber.unsubscribeToken) {
      subscriber.unsubscribeToken = crypto.randomBytes(24).toString('hex');
    }
    await subscriber.save();

    const subObj = subscriber.toObject();
    sendNewsletterWelcome(subObj).catch(() => {});
    notifyAdminNewsletterSubscribe(subObj).catch(() => {});

    return res.json({
      verified: true,
      status: 'Subscribed',
      maskedEmail: maskEmail(subscriber.email),
      message: 'Thank you. Your SÉVÉN newsletter subscription is now confirmed.',
    });
  } catch (err) {
    return next(err);
  }
});

// Email-link unsubscribe verify & confirm
router.get('/unsubscribe/verify', async (req, res, next) => {
  try {
    const token = String(req.query.token || '').trim();
    if (!token) {
      return res.status(400).json({ error: 'Missing unsubscribe token.' });
    }
    const subscriber = await NewsletterModel.findOne({ unsubscribeToken: token }).lean();
    if (!subscriber) {
      return res.status(404).json({ error: 'This unsubscribe link is invalid or expired.' });
    }
    return res.json({
      maskedEmail: maskEmail(subscriber.email),
      status: subscriber.status,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/unsubscribe', async (req, res, next) => {
  try {
    const token = String(req.body?.token || '').trim();
    if (!token) {
      return res.status(400).json({ error: 'Missing unsubscribe token.' });
    }
    const subscriber = await NewsletterModel.findOne({ unsubscribeToken: token });
    if (!subscriber) {
      return res.status(404).json({ error: 'This unsubscribe link is invalid or expired.' });
    }

    if (subscriber.status !== 'Unsubscribed') {
      subscriber.status = 'Unsubscribed';
      subscriber.unsubscribedAt = new Date();
      subscriber.verificationTokenHash = null;
      subscriber.verificationExpiresAt = null;
      await subscriber.save();
    }

    return res.json({
      status: 'Unsubscribed',
      message: 'You have been unsubscribed from SÉVÉN newsletter communications.',
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
