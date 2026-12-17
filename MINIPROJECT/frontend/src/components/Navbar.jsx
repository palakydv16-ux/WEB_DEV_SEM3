import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'New Collection' },
  { to: '/story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar({ onOpenSearch }) {
  const { user, openAuthModal } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <button
            type="button"
            className="icon-btn nav-mobile-toggle"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} strokeWidth={1.6} />
          </button>

          <Link to="/" className="nav-brand" aria-label="SÉVÉN Skincare Home">
            <span className="nav-logo-pill">
              <img src="/assets/logo.png" alt="SÉVÉN Logo" />
            </span>
            <span className="nav-brand-text">
              <span className="nav-brand-name">SÉVÉN</span>
              <span className="nav-brand-sub">SKINCARE</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                Admin
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search products"
              onClick={onOpenSearch}
            >
              <Search size={19} strokeWidth={1.6} />
            </button>

            {user ? (
              <Link
                to="/account"
                className="icon-btn"
                aria-label={`Account profile for ${user.name}`}
                title={user.name}
              >
                <User size={19} strokeWidth={1.6} />
                <span className="user-dot" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                className="icon-btn"
                aria-label="Sign in to your account"
                onClick={() => openAuthModal('login')}
              >
                <User size={19} strokeWidth={1.6} />
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              aria-label={`Open shopping bag (${itemCount} items)`}
              onClick={() => setDrawerOpen(true)}
            >
              <ShoppingBag size={19} strokeWidth={1.6} />
              {itemCount > 0 && <span className="bag-badge">{itemCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="mobile-nav-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setMobileOpen(false)}
        >
          <div className="mobile-nav-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="nav-brand-name">SÉVÉN</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} strokeWidth={1.6} />
              </button>
            </div>

            <nav className="mobile-nav-links">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link to="/track" className="nav-link" onClick={() => setMobileOpen(false)}>
                Track My Order
              </Link>
              <Link to="/account" className="nav-link" onClick={() => setMobileOpen(false)}>
                {user ? `Account (${user.name})` : 'Account / Sign In'}
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>
                  Admin Dashboard
                </Link>
              )}
            </nav>

            <p style={{ marginTop: 'auto', fontSize: '0.85rem', color: 'var(--color-ink-muted)', fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>
              “Not to change you, but to cherish you.”
            </p>
          </div>
        </div>
      )}
    </>
  );
}
