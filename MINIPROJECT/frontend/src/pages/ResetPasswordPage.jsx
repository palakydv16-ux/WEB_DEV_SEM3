import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { resetPassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Missing password reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await resetPassword({ token, newPassword });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '520px' }}>
        <div className="panel-card">
          {done ? (
            <div style={{ textAlign: 'center' }}>
              <CheckCircle2
                size={40}
                strokeWidth={1.5}
                style={{ color: 'var(--color-burgundy)', marginInline: 'auto', marginBottom: '0.85rem' }}
              />
              <span className="eyebrow">Password Updated</span>
              <h1 className="section-title" style={{ fontSize: '2rem' }}>
                Ready to Sign In
              </h1>
              <p className="lead-copy" style={{ margin: '0.75rem 0 1.5rem' }}>
                Your password has been updated securely.
              </p>
              <Link to="/login" className="btn btn--primary">
                Go to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <span className="eyebrow">Account Recovery</span>
              <h1 className="section-title" style={{ fontSize: '2rem', marginBottom: '1rem' }}>
                Choose a New Password
              </h1>

              <div className="field-group">
                <label className="field-label" htmlFor="reset-pw">
                  New Password (min 8 characters)
                </label>
                <input
                  id="reset-pw"
                  type="password"
                  className="input-field input-field--rect"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reset-confirm">
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  className="input-field input-field--rect"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="form-feedback form-feedback--err" style={{ marginBottom: '1rem' }}>
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
