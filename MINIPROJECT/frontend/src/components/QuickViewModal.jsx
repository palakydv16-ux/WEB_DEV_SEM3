import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export function QuickViewModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [slide, setSlide] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSlide(0);
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product || typeof document === 'undefined') return null;

  const images = [
    product.image ? { src: product.image, label: 'Product' } : null,
    product.modelImage ? { src: product.modelImage, label: 'On Model' } : null,
  ].filter(Boolean);

  const active = images[slide] || images[0];

  const handleAdd = async () => {
    const res = await addToCart(product.id, quantity);
    if (res) onClose();
  };

  return createPortal(
    <div
      className="modal-backdrop modal-backdrop--quick-view"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
      onClick={onClose}
    >
      <div className="modal-card modal-card--wide quick-view-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn quick-view-close"
          aria-label="Close quick view"
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div className="quick-view-grid">
          <div className="quick-view-media-col">
            <div className="quick-view-media">
              {active ? (
                <img src={active.src} alt={`${product.name} (${active.label})`} />
              ) : (
                <div className="product-card-missing">{product.name}</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="qv-media-tabs" role="tablist" aria-label="Product preview views">
                {images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    role="tab"
                    aria-selected={slide === idx}
                    className={`qv-media-tab ${slide === idx ? 'is-active' : ''}`}
                    onClick={() => setSlide(idx)}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="quick-view-info-col">
            <span className="eyebrow">
              {product.category}
              {product.volume ? ` · ${product.volume}` : ''}
            </span>
            <h2 className="section-title quick-view-title">{product.name}</h2>
            <div className="quick-view-price">${product.price}</div>
            <p className="quick-view-desc">
              {product.shortDescription || product.description}
            </p>
            {(product.skinType || product.skinConcern) && (
              <div className="quick-view-suitability">
                {product.skinType && (
                  <div>
                    <strong>Suitable for:</strong> {product.skinType}
                  </div>
                )}
                {product.skinConcern && (
                  <div>
                    <strong>Focus:</strong> {product.skinConcern}
                  </div>
                )}
              </div>
            )}

            <div className="quick-view-actions">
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
              <button type="button" className="btn btn--primary btn--sm" onClick={handleAdd}>
                Add to Bag · ${product.price * quantity}
              </button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              className="btn btn--ghost quick-view-full-link"
              onClick={onClose}
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
