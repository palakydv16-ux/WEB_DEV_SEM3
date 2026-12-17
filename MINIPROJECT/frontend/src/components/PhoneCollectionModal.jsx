import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PhoneCall } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { validateTenDigitIndianPhone } from '../utils/phone.js';
import { PhoneInputField } from './PhoneInputField.jsx';

export function PhoneCollectionModal() {
  const { user, phonePromptOpen, suggestedPhone, saveLoginPhone, cancelPhoneCollection } =
    useAuth();
  const [phoneDigits, setPhoneDigits] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!phonePromptOpen) return;
    setPhoneDigits(suggestedPhone || '');
    setError('');
  }, [phonePromptOpen, suggestedPhone]);

  if (!phonePromptOpen || !user || typeof document === 'undefined') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const check = validateTenDigitIndianPhone(phoneDigits);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setSaving(true);
    try {
      await saveLoginPhone(check.normalized);
    } catch (err) {
      setError(err.message || 'Unable to save mobile number. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-collection-title"
      aria-describedby="phone-collection-desc"
    >
      <div className="modal-card phone-collection-card" onClick={(e) => e.stopPropagation()}>
        <div className="logout-confirm-icon" aria-hidden="true">
          <PhoneCall size={20} strokeWidth={1.6} />
        </div>

        <span className="eyebrow">Maison SÉVÉN</span>
        <h2 id="phone-collection-title" className="logout-confirm-title">
          Add Your Mobile Number
        </h2>
        <p id="phone-collection-desc" className="logout-confirm-copy">
          Welcome, <strong>{user.name}</strong> ({user.email}). Please enter your 10-digit Indian
          mobile number to complete your SÉVÉN account profile.
        </p>

        <form onSubmit={handleSubmit} noValidate style={{ textAlign: 'left', marginTop: '0.5rem' }}>
          <PhoneInputField
            id="collect-phone-input"
            label="Mobile Number (+91 India)"
            value={phoneDigits}
            onChange={setPhoneDigits}
            disabled={saving}
            hint="Used strictly for order updates and account matching — no OTP required."
          />

          {error && <p className="form-feedback form-feedback--err">{error}</p>}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
              marginTop: '1rem',
            }}
          >
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving Mobile Number...' : 'Save & Continue'}
            </button>
            <button
              type="button"
              className="auth-inline-link"
              style={{ alignSelf: 'center', marginTop: '0.25rem' }}
              disabled={saving}
              onClick={cancelPhoneCollection}
            >
              Sign out &amp; switch account
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
