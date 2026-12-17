import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { UserModel } from '../models/index.js';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return '';
}

function promptHidden(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(question);

    if (!stdin.isTTY) {
      reject(new Error('Interactive terminal required for password input.'));
      return;
    }

    let input = '';
    const wasRaw = Boolean(stdin.isRaw);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    const cleanup = () => {
      stdin.removeListener('data', onData);
      try {
        stdin.setRawMode(wasRaw);
      } catch {
        // Ignore if stream already closed
      }
      stdin.pause();
    };

    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          cleanup();
          stdout.write('\n');
          resolve(input);
          return;
        }
        if (ch === '\u0003') {
          cleanup();
          stdout.write('\n');
          reject(new Error('Cancelled by user.'));
          return;
        }
        if (ch === '\u0008' || ch === '\u007f') {
          if (input.length > 0) {
            input = input.slice(0, -1);
            stdout.write('\b \b');
          }
          continue;
        }
        // Ignore control characters other than handled above
        if (ch.charCodeAt(0) >= 32) {
          input += ch;
          stdout.write('*');
        }
      }
    };

    stdin.on('data', onData);
  });
}

async function run() {
  const email = (getArg('--email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const name = (getArg('--name') || 'SÉVÉN Administrator').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Error: Missing valid ADMIN_EMAIL in backend/.env or --email argument.');
    process.exitCode = 1;
    return;
  }

  const db = await connectDatabase();
  if (!db.mongoConnected) {
    console.error('Cannot create admin account because MongoDB is not connected.');
    process.exitCode = 1;
    return;
  }

  try {
    const existingAdmin = await UserModel.findOne({ email, role: 'admin' }).lean();
    if (existingAdmin && !process.argv.includes('--reset-password')) {
      console.info(
        '[SÉVÉN Admin Setup] An administrator account for ADMIN_EMAIL already exists. Pass --reset-password to update its password without creating duplicates.'
      );
      return;
    }

    let password = getArg('--password') || process.env.ADMIN_INITIAL_PASSWORD || '';
    if (!password) {
      if (!process.stdin.isTTY) {
        console.error(
          'Interactive terminal required to enter admin password. Run `npm run create-admin` directly in your VS Code PowerShell terminal.'
        );
        process.exitCode = 1;
        return;
      }
      password = await promptHidden('Enter a strong admin password (min 8 chars): ');
      const confirm = await promptHidden('Confirm admin password: ');
      if (password !== confirm) {
        console.error('Error: Passwords do not match.');
        process.exitCode = 1;
        return;
      }
    }

    if (!password || password.length < 8) {
      console.error('Error: Password must be at least 8 characters long.');
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const existingUser = await UserModel.findOne({ email });

    if (existingUser) {
      existingUser.role = 'admin';
      existingUser.name = name || existingUser.name;
      existingUser.passwordHash = passwordHash;
      await existingUser.save();
      console.info('[SÉVÉN Admin Setup] Updated existing account for ADMIN_EMAIL to role: admin.');
    } else {
      await UserModel.create({
        name,
        email,
        passwordHash,
        role: 'admin',
      });
      console.info('[SÉVÉN Admin Setup] Created first admin account for ADMIN_EMAIL.');
    }
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run()
  .then(() => {
    process.exit(process.exitCode || 0);
  })
  .catch((err) => {
    console.error('[SÉVÉN Admin Setup Error]', err.message || err);
    mongoose
      .disconnect()
      .catch(() => {})
      .finally(() => process.exit(1));
  });
