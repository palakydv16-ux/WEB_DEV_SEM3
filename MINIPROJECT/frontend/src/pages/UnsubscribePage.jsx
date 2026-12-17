import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';

export function UnsubscribePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [state, setState] = useState({
    loading: Boolean(token),
    maskedEmail: '',
    status: '',
    error: token ? '' : 'No unsubscribe token was provided in this link.',
    done: false,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .verifyUnsubscribe(token)
      .then((res) => {
        setState({
          loading: false,
          maskedEmail: res.maskedEmail,
          status: res.status,
          error: '',
          done: res.status === 'Unsubscribed',
        });
      })
      .catch((err) => {
        setState({
          loading: false,
          maskedEmail: '',
          status: '',
          error: err.message || 'Invalid or expired unsubscribe link.',
          done: false,
        });
      });
  }, [token]);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await api.confirmUnsubscribe(token);
      setState((prev) => ({ ...prev, status: 'Unsubscribed', done: true, error: '' }));
    } catch (err) {
      setState((prev) => ({ ...prev, error: err.message || 'Unable to unsubscribe.' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '620px' }}>
        <div className="panel-card" style={{ textAlign: 'center' }}>
          <span className="eyebrow">Newsletter Preferences</span>
          <h1 className="section-title">Unsubscribe from SÉVÉN</h1>

          {state.loading ? (
            <p className="lead-copy">Verifying your request...</p>
          ) : state.error ? (
            <>
              <p className="form-feedback form-feedback--err" style={{ margin: '1rem 0 1.5rem' }}>
                {state.error}
              </p>
              <Link to="/" className="btn btn--secondary">
                Return Home
              </Link>
            </>
          ) : state.done ? (
            <>
              <p className="lead-copy" style={{ margin: '1rem 0 1.5rem' }}>
                <strong>{state.maskedEmail}</strong> has been marked as{' '}
                <strong>Unsubscribed</strong>. You will not receive further newsletter emails, and
                you may subscribe again anytime from our homepage.
              </p>
              <Link to="/" className="btn btn--primary">
                Return to SÉVÉN
              </Link>
            </>
          ) : (
            <>
              <p className="lead-copy" style={{ margin: '1rem 0 1.5rem' }}>
                Please confirm that you would like to unsubscribe <strong>{state.maskedEmail}</strong>{' '}
                from SÉVÉN Skincare newsletter dispatches.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleConfirm}
                  disabled={submitting}
                >
                  {submitting ? 'Confirming...' : 'Confirm Unsubscribe'}
                </button>
                <Link to="/" className="btn btn--secondary">
                  Keep Subscription
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
