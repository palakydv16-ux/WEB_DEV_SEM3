import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal.jsx';

export function StoryPage() {
  return (
    <main>
      <section className="section section--cream">
        <div className="container split-showcase">
          <Reveal>
            <div>
              <span className="eyebrow">Our Story</span>
              <h1 className="display-title" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)' }}>
                Not to change you, but to cherish you.
              </h1>
              <p className="lead-copy" style={{ marginTop: '1.1rem' }}>
                SÉVÉN began with a desire to replace hurried routines with calm, tactile care. Every
                bottle, tube, and jar is shaped to feel reassuring in your hand and serene in your
                daily space.
              </p>
              <p className="lead-copy">
                Rather than promising reinvention, SÉVÉN honors presence—warm cream light, natural
                skin texture, and twelve thoughtful essentials designed to work in quiet harmony.
              </p>
              <div style={{ marginTop: '1.75rem' }}>
                <Link to="/shop" className="btn btn--primary">
                  Explore The Collection
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="editorial-frame editorial-frame--arch" style={{ aspectRatio: '4 / 4.6' }}>
              <img
                src="/assets/editorial/campaign-portrait.webp"
                alt="SÉVÉN Soft Feminine Campaign portrait"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div style={{ maxWidth: '680px', marginBottom: '2.25rem' }}>
            <span className="eyebrow">Visual &amp; Material Language</span>
            <h2 className="section-title">Cream, Ivory, Taupe &amp; Quiet Burgundy</h2>
            <p className="lead-copy" style={{ marginTop: '0.75rem' }}>
              Our palette reflects natural stillness: warm cream and luminous ivory create open
              breathing room, while muted taupe and deep burgundy anchor every vessel with quiet poise.
            </p>
          </div>

          <div className="texture-trio">
            <div className="editorial-frame">
              <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                <img src="/assets/editorial/ivory-satin.webp" alt="Warm ivory satin folds" loading="lazy" />
              </div>
              <div className="texture-caption">
                <h3>Warm Ivory Satin</h3>
                <p>Luminous drapery echoing weightless daily hydration.</p>
              </div>
            </div>
            <div className="editorial-frame">
              <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                <img src="/assets/editorial/cream-swatch.webp" alt="Cream swatch on travertine stone" loading="lazy" />
              </div>
              <div className="texture-caption">
                <h3>Travertine &amp; Cream</h3>
                <p>Rich, cushioning textures paired with honed natural stone.</p>
              </div>
            </div>
            <div className="editorial-frame">
              <div style={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                <img src="/assets/editorial/burgundy-silk.webp" alt="Deep burgundy silk fabric" loading="lazy" />
              </div>
              <div className="texture-caption">
                <h3>Burgundy Silk</h3>
                <p>Measured heritage accents balancing warmth and quiet elegance.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
