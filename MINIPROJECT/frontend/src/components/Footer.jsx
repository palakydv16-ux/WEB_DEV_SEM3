import { Link } from 'react-router-dom';

export function Footer({ onReplayIntro }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="nav-brand" style={{ marginBottom: '1rem' }}>
              <span className="nav-logo-pill">
                <img src="/assets/logo.png" alt="SÉVÉN Logo" />
              </span>
              <span className="nav-brand-text">
                <span className="nav-brand-name">SÉVÉN</span>
                <span className="nav-brand-sub">SKINCARE</span>
              </span>
            </Link>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.22rem',
                color: 'var(--color-burgundy)',
                margin: '0.75rem 0 0.5rem',
              }}
            >
              “Not to change you, but to cherish you.”
            </p>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-ink-muted)', maxWidth: '34ch' }}>
              Thoughtfully curated luxury skincare essentials crafted around calm rituals, warm
              textures, and unhurried daily care.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">New Collection</h3>
            <ul className="footer-links">
              <li><Link to="/shop">Shop All Twelve</Link></li>
              <li><Link to="/product/hydra-boost-serum">Hydra Boost Serum</Link></li>
              <li><Link to="/product/vitamin-c-serum">Vitamin C Serum</Link></li>
              <li><Link to="/product/niacinamide-serum">Niacinamide Serum</Link></li>
              <li><Link to="/product/daily-comfort-moisturizer">Daily Comfort Moisturizer</Link></li>
              <li><Link to="/product/nourishing-night-cream">Nourishing Night Cream</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Maison SÉVÉN</h3>
            <ul className="footer-links">
              <li><Link to="/collections">The New Collection</Link></li>
              <li><Link to="/story">Our Philosophy &amp; Story</Link></li>
              <li><Link to="/contact">Client Care &amp; Contact</Link></li>
              <li><Link to="/account">My Account &amp; Orders</Link></li>
              <li><Link to="/track">Track My Order</Link></li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onReplayIntro}>
                  Replay Brand Intro
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Order &amp; Care Policy</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
              Orders are confirmed directly through your SÉVÉN account with delivery address
              capture and transparent order tracking. No online payment gateway or card details are
              collected at checkout.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SÉVÉN Skincare. All rights reserved.</span>
          <span>Not to change you, but to cherish you.</span>
        </div>
      </div>
    </footer>
  );
}
