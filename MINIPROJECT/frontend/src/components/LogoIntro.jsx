import { useEffect, useState } from 'react';

const LETTERS = ['S', 'É', 'V', 'É', 'N'];

export function LogoIntro({ onFinish }) {
  const [stage, setStage] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage(4);
      const timer = setTimeout(() => {
        setExiting(true);
        setTimeout(onFinish, 200);
      }, 650);
      return () => clearTimeout(timer);
    }

    const t1 = setTimeout(() => setStage(1), 80); // Reveal approved logo
    const t2 = setTimeout(() => setStage(2), 800); // Staggered S É V É N letters
    const t3 = setTimeout(() => setStage(3), 1350); // Reveal SKINCARE descriptor
    const t4 = setTimeout(() => setStage(4), 1700); // Display tagline
    const t5 = setTimeout(() => setExiting(true), 2650); // Smoothly transition to site
    const t6 = setTimeout(() => onFinish(), 3250);

    return () => {
      [t1, t2, t3, t4, t5, t6].forEach(clearTimeout);
    };
  }, [onFinish]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function handleSkip() {
    setExiting(true);
    setTimeout(onFinish, 250);
  }

  return (
    <div
      className={`intro-overlay ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-label="SÉVÉN Skincare Introduction"
    >
      <button type="button" className="intro-skip" onClick={handleSkip}>
        Skip Intro
      </button>

      <div className="intro-stage">
        <div className={`intro-logo-frame ${stage >= 1 ? 'is-visible' : ''}`}>
          <img src="/assets/logo.png" alt="Approved SÉVÉN Skincare Logo" />
        </div>

        <div className="intro-letters" aria-label="SÉVÉN">
          {LETTERS.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className={`intro-letter ${stage >= 2 ? 'is-visible' : ''}`}
              style={{ transitionDelay: `${idx * 75}ms` }}
            >
              {char}
            </span>
          ))}
        </div>

        <div className={`intro-descriptor ${stage >= 3 ? 'is-visible' : ''}`}>
          SKINCARE
        </div>

        <p className={`intro-tagline ${stage >= 4 ? 'is-visible' : ''}`}>
          “Not to change you, but to cherish you.”
        </p>
      </div>
    </div>
  );
}
