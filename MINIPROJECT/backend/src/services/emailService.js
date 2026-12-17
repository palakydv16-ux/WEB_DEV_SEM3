import nodemailer from 'nodemailer';
import { env, isAdminEmailConfigured, isSmtpConfigured } from '../config/env.js';

let cachedTransporter = null;

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return cachedTransporter;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(date) {
  return new Date(date || Date.now()).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function renderBrandLayout({ title, eyebrow, bodyHtml }) {
  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:24px;background-color:#F8EFE6;font-family:'Helvetica Neue',Arial,sans-serif;color:#2E1F1D;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#FFFDF9;border:1px solid #DFD2C4;border-radius:8px;overflow:hidden;">
        <tr>
          <td style="background:#6B0F1A;padding:22px 28px;text-align:center;color:#FFFDF9;">
            <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:0.22em;">SÉVÉN</div>
            <div style="font-size:10px;letter-spacing:0.32em;color:#E3D2B8;margin-top:4px;">SKINCARE</div>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#8B3A3A;margin-bottom:8px;">${escapeHtml(eyebrow)}</div>
            <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:24px;color:#2E1F1D;">${escapeHtml(title)}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 28px;background:#F8EFE6;border-top:1px solid #DFD2C4;text-align:center;font-family:Georgia,serif;font-style:italic;color:#6B0F1A;font-size:14px;">
            “Not to change you, but to cherish you.”
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

async function sendMail({ to, subject, html, text }) {
  const transporter = getTransporter();
  if (!transporter || !to) {
    return { sent: false, reason: 'SMTP or recipient not configured.' };
  }
  try {
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      html,
      text,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[SÉVÉN Email] Delivery failed:', err.message);
    return { sent: false, reason: err.message };
  }
}

export async function notifyAdminNewRegistration(user) {
  if (!isAdminEmailConfigured()) return { sent: false, reason: 'Admin/SMTP not configured.' };
  const dateStr = formatDate(user.createdAt);
  return sendMail({
    to: env.adminEmail,
    subject: `SÉVÉN Owner Alert · New Registration (${user.name})`,
    html: renderBrandLayout({
      eyebrow: 'Event: New Registration',
      title: 'A new customer joined SÉVÉN',
      bodyHtml: `
        <p style="margin:0 0 14px;line-height:1.6;">A new customer account was created.</p>
        <table width="100%" cellpadding="8" cellspacing="0" style="background:#F8EFE6;border:1px solid #DFD2C4;border-radius:6px;font-size:14px;">
          <tr><td><strong>Customer Name:</strong></td><td>${escapeHtml(user.name)}</td></tr>
          <tr><td><strong>Customer Email:</strong></td><td>${escapeHtml(user.email)}</td></tr>
          <tr><td><strong>Registration Date:</strong></td><td>${escapeHtml(dateStr)}</td></tr>
          <tr><td><strong>Event:</strong></td><td>New Registration</td></tr>
        </table>
      `,
    }),
    text: `Event: New Registration\nName: ${user.name}\nEmail: ${user.email}\nDate: ${dateStr}`,
  });
}

export async function notifyAdminCustomerLogin(user) {
  if (!isAdminEmailConfigured()) return { sent: false, reason: 'Admin/SMTP not configured.' };
  const dateStr = formatDate(new Date());
  return sendMail({
    to: env.adminEmail,
    subject: `SÉVÉN Owner Alert · Customer Login (${user.name})`,
    html: renderBrandLayout({
      eyebrow: 'Event: Customer Login',
      title: 'Customer sign-in recorded',
      bodyHtml: `
        <table width="100%" cellpadding="8" cellspacing="0" style="background:#F8EFE6;border:1px solid #DFD2C4;border-radius:6px;font-size:14px;">
          <tr><td><strong>Customer Name:</strong></td><td>${escapeHtml(user.name)}</td></tr>
          <tr><td><strong>Customer Email:</strong></td><td>${escapeHtml(user.email)}</td></tr>
          <tr><td><strong>Login Date &amp; Time:</strong></td><td>${escapeHtml(dateStr)}</td></tr>
          <tr><td><strong>Event:</strong></td><td>Customer Login</td></tr>
        </table>
      `,
    }),
    text: `Event: Customer Login\nName: ${user.name}\nEmail: ${user.email}\nDate: ${dateStr}`,
  });
}

function renderOrderTableHtml(order) {
  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #DFD2C4;">${escapeHtml(i.name)} (${escapeHtml(i.volume)})</td>
        <td style="padding:8px;border-bottom:1px solid #DFD2C4;text-align:center;">${i.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #DFD2C4;text-align:right;">$${i.lineTotal}</td>
      </tr>`
    )
    .join('');

  const addr = order.deliveryAddress;
  const formattedAddress = `${addr.fullName}, ${addr.street}, ${addr.area}, ${addr.city}, ${addr.state} - ${addr.pinCode} (Phone: ${addr.phone})`;

  return `
    <p style="margin:0 0 12px;font-size:14px;">
      <strong>Order ID:</strong> ${escapeHtml(order.orderId)}<br/>
      <strong>Order Date:</strong> ${escapeHtml(formatDate(order.createdAt))}<br/>
      <strong>Order Status:</strong> ${escapeHtml(order.orderStatus)}<br/>
      <strong>Payment Status:</strong> ${escapeHtml(order.paymentStatus)}
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #DFD2C4;border-radius:6px;margin:14px 0;font-size:14px;">
      <tr style="background:#F8EFE6;">
        <th align="left" style="padding:8px;">Product</th>
        <th align="center" style="padding:8px;">Qty</th>
        <th align="right" style="padding:8px;">Subtotal</th>
      </tr>
      ${rows}
      <tr>
        <td colspan="2" style="padding:10px 8px;font-weight:bold;">Total Amount</td>
        <td style="padding:10px 8px;text-align:right;font-weight:bold;color:#6B0F1A;">$${order.totalAmount}</td>
      </tr>
    </table>
    <p style="margin:12px 0 0;font-size:14px;">
      <strong>Delivery Address:</strong><br/>${escapeHtml(formattedAddress)}
    </p>
  `;
}

export async function notifyAdminNewOrder(order) {
  if (!isAdminEmailConfigured()) return { sent: false, reason: 'Admin/SMTP not configured.' };
  return sendMail({
    to: env.adminEmail,
    subject: `SÉVÉN New Order · ${order.orderId} ($${order.totalAmount})`,
    html: renderBrandLayout({
      eyebrow: 'Event: New Order',
      title: `Order ${order.orderId} Placed`,
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:14px;">
          <strong>Customer:</strong> ${escapeHtml(order.customerSnapshot.name)} (${escapeHtml(order.customerSnapshot.email)})
        </p>
        ${renderOrderTableHtml(order)}
      `,
    }),
    text: `New Order ${order.orderId} from ${order.customerSnapshot.name} (${order.customerSnapshot.email}) — Total $${order.totalAmount}. Status: ${order.orderStatus}, Payment: ${order.paymentStatus}.`,
  });
}

