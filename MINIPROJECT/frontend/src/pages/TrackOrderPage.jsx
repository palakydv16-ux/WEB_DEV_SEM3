import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, XCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { CustomSelect } from '../components/CustomSelect.jsx';

const TIMELINE_STEPS = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export function TrackOrderPage() {
  const { orderId: paramOrderId } = useParams();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();

  const [orders, setOrders] = useState([]);
  const [lookupId, setLookupId] = useState(paramOrderId || '');
  const [activeOrder, setActiveOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api
      .getMyOrders()
      .then((res) => {
        const list = res.orders || [];
        setOrders(list);
        if (!paramOrderId && list.length > 0 && !activeOrder) {
          setLookupId(list[0].orderId);
          setActiveOrder(list[0]);
        }
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user || !paramOrderId) return;
    setLookupId(paramOrderId);
    loadOrder(paramOrderId);
  }, [user, paramOrderId]);

  const loadOrder = async (idToFetch) => {
    const trimmed = idToFetch.trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.getOrder(trimmed);
      setActiveOrder(res.order);
    } catch (err) {
      setActiveOrder(null);
      setError(err.message || 'Unable to find that order.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="section section--cream">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="panel-card" style={{ textAlign: 'center' }}>
            <span className="eyebrow">Order Tracking</span>
            <h1 className="section-title">Sign in to track your order</h1>
            <p className="lead-copy" style={{ margin: '0.75rem 0 1.5rem' }}>
              Order tracking is available exclusively to authenticated customers for privacy.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => openAuthModal('login', 'Sign in to view your order tracking timeline.')}
            >
              Sign In
            </button>
          </div>
        </div>
      </main>
    );
  }

  const orderSelectOptions = orders.map((o) => ({
    value: o.orderId,
    label: `${o.orderId} · ${o.orderStatus} ($${o.totalAmount})`,
  }));

  const currentStepIdx = activeOrder ? TIMELINE_STEPS.indexOf(activeOrder.orderStatus) : -1;
  const isCancelled = activeOrder?.orderStatus === 'Cancelled';

  return (
    <main className="section section--cream">
      <div className="container" style={{ maxWidth: '940px' }}>
        <span className="eyebrow">Order Status</span>
        <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.8vw, 3.1rem)' }}>
          Track My Order
        </h1>
        <p className="lead-copy" style={{ marginTop: '0.5rem', marginBottom: '1.75rem' }}>
          Select one of your orders or enter your Order ID to view real-time status updates recorded
          by Maison SÉVÉN.
        </p>

        <div className="panel-card" style={{ marginBottom: '2rem' }}>
          <div className="track-controls">
            {orderSelectOptions.length > 0 && (
              <CustomSelect
                id="track-select"
                label="Select From My Orders"
                value={activeOrder?.orderId || ''}
                options={orderSelectOptions}
                onChange={(val) => navigate(`/track/${val}`)}
              />
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = lookupId.trim();
                if (!target) return;
                if (target === paramOrderId) {
                  loadOrder(target);
                } else {
                  navigate(`/track/${target}`);
                }
              }}
              style={{ display: 'flex', gap: '0.65rem', alignItems: 'end', flexWrap: 'wrap' }}
            >
              <div style={{ flex: '1 1 220px' }}>
                <label htmlFor="track-id-input" className="custom-select-label">
                  Or Enter Order ID
                </label>
                <input
                  id="track-id-input"
                  type="text"
                  className="input-field input-field--rect"
                  style={{ padding: '0.62rem 0.9rem' }}
                  placeholder="SVN-20261208-..."
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn--primary btn--sm">
                Track
              </button>
            </form>
          </div>
          {error && <p className="form-feedback form-feedback--err">{error}</p>}
        </div>

        {loading && <div className="empty-state">Fetching order status...</div>}

        {!loading && !activeOrder && !error && (
          <div className="empty-state">
            <p style={{ margin: '0 0 1rem', color: 'var(--color-ink-muted)' }}>
              No orders found yet. Once you place an order, its status timeline will appear here.
            </p>
            <Link to="/shop" className="btn btn--primary btn--sm">
              Explore Collection
            </Link>
          </div>
        )}

        {!loading && activeOrder && (
          <div className="panel-card">
            <div className="order-card-header" style={{ marginBottom: '1.5rem' }}>
              <div>
                <span className="field-label">Order ID</span>
                <h2 style={{ margin: '0.2rem 0', fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>
                  {activeOrder.orderId}
                </h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-taupe)' }}>
                  Placed on {new Date(activeOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="status-pill status-pill--accent">{activeOrder.orderStatus}</span>
                <span className="status-pill">Payment: {activeOrder.paymentStatus}</span>
              </div>
            </div>

            {isCancelled ? (
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #9e2a2b',
                  backgroundColor: 'var(--color-cream)',
                  marginBottom: '1.75rem',
                  display: 'flex',
                  gap: '0.85rem',
                  alignItems: 'center',
                }}
              >
                <XCircle size={24} style={{ color: '#9e2a2b', flexShrink: 0 }} />
                <div>
                  <strong>Order Cancelled</strong>
                  {activeOrder.cancellationReason && (
                    <div style={{ fontSize: '0.88rem', color: 'var(--color-ink-muted)' }}>
                      Reason: {activeOrder.cancellationReason}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <ol className="tracking-timeline">
                {TIMELINE_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  const historyEntry = (activeOrder.statusHistory || []).find(
                    (h) => h.status === step
                  );
                  return (
                    <li
                      key={step}
                      className={`timeline-step ${completed ? 'is-complete' : ''}`}
                    >
                      <span className="timeline-dot">
                        {completed ? <Check size={13} /> : idx + 1}
                      </span>
                      <div>
                        <div className="timeline-title">{step}</div>
                        <div className="timeline-time">
                          {historyEntry
                            ? new Date(historyEntry.updatedAt).toLocaleString()
                            : 'Pending'}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="order-meta-grid" style={{ marginTop: '1.75rem' }}>
              <div>
                <span className="field-label">Delivery Address</span>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--color-ink-muted)' }}>
                  {activeOrder.deliveryAddress.fullName} · {activeOrder.deliveryAddress.phone}
                  <br />
                  {activeOrder.deliveryAddress.street}, {activeOrder.deliveryAddress.area},{' '}
                  {activeOrder.deliveryAddress.city}, {activeOrder.deliveryAddress.state} -{' '}
                  {activeOrder.deliveryAddress.pinCode}
                </p>
              </div>
              <div>
                <span className="field-label">Ordered Items</span>
                <div style={{ marginTop: '0.35rem', display: 'grid', gap: '0.45rem' }}>
                  {activeOrder.items.map((item) => (
                    <div key={item.productId} style={{ fontSize: '0.88rem' }}>
                      {item.name} × {item.quantity} — <strong>${item.lineTotal}</strong>
                    </div>
                  ))}
                  <div style={{ marginTop: '0.25rem', color: 'var(--color-burgundy)' }}>
                    <strong>Total: ${activeOrder.totalAmount}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
