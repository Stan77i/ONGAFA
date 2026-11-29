"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type Fiche = {
  /** Ancre (#realisations…) : un lien vers elle ouvre la fiche. */
  id: string;
  /** Libellé court de l'onglet. */
  onglet: string;
  /** Pictogramme SVG de l'onglet (24 × 24, trait `currentColor`). */
  icone: ReactNode;
  bg: string;
  fg: string;
  contenu: ReactNode;
};

const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * Dossier à onglets illustrés (L'ONG, bas de page) : une rangée d'onglets-pictogrammes, une seule
 * fiche affichée. Différent de `FolderStack` (dossiers empilés) et de `PilePliante` (accordéon) :
 * la page reste courte sur téléphone, chaque fiche garde sa couleur.
 * Onglets ARIA (flèches, Début, Fin) ; un lien #ancre ouvre la fiche correspondante.
 */
export function DossierOnglets({ fiches, label }: { fiches: Fiche[]; label: string }) {
  const base = useId();
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const ids = fiches.map((f) => f.id).join("|");

  useEffect(() => {
    const suivre = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const k = ids.split("|").indexOf(h);
      if (k >= 0) setCur(k);
    };
    suivre();
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, [ids]);

  const aller = (k: number, focus = false) => {
    const t = (k + fiches.length) % fiches.length;
    setCur(t);
    if (focus) tabs.current[t]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const m: Record<string, number> = {
      ArrowRight: cur + 1,
      ArrowLeft: cur - 1,
      Home: 0,
      End: fiches.length - 1,
    };
    if (e.key in m) {
      e.preventDefault();
      aller(m[e.key], true);
    }
  };

  const f = fiches[cur];
  const suiv = fiches[(cur + 1) % fiches.length];

  return (
    <div data-spot className="relative">
      {fiches.map((x) => (
        <span key={x.id} id={x.id} aria-hidden="true" className="absolute -top-24 block" />
      ))}

      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKey}
        className="relative z-[1] grid items-end gap-1 px-1.5 sm:gap-2.5 sm:px-4"
        style={{ gridTemplateColumns: `repeat(${fiches.length}, minmax(0, 1fr))` }}
      >
        {fiches.map((x, i) => {
          const on = i === cur;
          return (
            <button
              key={x.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-t${i}`}
              aria-selected={on}
              aria-controls={`${base}-p${i}`}
              tabIndex={on ? 0 : -1}
              onClick={() => aller(i)}
              className="rm-fast flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-t-[18px] border-[1.5px] border-b-0 border-[#1d2417] px-0.5 pt-2.5 pb-2 transition-[transform,filter] duration-300 ease-[cubic-bezier(.2,.85,.2,1)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#df8433] sm:min-h-[88px]"
              style={{
                backgroundColor: x.bg,
                color: x.fg,
                transform: on ? "translateY(1.5px)" : "translateY(10px)",
                filter: on ? undefined : "saturate(.75) brightness(.92)",
              }}
            >
              <span
                className="grid size-9 place-items-center rounded-full transition-transform duration-300"
                style={{
                  background: on ? "#df8433" : "transparent",
                  color: on ? "#1d2417" : x.fg,
                  transform: on ? "scale(1.08)" : undefined,
                }}
              >
                {x.icone}
              </span>
              <span className="max-w-full truncate text-[12px] leading-tight font-extrabold tracking-[-0.015em] sm:text-[15px] sm:tracking-normal">
                {x.onglet}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="relative rounded-[22px] border-[1.5px] border-[#1d2417] shadow-[0_18px_40px_-24px_rgba(11,15,8,.6)] transition-colors duration-300 sm:rounded-[28px]"
        style={{ backgroundColor: f.bg, color: f.fg }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-5 top-3.5 border-t-2 border-dashed opacity-30 sm:inset-x-8"
          style={{ borderColor: f.fg }}
        />
        {fiches.map((x, i) => (
          <div
            key={x.id}
            role="tabpanel"
            id={`${base}-p${i}`}
            aria-labelledby={`${base}-t${i}`}
            hidden={i !== cur}
            className="px-[clamp(18px,3.5vw,48px)] pt-8 pb-6"
            style={{ animation: i === cur ? "afaScreen .5s cubic-bezier(.2,.85,.2,1) both" : undefined }}
          >
            <p aria-hidden="true" className="hand mb-2 text-[24px] leading-none opacity-80">
              fiche {pad(i)} sur {pad(fiches.length - 1)}
            </p>
            {x.contenu}
          </div>
        ))}
        <div className="flex justify-end px-[clamp(18px,3.5vw,48px)] pb-6">
          <button
            type="button"
            onClick={() => aller(cur + 1, true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-current px-4 text-[14px] font-bold transition-transform hover:translate-x-0.5"
          >
            Fiche suivante : {suiv.onglet}
            <svg width="18" height="12" viewBox="0 0 22 14" aria-hidden="true" focusable="false">
              <path
                d="M1 7 H20 M14 1 L20 7 L14 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
