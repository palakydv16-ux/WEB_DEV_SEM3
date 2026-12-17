import { Router } from 'express';
import { requireDatabase } from '../config/db.js';
import { ContactModel } from '../models/index.js';
import { notifyAdminContactMessage } from '../services/emailService.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.use(requireDatabase);

router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res
        .status(400)
        .json({ error: 'Please share a brief note (at least 10 characters).' });
    }

    const saved = await ContactModel.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: String(subject || 'General Inquiry').trim(),
      message: message.trim(),
      status: 'Unread',
    });

    notifyAdminContactMessage(saved.toObject()).catch(() => {});

    return res.status(201).json({
      message: 'Your note has been received by the SÉVÉN studio.',
      inquiryId: saved._id.toString(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
