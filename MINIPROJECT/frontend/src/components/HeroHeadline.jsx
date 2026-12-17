import { useEffect, useState } from 'react';

const LINE_1 = 'THE ART OF SKINCARE.';
const LINE_2 = 'THE ESSENCE OF SÉVÉN.';
const TOTAL_CHARS = LINE_1.length + LINE_2.length;
const CHAR_INTERVAL_MS = 45;

export function HeroHeadline({ startTyping = true }) {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [charCount, setCharCount] = useState(() => (reducedMotion ? TOTAL_CHARS : 0));
  const [hasCompleted, setHasCompleted] = useState(() => reducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setCharCount(TOTAL_CHARS);
        setHasCompleted(true);
      }
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setCharCount(TOTAL_CHARS);
      setHasCompleted(true);
      return undefined;
    }

    if (!startTyping || hasCompleted) {
      return undefined;
    }

    if (charCount >= TOTAL_CHARS) {
      setHasCompleted(true);
      return undefined;
    }

    const timer = setTimeout(() => {
      setCharCount((prev) => {
        const next = prev + 1;
        if (next >= TOTAL_CHARS) {
          setHasCompleted(true);
        }
        return next;
      });
    }, CHAR_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [charCount, startTyping, hasCompleted, reducedMotion]);

  const shownCount = reducedMotion || hasCompleted ? TOTAL_CHARS : charCount;
  const typedLine1 = LINE_1.slice(0, Math.min(shownCount, LINE_1.length));
  const line2Count = Math.max(0, shownCount - LINE_1.length);
  const typedLine2 = LINE_2.slice(0, line2Count);
  const showLineBreak = shownCount > LINE_1.length;
  const showCursor = startTyping && !hasCompleted && !reducedMotion;

  return (
    <h1
      className={`display-title hero-headline-stage ${
        hasCompleted && !reducedMotion ? 'is-floating' : ''
      }`}
      aria-label={`${LINE_1} ${LINE_2}`}
    >
      {/* Reserves exact final two-line geometry so typing causes zero layout shift */}
      <span className="hero-title-sizer" aria-hidden="true">
        {LINE_1}
        <br />
        {LINE_2}
      </span>

      <span className="hero-title-live" aria-hidden="true">
        <span>{typedLine1}</span>
        {showCursor && !showLineBreak && <span className="hero-type-cursor" />}
        {showLineBreak && (
          <>
            <br />
            <span>{typedLine2}</span>
            {showCursor && <span className="hero-type-cursor" />}
          </>
        )}
      </span>
    </h1>
  );
}
