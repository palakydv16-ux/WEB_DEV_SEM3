import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export function CartDrawer() {
  const { user, openAuthModal } = useAuth();
  const {
    items,
    subtotal,
    itemCount,
    drawerOpen,
    syncing,
    cartError,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => setDrawerOpen(false)}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Your Ritual Bag</span>
            <h2 style={{ margin: '0.2rem 0 0', fontFamily: 'var(--font-serif)', fontSize: '1.55rem' }}>
              Shopping Bag ({itemCount}){' '}
              {syncing && (
                <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-sans)', color: 'var(--color-taupe)' }}>
                  · Updating...
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close shopping bag"
            onClick={() => setDrawerOpen(false)}
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="drawer-body">
          {cartError && (
            <p className="form-feedback form-feedback--err" style={{ marginTop: 0, marginBottom: '1rem' }}>
              {cartError}
            </p>
          )}

          {!user ? (
            <div className="empty-state">
              <ShoppingBag
                size={28}
                strokeWidth={1.4}
                style={{ color: 'var(--color-taupe)', marginInline: 'auto', marginBottom: '0.75rem' }}
              />
              <p style={{ margin: '0 0 1.25rem', color: 'var(--color-ink-muted)' }}>
                Sign in to your SÉVÉN account to save items to your shopping bag.
              </p>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setDrawerOpen(false);
                  openAuthModal('login', 'Sign in to view and manage your shopping bag.');
                }}
              >
                Sign In
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag
                size={28}
                strokeWidth={1.4}
                style={{ color: 'var(--color-taupe)', marginInline: 'auto', marginBottom: '0.75rem' }}
              />
              <p style={{ margin: '0 0 1.25rem', color: 'var(--color-ink-muted)' }}>
                Your SÉVÉN bag is currently empty. Begin with a single unhurried essential.
              </p>
              <Link
                to="/shop"
                className="btn btn--primary btn--sm"
                onClick={() => setDrawerOpen(false)}
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <div key={item.productId} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 28, height: 28 }}
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.productId)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-taupe)' }}>
                      {item.volume} · ${item.price} each
                    </span>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '0.4rem',
                      }}
                    >
                      <div className="qty-control">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--color-burgundy)' }}>
                        ${item.lineTotal}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="drawer-footer">
          {user && items.length > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <span style={{ fontSize: '0.84rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  Total
                </span>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: 'var(--color-burgundy)' }}>
                  ${subtotal}
                </strong>
              </div>
              <p style={{ margin: '0 0 1rem', fontSize: '0.76rem', color: 'var(--color-ink-muted)' }}>
                Order confirmation &amp; delivery address collected at checkout. Payment status starts as Pending.
              </p>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setDrawerOpen(false);
                    navigate('/checkout');
                  }}
                >
                  Proceed to Checkout
                </button>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setDrawerOpen(false)}
                  >
                    Continue Shopping
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={clearCart}>
                    Empty Bag
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
