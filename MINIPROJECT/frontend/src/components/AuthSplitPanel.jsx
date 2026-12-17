import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { validateTenDigitIndianPhone } from '../utils/phone.js';
import { PhoneInputField } from './PhoneInputField.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthSplitPanel({
  mode,
  setMode,
  reason,
  onClose,
  showGuestOption = false,
  onAuthenticated,
}) {
  const { authConfig, login, googleLogin, forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef(null);

  const activeMode = mode === 'forgot' ? 'forgot' : 'login';

  useEffect(() => {
    if (
      activeMode !== 'login' ||
      !authConfig.googleOAuthConfigured ||
      !authConfig.googleClientId ||
      !googleBtnRef.current
    ) {
      return undefined;
    }

    let cancelled = false;

    const renderButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: authConfig.googleClientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setError('');
          setInfo('');
          setSubmitting(true);
          try {
            const result = await googleLogin(response.credential);
            if (onAuthenticated && !result.needsPhoneCollection) {
              onAuthenticated(result.user);
            }
          } catch (err) {
            setError(err.message || 'Google Sign-In failed.');
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      const hostWidth = googleBtnRef.current.parentElement?.clientWidth || 320;
      const btnWidth = Math.max(220, Math.min(320, hostWidth));
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: btnWidth,
      });
    };

    if (window.google?.accounts?.id) {
      renderButton();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector('script[data-google-gsi="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', renderButton);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', renderButton);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = renderButton;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [
    activeMode,
    authConfig.googleOAuthConfigured,
    authConfig.googleClientId,
    googleLogin,
    onAuthenticated,
  ]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    let phoneCheck = null;
    if (activeMode === 'login') {
      phoneCheck = validateTenDigitIndianPhone(phoneDigits);
      if (!phoneCheck.valid) {
        setError(phoneCheck.error);
        return;
      }
      if (!password) {
        setError('Please enter your password.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (activeMode === 'forgot') {
        const res = await forgotPassword(email.trim());
        setInfo(
          res.message ||
            'If an account exists for that email address, a password reset link has been sent.'
        );
      } else {
        const result = await login(
          { email: email.trim(), phone: phoneCheck.normalized, password },
          phoneCheck.digits
        );
        setPassword('');
        if (onAuthenticated && !result.needsPhoneCollection) {
          onAuthenticated(result.user);
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split-card">
      {onClose && (
        <button
          type="button"
          className="icon-btn auth-split-close"
          aria-label="Close account modal"
          onClick={onClose}
        >
          <X size={20} strokeWidth={1.6} />
        </button>
      )}

      <div className="auth-split-visual">
        <img
          src="/assets/editorial/campaign-portrait.webp"
          alt="SÉVÉN Soft Feminine Campaign model portrait"
        />
        <div className="auth-split-overlay">
          <div className="auth-split-brand">SÉVÉN SKINCARE</div>
          <p className="auth-split-quote">“Not to change you, but to cherish you.”</p>
        </div>
      </div>

      <div className="auth-split-form">
        <span className="eyebrow">SÉVÉN Circle</span>
        <h2 className="section-title" style={{ fontSize: '1.9rem', marginBottom: '0.3rem' }}>
          {activeMode === 'forgot' ? 'Reset your password' : 'Welcome back'}
        </h2>
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: 'var(--color-ink-muted)' }}>
          {activeMode === 'forgot'
            ? 'Enter your registered email address to receive a 1-hour password reset link.'
            : reason || 'Sign in with your email and password to access your bag, orders, and preferences.'}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="input-field input-field--rect"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {activeMode === 'login' && (
            <>
              <PhoneInputField
                id="auth-phone"
                label="Phone Number (+91)"
                value={phoneDigits}
                onChange={setPhoneDigits}
                disabled={submitting}
              />

              <div className="field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="field-label" htmlFor="auth-password">
                    Password
                  </label>
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => switchMode('forgot')}
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="auth-password"
                  type="password"
                  className="input-field input-field--rect"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {error && <p className="form-feedback form-feedback--err">{error}</p>}
          {info && <p className="form-feedback form-feedback--ok">{info}</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1.1rem' }}>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : activeMode === 'forgot'
                ? 'Send Reset Link'
                : 'Sign In'}
            </button>

            {activeMode === 'login' && (
              <div className="auth-google-slot">
                <div className="auth-divider">
                  <span>or</span>
                </div>
                {authConfig.googleOAuthConfigured ? (
                  <div ref={googleBtnRef} className="auth-google-btn-host" />
                ) : (
                  <p className="auth-google-unconfigured">
                    Google Sign-In unavailable until <code>GOOGLE_CLIENT_ID</code> is configured.
                  </p>
                )}
              </div>
            )}

            {activeMode === 'forgot' && (
              <p className="auth-switch-copy">
                Remembered your password?{' '}
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={() => switchMode('login')}
                >
                  Back to Sign In
                </button>
              </p>
            )}

            {showGuestOption && onClose && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={onClose}>
                Later — Continue as Guest
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
