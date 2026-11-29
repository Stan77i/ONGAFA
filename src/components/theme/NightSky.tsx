"use client";

import { useEffect, useRef } from "react";

/** Générateur à graine fixe : mêmes positions côté serveur et client (pas d'écart d'hydratation). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

const rs = seeded(7);
const STARS = Array.from({ length: 26 }, () => ({
  x: r1(rs() * 100),
  y: r1(rs() * 100),
  s: rs() < 0.3 ? 3 : 2,
  dur: r1(2 + rs() * 3),
  del: r1(-rs() * 5),
}));

const rf = seeded(11);
const FLIES = Array.from({ length: 22 }, () => ({
  x: r1(rf() * 100),
  y: r1(15 + rf() * 80),
  dx: Math.round((rf() - 0.5) * 90),
  dy: Math.round(-30 - rf() * 70),
  dur: r1(5 + rf() * 5),
  del: r1(-rf() * 9),
}));

/** Étoiles de l'en-tête de l'application, visibles en mode nuit seulement. */
export function NightStars() {
  return (
    <div aria-hidden="true" className="night-stars">
      {STARS.map((s, i) => (
        <span
          key={i}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.s,
            height: s.s,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.del}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Lucioles des panneaux forêt, visibles en mode nuit seulement. Animation suspendue hors écran.
 * 14 sur téléphone, 22 sur ordinateur.
 */
export function Fireflies() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.dataset.run = "";
      else delete el.dataset.run;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="fireflies">
      {FLIES.map((f, i) => (
        <span
          key={i}
          className={i >= 14 ? "app:hidden" : undefined}
          style={
            {
              left: `${f.x}%`,
              top: `${f.y}%`,
              "--dx": `${f.dx}px`,
              "--dy": `${f.dy}px`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.del}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
