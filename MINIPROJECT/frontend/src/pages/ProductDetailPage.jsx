import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { api } from '../services/api.js';
import { fallbackProducts } from '../data/fallbackProducts.js';
import { useCart } from '../context/CartContext.jsx';
import { ProductCard } from '../components/ProductCard.jsx';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(
    () => fallbackProducts.find((p) => p.slug === slug || p.id === slug) || null
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const touchStartX = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveIndex(0);
    setQuantity(1);

    api
      .getProduct(slug)
      .then((res) => {
        if (active && res.product) {
          setProduct(res.product);
        }
      })
      .catch(() => {
        if (active) {
          setProduct(fallbackProducts.find((p) => p.slug === slug || p.id === slug) || null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading && !product) {
    return (
      <main className="section section--cream">
        <div className="container">
          <div className="empty-state">Loading product details...</div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="section section--cream">
        <div className="container">
          <div className="empty-state">
            <h1 className="section-title">Essential Not Found</h1>
            <p style={{ color: 'var(--color-ink-muted)', marginBottom: '1.5rem' }}>
              This piece could not be located in the current collection.
            </p>
            <Link to="/shop" className="btn btn--primary">
              Return to Shop
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const galleryItems = [
    product.image ? { src: product.image, label: 'Product', alt: `${product.name} studio packshot` } : null,
    product.modelImage
      ? { src: product.modelImage, label: 'On Model', alt: `${product.name} model campaign view` }
      : null,
  ].filter(Boolean);

  const totalSlides = galleryItems.length;
  const safeIndex = Math.min(activeIndex, Math.max(totalSlides - 1, 0));
  const currentSlide = galleryItems[safeIndex];

  const handlePrev = () => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || totalSlides <= 1) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  const handleBuyNow = async () => {
    await addToCart(product.id, quantity, {
      openDrawer: false,
      onSuccess: () => navigate('/checkout'),
    });
  };

  const related = fallbackProducts.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <main>
      <section className="section section--cream" style={{ paddingTop: '2.25rem' }}>
        <div className="container">
          <Link
            to="/shop"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.76rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-muted)',
              marginBottom: '1.75rem',
            }}
          >
            <ArrowLeft size={15} /> Back to Shop
          </Link>

          <div className="pdp-grid">
            {/* LEFT: Myntra-style Thumbnails + Main Image Viewer */}
            <div className="pdp-gallery-layout">
              <div className="pdp-thumbs-rail" role="tablist" aria-label="Product image thumbnails">
                {galleryItems.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    role="tab"
                    aria-selected={safeIndex === idx}
                    className={`pdp-thumb ${safeIndex === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <img src={item.src} alt={`${product.name} thumbnail ${idx + 1}`} />
                    <span className="pdp-thumb-label">{item.label}</span>
                  </button>
                ))}
              </div>

              <div
                className="pdp-gallery-main"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {currentSlide ? (
                  <img src={currentSlide.src} alt={currentSlide.alt} />
                ) : (
                  <div className="product-card-missing">{product.name}</div>
                )}

                {totalSlides > 1 && (
                  <>
                    <button
                      type="button"
                      className="pdp-nav-btn pdp-nav-btn--prev"
                      aria-label="Previous image"
                      onClick={handlePrev}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="pdp-nav-btn pdp-nav-btn--next"
                      aria-label="Next image"
                      onClick={handleNext}
                    >
                      <ChevronRight size={18} />
                    </button>
                    <span className="pdp-counter" aria-live="polite">
                      {safeIndex + 1}/{totalSlides}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* RIGHT: Product Details & Purchase Actions */}
            <div>
              <span className="eyebrow">
                {product.category} · {product.volume}
              </span>
              <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}>
                {product.name}
              </h1>
              <p
                style={{
                  margin: '0.35rem 0 0.85rem',
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '1.2rem',
                  color: 'var(--color-maroon)',
                }}
              >
                {product.subtitle}
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '1rem',
                  marginBottom: '1.1rem',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.9rem',
                    color: 'var(--color-burgundy)',
                  }}
                >
                  ${product.price}
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-taupe)', letterSpacing: '0.1em' }}>
                  CONCEPT PRICING · {product.ritualTime.toUpperCase()}
                </span>
              </div>

              <p className="lead-copy" style={{ marginTop: 0 }}>
                {product.shortDescription}
              </p>

              <div className="pdp-meta-tags">
                {product.skinType && <span className="pdp-tag">Skin Type: {product.skinType}</span>}
                {product.skinConcern && (
                  <span className="pdp-tag">Focus: {product.skinConcern}</span>
                )}
                {product.ritualStep && <span className="pdp-tag">{product.ritualStep}</span>}
              </div>

              {product.benefits?.length > 0 && (
                <div className="pdp-benefits">
                  <span className="field-label">Key Highlights</span>
                  <ul>
                    {product.benefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '0.85rem',
                  marginTop: '1.5rem',
                }}
              >
                <div className="qty-control" aria-label="Quantity selector">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => addToCart(product.id, quantity)}
                >
                  Add to Cart · ${product.price * quantity}
                </button>

                <button type="button" className="btn btn--secondary" onClick={handleBuyNow}>
                  Buy Now
                </button>
              </div>

              <div className="pdp-accordion">
                <details open>
                  <summary>
                    <span>Description</span>
                    <span>+</span>
                  </summary>
                  <p>{product.description}</p>
                </details>

                <details>
                  <summary>
                    <span>Ingredients</span>
                    <span>+</span>
                  </summary>
                  <p>{product.ingredientsPlaceholder}</p>
                </details>

                <details>
                  <summary>
                    <span>How to Use</span>
                    <span>+</span>
                  </summary>
                  <p>{product.usagePlaceholder}</p>
                </details>

                <details>
                  <summary>
                    <span>Additional Product Information</span>
                    <span>+</span>
                  </summary>
                  <p>
                    <strong>Packaging:</strong> {product.packaging}
                    <br />
                    <strong>Texture:</strong> {product.texture}
                    <br />
                    {product.additionalInfo}
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow">Pair Your Ritual</span>
              <h2 className="section-title">Complementary Essentials</h2>
            </div>
            <Link to="/shop" className="btn btn--ghost">
              View All
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
