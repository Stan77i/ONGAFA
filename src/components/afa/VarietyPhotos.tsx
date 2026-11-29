"use client";

import { useEffect, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Photos du diaporama (Manioc #varietes). `pos` = cadrage object-position, `origin` = point du zoom lent. */
const PHOTOS = [
  {
    file: "femmes-plantation",
    alt: "Des productrices mettent en terre de jeunes plants",
    cap: "la mise en terre",
    pos: "52% 45%",
    origin: "60% 50%",
  },
  {
    file: "femmes-retour-champs",
    alt: "Des femmes reviennent des champs, seaux sur la tête",
    cap: "le retour des champs",
    pos: "50% 50%",
    origin: "70% 40%",
  },
  {
    file: "femme-arrosage",
    alt: "Une productrice arrose sa parcelle",
    cap: "l'arrosage des parcelles",
    pos: "30% 50%",
    origin: "55% 55%",
  },
] as const;

const INTERVAL = 6; // secondes
const FADE = 1.6; // secondes

/**
 * Diaporama de photos fondu dans le fond de la section (Manioc #varietes, maquette de l'ONG).
 * Ordinateur : colonne droite (64 %) sur toute la hauteur, fondue à gauche, en haut et en bas.
 * Téléphone : bandeau en haut de la section, fondu vers le bas ; le contenu passe dessous.
 * Disposition par CSS (variante `app:`), sans attendre JavaScript. Zoom lent coupé si
 * « réduire les animations ». À placer en premier enfant d'un conteneur `relative overflow-clip`.
 */
export function VarietyPhotos() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % PHOTOS.length);
    }, INTERVAL * 1000);
    return () => window.clearInterval(t);
  }, [paused, i]);

  return (
    <>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="absolute inset-y-0 right-0 z-0 w-[64%] [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,.35)_18%,#000_46%),linear-gradient(180deg,transparent_0%,#000_16%,#000_76%,transparent_100%)] motion-reduce:[&_img]:!transform-none app:inset-x-0 app:top-0 app:bottom-auto app:h-[min(78vw,520px)] app:w-auto app:[mask-image:linear-gradient(180deg,rgba(0,0,0,.85)_0%,#000_30%,#000_60%,transparent_100%)]"
      >
        {PHOTOS.map((p, n) => {
          const on = n === i;
          return (
            // eslint-disable-next-line @next/next/no-img-element -- export statique, srcset fait main
            <img
              key={p.file}
              src={`${BASE}/photos/${p.file}.webp`}
              srcSet={`${BASE}/photos/${p.file}-800.webp 800w, ${BASE}/photos/${p.file}.webp 1600w`}
              sizes="(min-width: 900px) 64vw, 100vw"
              width={1600}
              height={1200}
              loading={n === 0 ? "eager" : "lazy"}
              alt={p.alt}
              aria-hidden={!on}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                objectPosition: p.pos,
                transformOrigin: p.origin,
                opacity: on ? 1 : 0,
                transform: on ? "scale(1)" : "scale(1.08)",
                transition: on
                  ? `opacity ${FADE}s ease, transform ${INTERVAL + 2}s linear`
                  : `opacity ${FADE}s ease, transform 0s linear ${FADE}s`,
              }}
            />
          );
        })}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(239,230,210,.18),rgba(239,230,210,0)_40%,rgba(140,74,47,.10))]"
        />
      </div>

      {/* Légende manuscrite + barres de navigation */}
      <div className="absolute right-[clamp(20px,4vw,64px)] bottom-[clamp(28px,4vw,56px)] z-[4] flex flex-col items-end gap-3 app:top-[18px] app:right-5 app:bottom-auto">
        <span
          aria-live="polite"
          className="hand rotate-[-3deg] text-[clamp(28px,2.6vw,38px)] leading-none text-ink [text-shadow:0_1px_10px_rgba(239,230,210,.9)]"
        >
          {PHOTOS[i].cap}
        </span>
        <div className="flex items-center gap-1.5">
          {PHOTOS.map((p, n) => (
            <button
              key={p.file}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Photo ${n + 1} : ${p.cap}`}
              aria-current={n === i}
              className="flex h-11 cursor-pointer items-center transition-[width] duration-[400ms] ease-[cubic-bezier(.2,.75,.2,1)]"
              style={{ width: n === i ? 44 : 16 }}
            >
              <span
                className="block h-1.5 w-full rounded-full border-[1.5px] border-ink transition-colors duration-[400ms]"
                style={{ background: n === i ? "#df8433" : "rgba(239,230,210,.85)" }}
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