export async function sendCustomerOrderConfirmation(order) {
  if (!isSmtpConfigured()) return { sent: false, reason: 'SMTP not configured.' };
  return sendMail({
    to: order.deliveryAddress.email || order.customerSnapshot.email,
    subject: `Your SÉVÉN Order Confirmation · ${order.orderId}`,
    html: renderBrandLayout({
      eyebrow: 'Order Confirmation',
      title: `Thank you, ${order.deliveryAddress.fullName}`,
      bodyHtml: `
        <p style="margin:0 0 14px;line-height:1.6;">
          Your SÉVÉN order has been placed. You may view and track your order status anytime inside your SÉVÉN account.
        </p>
        ${renderOrderTableHtml(order)}
      `,
    }),
    text: `Thank you for your SÉVÉN order (${order.orderId}). Total: $${order.totalAmount}. Order Status: ${order.orderStatus}. Payment Status: ${order.paymentStatus}.`,
  });
}

export async function notifyAdminContactMessage(contact) {
  if (!isAdminEmailConfigured()) return { sent: false, reason: 'Admin/SMTP not configured.' };
  return sendMail({
    to: env.adminEmail,
    subject: `SÉVÉN Contact Inquiry · ${contact.subject || 'General Inquiry'}`,
    html: renderBrandLayout({
      eyebrow: 'Event: Contact Message',
      title: 'New Client Care Message',
      bodyHtml: `
        <p style="margin:0 0 12px;font-size:14px;">
          <strong>Sender Name:</strong> ${escapeHtml(contact.name)}<br/>
          <strong>Sender Email:</strong> ${escapeHtml(contact.email)}<br/>
          <strong>Subject:</strong> ${escapeHtml(contact.subject)}<br/>
          <strong>Submitted:</strong> ${escapeHtml(formatDate(contact.createdAt))}
        </p>
        <div style="padding:14px;background:#F8EFE6;border:1px solid #DFD2C4;border-radius:6px;white-space:pre-wrap;font-size:14px;">
          ${escapeHtml(contact.message)}
        </div>
      `,
    }),
    text: `Contact from ${contact.name} (${contact.email}) — ${contact.subject}\n\n${contact.message}`,
  });
}

