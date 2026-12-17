import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '../services/api.js';
import { fallbackProducts } from '../data/fallbackProducts.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { HeroHeadline } from '../components/HeroHeadline.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export function HomePage({ introComplete = true }) {
  const { user, openAuthModal } = useAuth();
  const { addToCart } = useCart();

  const videoRef = useRef(null);
  const [products, setProducts] = useState(fallbackProducts);
  const [ritualMode, setRitualMode] = useState('morning');
  const [videoReady, setVideoReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [newsletterState, setNewsletterState] = useState({
    status: 'Not Subscribed',
    loading: false,
    feedback: '',
    feedbackType: '',
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getProducts()
      .then((res) => {
        if (active && Array.isArray(res.products) && res.products.length > 0) {
          setProducts(res.products);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setNewsletterState({
        status: 'Not Subscribed',
        loading: false,
        feedback: '',
        feedbackType: '',
      });
      return;
    }
    let active = true;
    api
      .getNewsletterStatus()
      .then((res) => {
        if (active) {
          setNewsletterState((prev) => ({
            ...prev,
            status: res.status || 'Not Subscribed',
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (reducedMotion || !videoRef.current) return;
    const vid = videoRef.current;
    if (vid.readyState >= 2) {
      setVideoReady(true);
    }
    vid.play().catch(() => {});
  }, [reducedMotion]);

  const bestsellers = products.filter((p) => p.bestseller).slice(0, 3);
  const ritualProducts = products
    .filter((p) =>
      ritualMode === 'morning'
        ? p.ritualTime.includes('Morning')
        : p.ritualTime.includes('Evening')
    )
    .slice(0, 4);

  const handleAuthenticatedSubscribe = async () => {
    setNewsletterState((prev) => ({ ...prev, loading: true, feedback: '', feedbackType: '' }));
    try {
      const res = await api.subscribeNewsletter();
      setNewsletterState({
        status: res.status || (res.alreadySubscribed ? 'Subscribed' : 'Pending'),
        loading: false,
        feedback: res.message,
        feedbackType: 'ok',
      });
    } catch (err) {
      setNewsletterState((prev) => ({
        ...prev,
        loading: false,
        feedback: err.message || 'Unable to subscribe right now.',
        feedbackType: 'err',
      }));
    }
  };

  const handleAuthenticatedUnsubscribe = async () => {
    setNewsletterState((prev) => ({ ...prev, loading: true, feedback: '', feedbackType: '' }));
    try {
      const res = await api.accountUnsubscribeNewsletter();
      setNewsletterState({
        status: res.status || 'Unsubscribed',
        loading: false,
        feedback: res.message,
        feedbackType: 'ok',
      });
    } catch (err) {
      setNewsletterState((prev) => ({
        ...prev,
        loading: false,
        feedback: err.message || 'Unable to update newsletter preference.',
        feedbackType: 'err',
      }));
    }
  };

  return (
    <main>
      {/* 1. Full-Width Cinematic Video Hero Banner */}
      <section className="hero-campaign" aria-label="SÉVÉN Hero Campaign">
        <div className="hero-media" aria-hidden="true">
          <img
            src="/assets/editorial/campaign-portrait.webp"
            alt=""
            className="hero-video-poster"
          />
          {!reducedMotion && (
            <video
              ref={videoRef}
              className={`hero-video-el ${videoReady ? 'is-ready' : ''}`}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/assets/editorial/campaign-portrait.webp"
              onCanPlay={() => setVideoReady(true)}
              onLoadedData={() => setVideoReady(true)}
            >
              <source src="/videos/seven%20video.mp4" type="video/mp4" />
            </video>
          )}
          <div className="hero-scrim" />
        </div>

        <div className="container hero-overlay-container">
          <div className="hero-overlay-content">
            <span className="hero-eyebrow">Maison SÉVÉN · Campaign Film</span>
            <HeroHeadline startTyping={introComplete} />
            <p className="hero-subtitle">
              Discover thoughtfully crafted skincare rituals that celebrate your skin with every
              touch.
            </p>
            <div className="hero-cta-row">
              <Link to="/shop" className="btn hero-btn-primary">
                SHOP THE COLLECTION <ArrowRight size={15} />
              </Link>
              <Link to="/story" className="btn hero-btn-secondary">
                DISCOVER SÉVÉN
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. New Collection (12 Standalone Products) */}
      <section id="new-collection" className="section section--ivory">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow">Inaugural Lineup</span>
              <h2 className="section-title">New Collection</h2>
              <p className="lead-copy" style={{ margin: '0.5rem 0 0', maxWidth: '58ch' }}>
                Twelve cohesive daily skincare essentials in frosted ivory glass, matte tubes, and
                champagne gold. Hover any card to preview on model.
              </p>
            </div>
            <Link to="/collections" className="btn btn--secondary btn--sm">
              View All Twelve
            </Link>
          </div>

          <div className="collection-grid-4">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 60}>
                <ProductCard product={product} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best Sellers */}
      <section className="section section--cream">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow">Curated Favorites</span>
              <h2 className="section-title">Best Sellers</h2>
            </div>
            <Link to="/shop" className="btn btn--secondary btn--sm">
              Explore Shop
            </Link>
          </div>

          <div className="product-grid">
            {bestsellers.map((product, index) => (
              <Reveal key={product.id} delay={index * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Brand and Ingredient Story */}
      <section id="philosophy" className="section section--ivory">
        <div className="container">
          <Reveal>
            <div className="philosophy-wrap">
              <span className="eyebrow">Brand &amp; Texture Story</span>
              <blockquote className="philosophy-quote">
                “Not to change you, but to cherish you.”
              </blockquote>
              <div className="philosophy-divider" />
              <p className="lead-copy">
                SÉVÉN approaches skincare as a quiet daily pause rather than a rushed fix. Every
                emulsion, serum, and balm is shaped around comforting textures, balanced vessels, and
                honest formulation transparency.
              </p>
            </div>
          </Reveal>

          <div className="texture-trio">
            <Reveal>
              <div className="editorial-frame">
                <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                  <img
                    src="/assets/editorial/cream-swatch.webp"
                    alt="Silky cream swatch on travertine stone framed with burgundy blooms"
                    loading="lazy"
                  />
                </div>
                <div className="texture-caption">
                  <h3>Velvet Emulsions</h3>
                  <p>Whipped cream and balm textures designed to melt softly without heaviness.</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="editorial-frame">
                <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                  <img
                    src="/assets/editorial/ivory-satin.webp"
                    alt="Warm ivory soft satin fabric folds"
                    loading="lazy"
                  />
                </div>
                <div className="texture-caption">
                  <h3>Warm Ivory Poise</h3>
                  <p>Frosted glass and satin finishes crafted to feel calm in your daily space.</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="editorial-frame">
                <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                  <img
                    src="/assets/editorial/burgundy-silk.webp"
                    alt="Deep burgundy silk accent fabric"
                    loading="lazy"
                  />
                </div>
                <div className="texture-caption">
                  <h3>Quiet Burgundy Accent</h3>
                  <p>Heritage accents honoring confidence, warmth, and unretouched natural beauty.</p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="trust-strip">
            <div className="trust-item">
              <h3>Cohesive Vessels</h3>
              <p>Frosted ivory glass &amp; matte tubes finished in brushed champagne gold.</p>
            </div>
            <div className="trust-item">
              <h3>Honest Formulation Notes</h3>
              <p>Clear packaging specs and no invented clinical claims or hidden additives.</p>
            </div>
            <div className="trust-item">
              <h3>Direct Order Placement</h3>
              <p>Place orders directly with delivery address capture and real status tracking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Skincare Ritual Section */}
      <section className="section section--deep-cream">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow">Daily Cadence</span>
              <h2 className="section-title">Your Skincare Ritual</h2>
            </div>

            <div className="ritual-tabs" role="tablist" aria-label="Ritual time of day">
              <button
                type="button"
                role="tab"
                aria-selected={ritualMode === 'morning'}
                className={`ritual-tab ${ritualMode === 'morning' ? 'is-active' : ''}`}
                onClick={() => setRitualMode('morning')}
              >
                Morning Light
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={ritualMode === 'evening'}
                className={`ritual-tab ${ritualMode === 'evening' ? 'is-active' : ''}`}
                onClick={() => setRitualMode('evening')}
              >
                Evening Rest
              </button>
            </div>
          </div>

          <div className="ritual-steps">
            {ritualProducts.map((product) => (
              <div key={product.id} className="ritual-card">
                <div>
                  <span className="ritual-step-label">{product.ritualStep}</span>
                  <h3>{product.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-ink-muted)' }}>
                    {product.texture}. {product.shortDescription}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Link to={`/product/${product.slug}`} className="btn btn--ghost">
                    View Ritual Step
                  </Link>
                  <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-burgundy)' }}>
                    ${product.price}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Account-Integrated Newsletter */}
      <section className="section section--ivory" aria-label="Newsletter Subscription">
        <div className="container">
          <Reveal>
            <div className="newsletter-box">
              <div>
                <span className="eyebrow">Editorial Dispatches</span>
                <h2 className="section-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)' }}>
                  Receive quiet notes from SÉVÉN.
                </h2>
                <p style={{ margin: '0.6rem 0 0', color: 'var(--color-ink-muted)' }}>
                  Seasonal ritual reflections and new collection dispatches—verified directly
                  through your SÉVÉN account.
                </p>
              </div>

              <div className="newsletter-auth-card">
                {!user ? (
                  <div style={{ display: 'grid', gap: '0.85rem' }}>
                    <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--color-ink-muted)' }}>
                      Sign in with your SÉVÉN account to subscribe or manage your newsletter
                      preferences.
                    </p>
                    <div>
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() =>
                          openAuthModal(
                            'login',
                            'Sign in to subscribe to SÉVÉN editorial dispatches with your account email.'
                          )
                        }
                      >
                        Sign In to Subscribe
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '0.85rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <span className="field-label">Account Email</span>
                        <div style={{ fontSize: '0.96rem', fontWeight: 500 }}>{user.email}</div>
                      </div>
                      <span
                        className={`status-pill ${
                          newsletterState.status === 'Subscribed' ? 'status-pill--accent' : ''
                        }`}
                      >
                        {newsletterState.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      {newsletterState.status === 'Subscribed' ? (
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          disabled={newsletterState.loading}
                          onClick={handleAuthenticatedUnsubscribe}
                        >
                          {newsletterState.loading ? 'Updating...' : 'Unsubscribe'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          disabled={newsletterState.loading}
                          onClick={handleAuthenticatedSubscribe}
                        >
                          {newsletterState.loading
                            ? 'Sending Confirmation...'
                            : newsletterState.status === 'Pending'
                            ? 'Resend Confirmation Email'
                            : 'Subscribe with Account Email'}
                        </button>
                      )}
                      <Link to="/account" className="btn btn--ghost">
                        Manage in Dashboard
                      </Link>
                    </div>

                    {newsletterState.feedback && (
                      <p
                        className={`form-feedback ${
                          newsletterState.feedbackType === 'ok'
                            ? 'form-feedback--ok'
                            : 'form-feedback--err'
                        }`}
                        style={{ margin: 0 }}
                      >
                        {newsletterState.feedback}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
