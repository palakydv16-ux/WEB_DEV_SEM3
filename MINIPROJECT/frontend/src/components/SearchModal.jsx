import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { fallbackProducts } from '../data/fallbackProducts.js';

export function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return fallbackProducts;
    return fallbackProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
    navigate(`/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search SÉVÉN Skincare"
      onClick={onClose}
    >
      <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span className="eyebrow">Search The Collection</span>
          <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}>
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.65rem', marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-taupe)',
              }}
            />
            <input
              type="search"
              autoFocus
              className="input-field"
              style={{ paddingLeft: '2.6rem' }}
              placeholder="Search serum, cleanser, moisturizer, sunscreen, night cream..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--primary btn--sm">
            View All
          </button>
        </form>

        {matches.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0, color: 'var(--color-ink-muted)' }}>
              No essentials matched “{query}”. Explore our five signature rituals instead.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {matches.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-taupe-soft)',
                  backgroundColor: 'var(--color-cream)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{ width: 52, height: 60, objectFit: 'cover', borderRadius: 4 }}
                  />
                  <div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}>
                      {product.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-taupe)' }}>
                      {product.category} · {product.volume}
                    </div>
                  </div>
                </div>
                <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-burgundy)', fontSize: '1.08rem' }}>
                  ${product.price}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
