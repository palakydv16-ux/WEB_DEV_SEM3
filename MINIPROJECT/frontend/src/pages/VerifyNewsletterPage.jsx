import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck, XCircle } from 'lucide-react';
import { api } from '../services/api.js';

export function VerifyNewsletterPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const attemptedRef = useRef(false);

  const [state, setState] = useState({
    loading: Boolean(token),
    verified: false,
    message: '',
    error: token ? '' : 'No confirmation token was found in this link.',
  });

  useEffect(() => {
    if (!token || attemptedRef.current) return;
    attemptedRef.current = true;

    api
      .verifyNewsletter(token)
      .then((res) => {
        setState({
          loading: false,
          verified: true,
          message: res.message || 'Your SÉVÉN newsletter subscription is now active.',
          error: '',
        });
      })
      .catch((err) => {
        setState({
          loading: false,
          verified: false,
          message: '',
          error: err.message || 'Unable to verify your subscription link.',
        });
      });
  }, [token]);

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '620px' }}>
        <div className="panel-card" style={{ textAlign: 'center' }}>
          {state.loading ? (
            <>
              <MailCheck
                size={38}
                strokeWidth={1.5}
                style={{ color: 'var(--color-burgundy)', marginInline: 'auto', marginBottom: '1rem' }}
              />
              <span className="eyebrow">Verifying Subscription</span>
              <h1 className="section-title">Confirming your email...</h1>
              <p className="lead-copy">Please wait a moment while we activate your SÉVÉN dispatches.</p>
            </>
          ) : state.verified ? (
            <>
              <CheckCircle2
                size={42}
                strokeWidth={1.5}
                style={{ color: 'var(--color-burgundy)', marginInline: 'auto', marginBottom: '1rem' }}
              />
              <span className="eyebrow">Subscription Active</span>
              <h1 className="section-title">Welcome to SÉVÉN</h1>
              <p className="lead-copy" style={{ margin: '0.9rem 0 1.6rem' }}>
                {state.message}
              </p>
              <Link to="/shop" className="btn btn--primary">
                Explore Collection
              </Link>
            </>
          ) : (
            <>
              <XCircle
                size={40}
                strokeWidth={1.5}
                style={{ color: '#9e2a2b', marginInline: 'auto', marginBottom: '1rem' }}
              />
              <span className="eyebrow">Verification Failed</span>
              <h1 className="section-title">Confirmation Link Unavailable</h1>
              <p className="form-feedback form-feedback--err" style={{ margin: '1rem 0 1.6rem' }}>
                {state.error}
              </p>
              <Link to="/" className="btn btn--secondary">
                Return to Homepage
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
