# SÉVÉN Skincare — Backend Setup & Configuration Guide

This guide explains how to configure **MongoDB Atlas**, **Gmail SMTP notifications**, **JWT authentication**, and the **first administrator account** for the SÉVÉN Skincare e-commerce application.

> **Important:** Never commit `backend/.env` or share real credentials in frontend code. `backend/.env` is already excluded in `.gitignore`.

---

## 1. MongoDB Atlas Account & Cluster Setup

1. Create or sign in to an account at [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a new **Project** (for example, `SEVEN-Skincare`) and build a free **M0 Shared Cluster**.
3. Under **Security → Database Access**, create a database user with **Read and write to any database** permissions and save its username and password.
4. Under **Security → Network Access**, click **Add IP Address**:
   - For local development, add your current IP address (or `0.0.0.0/0` temporarily during testing).

---

## 2. Obtaining the MongoDB Connection String (`MONGODB_URI`)

1. In MongoDB Atlas, go to **Deployment → Database** and click **Connect** on your cluster.
2. Choose **Drivers** (Node.js).
3. Copy the connection string, which looks like:
   ```text
   mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/seven-skincare?retryWrites=true&w=majority
   ```
4. Replace `<db_username>` and `<db_password>` with your database user credentials (URL-encode special characters in passwords if any). Add the database name `seven-skincare` before the `?`.

---

## 3. Configuring Gmail SMTP & Google App Password

SÉVÉN uses **Nodemailer** (`backend/src/services/emailService.js`) to send:
- Owner alerts to `ADMIN_EMAIL` (New Registration, Customer Login, New Order, Contact Message, Newsletter Subscription).
- Customer order confirmation emails and newsletter welcome emails (with secure unsubscribe links).

### Generating a Google App Password
1. Sign in to the Google account you want to send emails from.
2. Open [https://myaccount.google.com/security](https://myaccount.google.com/security) and ensure **2-Step Verification** is turned **ON**.
3. Search for **App passwords** in Google Account settings (or visit `https://myaccount.google.com/apppasswords`).
4. Create an App Password named `SEVEN Skincare Backend`.
5. Copy the 16-character password (no spaces needed).

### Gmail SMTP Values
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-16-char-app-password
EMAIL_FROM=SÉVÉN Skincare <your-gmail-address@gmail.com>
ADMIN_EMAIL=owner-notification-address@gmail.com
```
*(If using port `465`, `emailService.js` automatically enables SSL/TLS `secure: true`.)*

---

## 4. Generating `JWT_SECRET`

Generate a cryptographically random 64-character hex secret in PowerShell or Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output string into `JWT_SECRET=` inside `backend/.env`.

---

## 5. Placing Environment Variables (`backend/.env`)

1. Copy the template:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Open `backend/.env` and fill in every variable:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=<64-char-hex-secret>
   ADMIN_EMAIL=owner@example.com
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-gmail@gmail.com
   SMTP_PASS=your-app-password
   EMAIL_FROM=SÉVÉN Skincare <your-gmail@gmail.com>
   FRONTEND_URL=http://localhost:5173
   ```

---

## 6. Creating the First Admin Account Securely

Admin registration is **never exposed on a public HTTP endpoint**. Once `MONGODB_URI` is set in `backend/.env`, create your first administrator account using the CLI script:

```powershell
cd backend
npm run create-admin -- --email owner@example.com --password StrongPassword123! --name "SÉVÉN Owner"
```

- If the account does not exist, it creates one with `role: "admin"` and a bcrypt-hashed password.
- If a customer account with that email already exists, it promotes it to `role: "admin"`.
- Sign in on the website using those credentials to unlock the **Admin** link in the navbar (`/admin`).

---

## 7. Running Frontend and Backend

### Backend (`http://localhost:5000`)
```powershell
cd backend
npm install
npm run dev
```
Verify health at `http://localhost:5000/api/health`:
- `mongoConnected: true` confirms MongoDB Atlas is connected (and automatically seeds the 12 SÉVÉN products).
- `smtpConfigured: true` and `adminEmailConfigured: true` confirm email notifications are active.

### Frontend (`http://localhost:5173`)
In a second terminal:
```powershell
cd frontend
npm install
npm run dev
```

---

## 8. Testing Email Notifications, Auth, Cart, Orders, Tracking & Newsletter

1. **Registration & Login Alerts:** Register a new customer on `/account` (or via the modal) → check MongoDB `users` collection and verify the `Event: New Registration` email at `ADMIN_EMAIL`. Sign in again → verify `Event: Customer Login` email (never includes password or JWT).
2. **Compulsory Login for Cart & Buy Now:** While signed out, click `Add to Bag` or `Buy Now` → verify the sign-in modal opens explaining login is required → sign in → verify the item is added automatically to MongoDB `carts` (and `Buy Now` proceeds to `/checkout`). Refresh the page to confirm the cart persists.
3. **Order Placement & My Orders:** Complete the 8-field delivery form on `/checkout` and click `Place Order` → verify `orders` record in MongoDB (`orderStatus: "Order Placed"`, `paymentStatus: "Pending"`), cart clears, and owner + customer emails arrive. View the order under `/account` (**My Orders**).
4. **Order Tracking & Admin Status Updates:** Sign in as Admin on `/admin` → update the order's status (e.g., `Order Confirmed` → `Processing` → `Shipped`) → open `/track/<ORDER_ID>` as the customer to confirm the updated timeline.
5. **Contact Us:** Submit the form on `/contact` → check MongoDB `contacts`, `/admin` Contact Messages tab, and `ADMIN_EMAIL`.
6. **Newsletter Subscribe & Unsubscribe:** Subscribe on the homepage → check MongoDB `newsletters` (`status: "Subscribed"`), welcome email, and duplicate-prevention on second submit. Click the unsubscribe link (`/unsubscribe?token=...`) in the welcome email → confirm → verify MongoDB status updates to `"Unsubscribed"` without deleting the record.
