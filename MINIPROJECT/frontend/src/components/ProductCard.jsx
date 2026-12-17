import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { QuickViewModal } from './QuickViewModal.jsx';

export function ProductCard({ product, compact = false }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [frontFailed, setFrontFailed] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);

  const handleAdd = async () => {
    const result = await addToCart(product.id, 1);
    if (result) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  const hasFront = Boolean(product.image) && !frontFailed;
  const hasModel = Boolean(product.modelImage) && !modelFailed;

  return (
    <>
      <article className="product-card">
        <div className="product-card-media">
          <Link to={`/product/${product.slug}`} style={{ position: 'absolute', inset: 0 }}>
            {hasFront ? (
              <>
                <img
                  src={product.image}
                  alt={`${product.name} (${product.volume})`}
                  className="product-card-img-front"
                  loading="lazy"
                  onError={() => setFrontFailed(true)}
                />
                {hasModel && (
                  <img
                    src={product.modelImage}
                    alt={`${product.name} campaign view`}
                    className="product-card-img-model"
                    loading="lazy"
                    aria-hidden="true"
                    onError={() => setModelFailed(true)}
                  />
                )}
              </>
            ) : (
              <div className="product-card-missing">{product.name}</div>
            )}
          </Link>

          <button
            type="button"
            className="quick-view-btn"
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewOpen(true);
            }}
          >
            <Eye size={15} strokeWidth={1.6} />
          </button>
        </div>

        <div className="product-card-body">
          <div className="product-card-top">
            <span>{product.category}</span>
            <span>{product.volume}</span>
          </div>

          <div className="product-card-title-row">
            <h3 className="product-card-title">
              <Link to={`/product/${product.slug}`}>{product.name}</Link>
            </h3>
            <span className="product-card-price">${product.price}</span>
          </div>

          {!compact && <p className="product-card-desc">{product.shortDescription}</p>}

          <div className="product-card-actions" style={compact ? { marginTop: '0.75rem' } : undefined}>
            <Link to={`/product/${product.slug}`} className="btn btn--secondary btn--sm">
              View Details
            </Link>
            <button type="button" className="btn btn--primary btn--sm" onClick={handleAdd}>
              {added ? (
                <>
                  <Check size={14} /> Added
                </>
              ) : (
                'Add to Bag'
              )}
            </button>
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
