import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { api } from '../services/api.js';
import {
  CATEGORIES,
  PRICE_RANGES,
  SKIN_CONCERNS,
  SORT_OPTIONS,
  fallbackProducts,
} from '../data/fallbackProducts.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { CustomSelect } from '../components/CustomSelect.jsx';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [concern, setConcern] = useState(searchParams.get('concern') || 'All');
  const [priceRange, setPriceRange] = useState(searchParams.get('price') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [products, setProducts] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [apiNotice, setApiNotice] = useState('');
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) setSearch(qParam);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    if (!hasLoadedOnceRef.current) {
      setInitialLoading(true);
    } else {
      setIsFiltering(true);
    }
    setApiNotice('');

    api
      .getProducts({ category, concern, priceRange, search, sort })
      .then((res) => {
        if (active && Array.isArray(res.products)) {
          setProducts(res.products);
          hasLoadedOnceRef.current = true;
        }
      })
      .catch(() => {
        if (!active) return;
        let filtered = [...fallbackProducts];
        if (category !== 'All') {
          filtered = filtered.filter((p) => p.category === category);
        }
        if (concern !== 'All') {
          filtered = filtered.filter((p) => p.skinConcern === concern);
        }
        if (priceRange === 'under-50') filtered = filtered.filter((p) => p.price < 50);
        if (priceRange === '50-65') filtered = filtered.filter((p) => p.price >= 50 && p.price <= 65);
        if (priceRange === 'over-65') filtered = filtered.filter((p) => p.price > 65);

        if (search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              (p.skinConcern || '').toLowerCase().includes(q) ||
              p.shortDescription.toLowerCase().includes(q)
          );
        }

        if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
        if (sort === 'newest') filtered.sort((a, b) => (b.sortOrder || 0) - (a.sortOrder || 0));
        setProducts(filtered);
        setApiNotice('Live catalog API unreachable — showing offline collection.');
        hasLoadedOnceRef.current = true;
      })
      .finally(() => {
        if (active) {
          setInitialLoading(false);
          setIsFiltering(false);
        }
      });

    return () => {
      active = false;
    };
  }, [category, concern, priceRange, search, sort]);

  const activeFilterCount = useMemo(
    () =>
      (category !== 'All' ? 1 : 0) +
      (concern !== 'All' ? 1 : 0) +
      (priceRange !== 'All' ? 1 : 0) +
      (search.trim() ? 1 : 0) +
      (sort !== 'featured' ? 1 : 0),
    [category, concern, priceRange, search, sort]
  );

  const resetFilters = () => {
    setCategory('All');
    setConcern('All');
    setPriceRange('All');
    setSort('featured');
    setSearch('');
    setSearchParams({});
  };

  return (
    <main className="section section--cream">
      <div className="container">
        <div className="shop-page-intro">
          <span className="eyebrow">The SÉVÉN Shop</span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)' }}>
            All Skincare Essentials
          </h1>
          <p className="lead-copy" style={{ marginTop: '0.7rem' }}>
            Browse all twelve SÉVÉN formulations with standalone studio photography. Hover any
            product card on desktop to preview on model.
          </p>
        </div>

        <section className="shop-filter-panel" aria-label="Product filters and sorting">
          <div className="shop-filter-top">
            <div className="shop-filter-summary">
              <span className="shop-count-text">
                {initialLoading
                  ? 'Loading collection…'
                  : `Showing ${products.length} ${products.length === 1 ? 'Essential' : 'Essentials'}`}
              </span>
              {isFiltering && <span className="shop-updating-label">Updating selection…</span>}
              {!isFiltering && activeFilterCount > 0 && (
                <span className="shop-active-pill">
                  {activeFilterCount} {activeFilterCount === 1 ? 'filter' : 'filters'} active
                </span>
              )}
            </div>

            <div className="shop-search-actions">
              <div className="shop-search-wrap">
                <Search size={15} className="shop-search-icon" aria-hidden="true" />
                <label htmlFor="shop-keyword" className="sr-only">
                  Search essentials
                </label>
                <input
                  id="shop-keyword"
                  type="search"
                  className="input-field input-field--rect shop-search-input"
                  placeholder="Search essentials, concern, or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="btn btn--secondary btn--sm shop-reset-btn"
                onClick={resetFilters}
                disabled={activeFilterCount === 0}
              >
                <RotateCcw size={13} />
                Reset{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </button>
            </div>
          </div>

          <div className="shop-filter-controls">
            <CustomSelect
              id="filter-category"
              label="Category"
              value={category}
              options={CATEGORIES}
              onChange={setCategory}
            />
            <CustomSelect
              id="filter-concern"
              label="Skin Concern"
              value={concern}
              options={SKIN_CONCERNS}
              onChange={setConcern}
            />
            <CustomSelect
              id="filter-price"
              label="Price Range"
              value={priceRange}
              options={PRICE_RANGES}
              onChange={setPriceRange}
            />
            <CustomSelect
              id="filter-sort"
              label="Sort By"
              value={sort}
              options={SORT_OPTIONS}
              onChange={setSort}
            />
          </div>
        </section>

        {apiNotice && (
          <p className="form-feedback form-feedback--err" style={{ marginBottom: '1rem' }}>
            {apiNotice}
          </p>
        )}

        {initialLoading ? (
          <div className="empty-state shop-loading-state">
            <p style={{ margin: 0, color: 'var(--color-ink-muted)' }}>
              Preparing the SÉVÉN collection...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: '0 0 1.25rem', color: 'var(--color-ink-muted)' }}>
              No essentials match your active filters.
            </p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={resetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className={`product-grid shop-product-grid ${isFiltering ? 'is-updating' : ''}`}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
