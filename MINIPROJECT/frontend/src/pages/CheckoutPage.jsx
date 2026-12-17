import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export function CheckoutPage() {
  const { user, openAuthModal } = useAuth();
  const { items, subtotal, placeOrder } = useCart();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    street: '',
    area: '',
    city: '',
    state: '',
    pinCode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      const saved = user.defaultAddress || {};
      setForm((prev) => ({
        fullName: prev.fullName || saved.fullName || user.name || '',
        phone: prev.phone || saved.phone || user.phone || '',
        email: prev.email || saved.email || user.email || '',
        street: prev.street || saved.street || '',
        area: prev.area || saved.area || '',
        city: prev.city || saved.city || '',
        state: prev.state || saved.state || '',
        pinCode: prev.pinCode || saved.pinCode || '',
      }));
    }
  }, [user]);

  const validate = () => {
    if (form.fullName.trim().length < 2) return 'Please enter the recipient full name.';
    if (!PHONE_REGEX.test(form.phone.trim())) return 'Please enter a valid phone number.';
    if (!EMAIL_REGEX.test(form.email.trim())) return 'Please enter a valid email address.';
    if (form.street.trim().length < 3) return 'Please enter house/building and street.';
    if (form.area.trim().length < 2) return 'Please enter area or locality.';
    if (form.city.trim().length < 2) return 'Please enter city.';
    if (form.state.trim().length < 2) return 'Please enter state.';
    if (form.pinCode.trim().length < 4 || form.pinCode.trim().length > 12)
      return 'Please enter a valid PIN / postal code.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await placeOrder(form);
      setPlacedOrder(res.order);
    } catch (err) {
      setError(err.message || 'Unable to place order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const addr = placedOrder.deliveryAddress;
    return (
      <main className="section section--cream">
        <div className="container" style={{ maxWidth: '760px' }}>
          <div className="panel-card" style={{ textAlign: 'center' }}>
            <CheckCircle2
              size={44}
              strokeWidth={1.5}
              style={{ color: 'var(--color-burgundy)', marginInline: 'auto', marginBottom: '1rem' }}
            />
            <span className="eyebrow">Order Confirmed</span>
            <h1 className="section-title" style={{ marginTop: '0.5rem' }}>
              Thank you, {addr.fullName}
            </h1>
            <p className="lead-copy" style={{ marginTop: '0.65rem' }}>
              Order ID: <strong>{placedOrder.orderId}</strong> · Total:{' '}
              <strong>${placedOrder.totalAmount}</strong>
            </p>

            <div className="order-meta-grid" style={{ textAlign: 'left', margin: '1.5rem 0' }}>
              <div>
                <span className="field-label">Order Status</span>
                <div>
                  <span className="status-pill status-pill--accent">{placedOrder.orderStatus}</span>
                </div>
              </div>
              <div>
                <span className="field-label">Payment Status</span>
                <div>
                  <span className="status-pill">{placedOrder.paymentStatus}</span>
                </div>
              </div>
              <div>
                <span className="field-label">Delivery Address</span>
                <div style={{ fontSize: '0.88rem', color: 'var(--color-ink-muted)' }}>
                  {addr.street}, {addr.area}, {addr.city}, {addr.state} - {addr.pinCode} ·{' '}
                  {addr.phone}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.85rem' }}>
              <Link to={`/track/${placedOrder.orderId}`} className="btn btn--primary">
                Track Order
              </Link>
              <Link to="/account" className="btn btn--secondary">
                View My Orders
              </Link>
              <Link to="/shop" className="btn btn--ghost">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="section section--cream">
        <div className="container" style={{ maxWidth: '640px' }}>
          <div className="panel-card" style={{ textAlign: 'center' }}>
            <Lock
              size={34}
              strokeWidth={1.5}
              style={{ color: 'var(--color-burgundy)', marginInline: 'auto', marginBottom: '0.85rem' }}
            />
            <span className="eyebrow">Account Required</span>
            <h1 className="section-title" style={{ marginTop: '0.4rem' }}>
              Sign in to complete checkout
            </h1>
            <p className="lead-copy" style={{ margin: '0.75rem 0 1.5rem' }}>
              Please sign in to your SÉVÉN account to place an order and track its status.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => openAuthModal('login', 'Sign in to proceed to checkout.')}
              >
                Sign In
              </button>
              <Link to="/shop" className="btn btn--secondary">
                Return to Shop
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section section--cream">
      <div className="container">
        <div style={{ maxWidth: '680px', marginBottom: '2rem' }}>
          <span className="eyebrow">Delivery &amp; Order Placement</span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}>
            Checkout
          </h1>
          <p className="lead-copy" style={{ marginTop: '0.5rem' }}>
            Confirm your delivery address below. No online card payment is collected at checkout;
            your order is recorded with payment status <strong>Pending</strong>.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: '0 0 1.25rem', color: 'var(--color-ink-muted)' }}>
              Your shopping bag is currently empty. Add an essential before proceeding to checkout.
            </p>
            <Link to="/shop" className="btn btn--primary">
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="split-showcase" style={{ alignItems: 'start' }}>
            <form onSubmit={handleSubmit} noValidate className="panel-card">
              <h2 style={{ margin: '0 0 1.25rem', fontFamily: 'var(--font-serif)', fontSize: '1.55rem' }}>
                Delivery Information
              </h2>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="co-name">
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    className="input-field input-field--rect"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="co-phone">
                    Phone Number *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    className="input-field input-field--rect"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="co-email">
                  Email Address *
                </label>
                <input
                  id="co-email"
                  type="email"
                  className="input-field input-field--rect"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="co-street">
                  House / Building &amp; Street *
                </label>
                <input
                  id="co-street"
                  type="text"
                  className="input-field input-field--rect"
                  placeholder="Apartment, House No., Street"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="co-area">
                    Area / Locality *
                  </label>
                  <input
                    id="co-area"
                    type="text"
                    className="input-field input-field--rect"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="co-city">
                    City *
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    className="input-field input-field--rect"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label" htmlFor="co-state">
                    State *
                  </label>
                  <input
                    id="co-state"
                    type="text"
                    className="input-field input-field--rect"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    required
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="co-pin">
                    PIN Code *
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    className="input-field input-field--rect"
                    value={form.pinCode}
                    onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                    required
                  />
                </div>
              </div>

              {error && <p className="form-feedback form-feedback--err">{error}</p>}

              <button
                type="submit"
                className="btn btn--primary"
                style={{ width: '100%', marginTop: '0.85rem' }}
                disabled={submitting}
              >
                {submitting ? 'Placing Order...' : `Place Order · $${subtotal}`}
              </button>
            </form>

            <aside className="panel-card">
              <span className="eyebrow">Order Summary</span>
              <div style={{ marginTop: '1rem', display: 'grid', gap: '0.85rem' }}>
                {items.map((item) => (
                  <div
                    key={item.productId}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '54px 1fr auto',
                      gap: '0.85rem',
                      alignItems: 'center',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--color-taupe-soft)',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 54, height: 66, objectFit: 'cover', borderRadius: 4 }}
                    />
                    <div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-taupe)' }}>
                        Qty {item.quantity} × ${item.price}
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-burgundy)' }}>
                      ${item.lineTotal}
                    </span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '1.25rem',
                  fontSize: '1.05rem',
                }}
              >
                <span>Order Total</span>
                <strong
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.45rem',
                    color: 'var(--color-burgundy)',
                  }}
                >
                  ${subtotal}
                </strong>
              </div>
              <p style={{ margin: '0.65rem 0 0', fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                Order Status on placement: <strong>Order Placed</strong> · Payment Status:{' '}
                <strong>Pending</strong>
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
