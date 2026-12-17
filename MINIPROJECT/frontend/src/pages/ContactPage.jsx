import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const senderName = user ? user.name : form.name;
    const senderEmail = user ? user.email : form.email;

    if (!senderName || senderName.trim().length < 2) {
      setStatus({ type: 'err', text: 'Please provide your name.' });
      return;
    }
    if (!senderEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setStatus({ type: 'err', text: 'Please provide a valid email address.' });
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus({ type: 'err', text: 'Please share a brief note (at least 10 characters).' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.sendContact({
        name: senderName,
        email: senderEmail,
        subject: form.subject,
        message: form.message,
      });
      setStatus({ type: 'ok', text: `${res.message} Reference: ${res.inquiryId}` });
      setForm({
        name: user?.name || '',
        email: user?.email || '',
        subject: '',
        message: '',
      });
    } catch (err) {
      setStatus({
        type: 'err',
        text: err.message || 'Unable to send your message right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="section section--cream">
      <div className="container split-showcase contact-grid" style={{ alignItems: 'start' }}>
        <div>
          <span className="eyebrow">Client Care</span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.4rem)' }}>
            Write to Maison SÉVÉN
          </h1>
          <p className="lead-copy" style={{ marginTop: '1rem', maxWidth: '46ch' }}>
            Questions about our twelve daily essentials, packaging, or an existing order? Leave a
            note below and our studio team will respond thoughtfully.
          </p>

          <div className="contact-info-card">
            <span className="account-box-eyebrow">Studio Concierge</span>
            <p className="contact-hours-copy">Monday – Friday · 9:30 AM – 6:00 PM</p>
            <p className="contact-ethos-quote">“Not to change you, but to cherish you.”</p>
            <div className="contact-links-row">
              <Link to="/track" className="btn btn--secondary btn--sm">
                Track My Order
              </Link>
              <Link to="/shop" className="btn btn--ghost btn--sm">
                Explore Collection
              </Link>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="panel-card contact-form-card">
          <div style={{ marginBottom: '1.35rem' }}>
            <span className="account-box-eyebrow">Direct Inquiry</span>
            <h2 style={{ margin: '0.25rem 0 0', fontFamily: 'var(--font-serif)', fontSize: '1.55rem' }}>
              Send a Note
            </h2>
          </div>
          {user ? (
            <div
              style={{
                padding: '0.85rem 1rem',
                marginBottom: '1.15rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-cream)',
                border: '1px solid var(--color-taupe-soft)',
              }}
            >
              <span className="field-label">Authenticated Sender</span>
              <div style={{ fontSize: '0.94rem', fontWeight: 500, marginTop: '0.15rem' }}>
                {user.name} · {user.email}
              </div>
            </div>
          ) : (
            <>
              <div className="field-group">
                <label className="field-label" htmlFor="contact-name">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="input-field input-field--rect"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarohi Mehta"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="contact-email">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="input-field input-field--rect"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  required
                />
              </div>
            </>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="contact-subject">
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              className="input-field input-field--rect"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Ritual question or order inquiry"
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="contact-message">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              className="input-field input-field--rect"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share your message..."
              required
            />
          </div>

          {status.text && (
            <p
              className={`form-feedback ${
                status.type === 'ok' ? 'form-feedback--ok' : 'form-feedback--err'
              }`}
              style={{ marginBottom: '1rem' }}
            >
              {status.text}
            </p>
          )}

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </main>
  );
}
