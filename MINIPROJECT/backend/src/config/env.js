import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET) {
  console.warn(
    '[SÉVÉN API] Warning: JWT_SECRET is not set in backend/.env. Using a temporary development secret — set a strong random JWT_SECRET before deployment.'
  );
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret: process.env.JWT_SECRET || (isProd ? '' : 'seven-skincare-dev-jwt-secret-set-in-env'),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim(),
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT) || 587,
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.EMAIL_FROM || process.env.SMTP_USER || '').trim(),
  },
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').trim(),
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  googleClientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
  isProd,
};

export function isSmtpConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass && env.smtp.from);
}

export function isAdminEmailConfigured() {
  return Boolean(isSmtpConfigured() && env.adminEmail);
}

export function isGoogleOAuthConfigured() {
  return Boolean(env.googleClientId);
}