export async function notifyAdminNewsletterSubscribe(subscriber) {
  if (!isAdminEmailConfigured()) return { sent: false, reason: 'Admin/SMTP not configured.' };
  return sendMail({
    to: env.adminEmail,
    subject: `SÉVÉN Newsletter · New Subscriber (${subscriber.email})`,
    html: renderBrandLayout({
      eyebrow: 'Event: Newsletter Subscription',
      title: 'New Newsletter Subscriber',
      bodyHtml: `
        <p style="margin:0;font-size:14px;">
          <strong>Email:</strong> ${escapeHtml(subscriber.email)}<br/>
          <strong>Status:</strong> ${escapeHtml(subscriber.status)}<br/>
          <strong>Subscribed At:</strong> ${escapeHtml(formatDate(subscriber.subscribedAt))}
        </p>
      `,
    }),
    text: `New newsletter subscriber: ${subscriber.email} at ${formatDate(subscriber.subscribedAt)}`,
  });
}

export async function sendPasswordResetEmail(user, rawToken) {
  if (!isSmtpConfigured()) return { sent: false, reason: 'SMTP not configured.' };
  const resetUrl = `${env.frontendUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(rawToken)}`;
  return sendMail({
    to: user.email,
    subject: 'Reset Your SÉVÉN Skincare Password',
    html: renderBrandLayout({
      eyebrow: 'Password Assistance',
      title: 'Reset your password',
      bodyHtml: `
        <p style="margin:0 0 18px;line-height:1.65;font-size:15px;">
          Hello ${escapeHtml(user.name)}, we received a request to reset the password for your SÉVÉN Skincare account. Click below within 1 hour to choose a new password:
        </p>
        <p style="margin:0 0 22px;">
          <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#6B0F1A;color:#FFFDF9;text-decoration:none;border-radius:999px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">
            Reset Password
          </a>
        </p>
        <p style="margin:0;font-size:12px;color:#6C5A55;line-height:1.5;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      `,
    }),
    text: `Reset your SÉVÉN Skincare password within 1 hour: ${resetUrl}`,
  });
}

export async function sendNewsletterVerificationEmail(email, rawToken) {
  if (!isSmtpConfigured()) return { sent: false, reason: 'SMTP not configured.' };
  const verifyUrl = `${env.frontendUrl.replace(/\/$/, '')}/newsletter/verify?token=${encodeURIComponent(rawToken)}`;
  return sendMail({
    to: email,
    subject: 'Confirm Your SÉVÉN Skincare Newsletter Subscription',
    html: renderBrandLayout({
      eyebrow: 'Confirm Your Subscription',
      title: 'One gentle step to join SÉVÉN',
      bodyHtml: `
        <p style="margin:0 0 18px;line-height:1.65;font-size:15px;">
          Thank you for requesting SÉVÉN Skincare editorial dispatches. Please confirm your email address by clicking the link below within 24 hours:
        </p>
        <p style="margin:0 0 22px;">
          <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#6B0F1A;color:#FFFDF9;text-decoration:none;border-radius:999px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">
            Confirm Subscription
          </a>
        </p>
        <p style="margin:0;font-size:12px;color:#6C5A55;line-height:1.5;">
          If you did not request this subscription, you may safely ignore this message. No further emails will be sent unless you confirm.
        </p>
      `,
    }),
    text: `Confirm your SÉVÉN Skincare newsletter subscription within 24 hours: ${verifyUrl}`,
  });
}

export async function sendNewsletterWelcome(subscriber) {
  if (!isSmtpConfigured()) return { sent: false, reason: 'SMTP not configured.' };
  const unsubscribeUrl = `${env.frontendUrl.replace(/\/$/, '')}/unsubscribe?token=${encodeURIComponent(subscriber.unsubscribeToken)}`;
  return sendMail({
    to: subscriber.email,
    subject: 'Welcome to SÉVÉN Skincare Dispatches',
    html: renderBrandLayout({
      eyebrow: 'Editorial Circle',
      title: 'Welcome to SÉVÉN',
      bodyHtml: `
        <p style="margin:0 0 16px;line-height:1.65;font-size:15px;">
          Thank you for joining our quiet editorial circle. You will receive seasonal ritual notes and curated collection updates from SÉVÉN Skincare.
        </p>
        <p style="margin:24px 0 0;font-size:12px;color:#6C5A55;">
          Prefer to step back? You may <a href="${unsubscribeUrl}" style="color:#6B0F1A;text-decoration:underline;">unsubscribe here</a> at any time.
        </p>
      `,
    }),
    text: `Welcome to SÉVÉN Skincare. To unsubscribe at any time, visit: ${unsubscribeUrl}`,
  });
}
