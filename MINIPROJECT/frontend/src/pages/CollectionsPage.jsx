import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { fallbackProducts } from '../data/fallbackProducts.js';
import { useCart } from '../context/CartContext.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { Reveal } from '../components/Reveal.jsx';

export function CollectionsPage() {
  const [products, setProducts] = useState(fallbackProducts);
  const { addManyToCart } = useCart();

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

  const totalCollectionPrice = products.reduce((sum, p) => sum + p.price, 0);

  const addFullCollection = async () => {
    await addManyToCart(products.map((p) => p.id));
  };

  return (
    <main>
      <section className="section section--cream">
        <div className="container split-showcase">
          <div>
            <span className="eyebrow">Inaugural Release</span>
            <h1 className="display-title" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)' }}>
              New Collection
            </h1>
            <p className="lead-copy" style={{ marginTop: '1rem' }}>
              Twelve thoughtfully articulated skincare essentials—spanning gentle cleansers, hydrating
              toner, targeted serums, moisturizers, daily sun care, eye and lip treatments, and
              overnight restoration.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.75rem' }}>
              <button type="button" className="btn btn--primary" onClick={addFullCollection}>
                Add Complete 12-Piece Collection · ${totalCollectionPrice}
              </button>
              <Link to="/shop" className="btn btn--secondary">
                Filter &amp; Sort in Shop
              </Link>
            </div>
          </div>

          <Reveal delay={90}>
            <div className="editorial-frame luxury-collection-frame" style={{ aspectRatio: '3 / 2', width: '100%' }}>
              <img
                src="/assets/editorial/luxury-collection.jpeg"
                alt="SÉVÉN Skincare Luxury Collection featuring the complete vessel lineup"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow">Standalone Packshots</span>
              <h2 className="section-title">All Twelve Essentials</h2>
            </div>
          </div>
          <div className="collection-grid-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
