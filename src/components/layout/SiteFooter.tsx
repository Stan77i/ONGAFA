"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { legalNav, links } from "@/config/navigation";
import { site } from "@/config/site";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const STEP_MS = 2400;

/** Profils déclarés dans docs/CONTEXTE_AFA.md (création 2016, manioc et maïs, commerçantes, jeunes). */
const WORDS = [
  { t: "AFA", tag: "ONG ivoirienne · depuis 2016", col: "#a9c98f", dot: "#4a7230" },
  { t: "productrice", tag: "Manioc · maïs", col: "#f0a25e", dot: "#df8433" },
  { t: "commerçante", tag: "Commerce & revenus", col: "#a9c98f", dot: "#4a7230" },
  { t: "transformatrice", tag: "Du manioc aux produits finis", col: "#f0a25e", dot: "#df8433" },
  { t: "jeune", tag: "Insertion professionnelle", col: "#a9c98f", dot: "#4a7230" },
  { t: "ivoirienne", tag: "Moi aussi, je suis AFA", col: "#f0a25e", dot: "#df8433" },
];

/** Pictogrammes des réseaux ; un réseau n'apparaît que si son adresse est dans site.social. */
const SOCIAL_ICONS: Record<string, ReactNode> = {
  Facebook: (
    <path
      d="M14 8.5h3V4.5h-3A4 4 0 0 0 10 8.5v2.5H7v4h3v7h4v-7h3l.8-4H14V9a.5.5 0 0 1 .5-.5Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
  ),
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
    </>
  ),
  WhatsApp: (
    <>
      <path
        d="M3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 8 19.3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.3c-.4 2.9 2.8 6.6 6.4 6.8l1-1.5-2-1.1-.9.8a4.3 4.3 0 0 1-2.1-2.1l.8-.9-1-2Z"
        fill="currentColor"
      />
    </>
  ),
  TikTok: (
    <path
      d="M14 3.5v11.2a3.7 3.7 0 1 1-3.7-3.7M14 3.5c.4 2.9 2.4 4.9 5.5 5.1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M8 10.5V17M8 7.3v.01M11.5 17v-6.5M11.5 13.5a2.8 2.8 0 0 1 5.5 0V17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </>
  ),
};

/** Uniquement des pages publiées (voir src/config/navigation.ts). */
const NAV: { title: string; items: (readonly [string, string])[] }[] = [
  {
    title: "L'ONG",
    items: [
      ["Notre objet", "/a-propos#objet"],
      ["Nos réalisations", "/a-propos#realisations"],
      ["Espace manioc", "/manioc"],
    ],
  },
  {
    title: "Agir",
    items: [
      ["Rejoindre le réseau", links.join],
      ["Veille du vivrier", "/veille"],
      ["Prix du vivrier", "/prix"],
      ...legalNav.map((l) => [l.label, l.href] as const),
    ],
  },
];

const mono = "font-mono uppercase";

/**
 * Pied de page « Je suis … » : bande sable, carte forêt, femme qui marche (entrée + balancement),
 * mot animé au style du hero (Shrikhand + filtre encre, fondu, lettres décalées).
 */
export function SiteFooter({ newsletter }: { newsletter?: ReactNode } = {}) {
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const meas = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLSpanElement>(null);
  const [{ w, prev }, setW] = useState<{ w: number; prev: number | null }>({ w: 0, prev: null });
  const [seen, setSeen] = useState(false);
  const [sizes, setSizes] = useState<number[] | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [ww, setWw] = useState(0);

  // Largeur rendue de la femme : colonnes et titre se placent juste à sa droite.
  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    const ro = new ResizeObserver(() => setWw(f.getBoundingClientRect().width));
    ro.observe(f);
    return () => ro.disconnect();
  }, []);

  // Apparition + cycle uniquement quand le pied de page est visible.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let t: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          t ??= window.setInterval(() => setW((c) => ({ prev: c.w, w: (c.w + 1) % WORDS.length })), STEP_MS);
        } else if (t) {
          window.clearInterval(t);
          t = undefined;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (t) window.clearInterval(t);
    };
  }, []);

  // Taille de chaque mot : mesure à 100 px (Shrikhand chargée), règle de trois sur la largeur dispo.
  useEffect(() => {
    const fit = () => {
      const b = box.current,
        m = meas.current;
      if (!b || !m) return;
      const avail = b.clientWidth;
      const cap = Math.min(240, window.innerWidth * 0.2, avail);
      setSizes(
        [...m.children].map((c) => {
          // Mot pas encore mesurable (0 px) : taille maximale, sinon 0/0 donne NaN.
          const largeur = c.getBoundingClientRect().width;
          return largeur > 0 ? Math.max(24, Math.min(cap, ((avail * 100) / largeur) * 0.97)) : cap;
        }),
      );
    };
    document.fonts.load("100px Shrikhand").then(fit);
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  // Garde-fou : jamais de débordement (scale, pas transform — réservé à l'animation).
  useLayoutEffect(() => {
    const id = window.setTimeout(() => {
      const c = cur.current,
        b = box.current;
      if (!c || !b) return;
      const k = Math.min(1, (b.clientWidth - 4) / c.scrollWidth);
      c.style.scale = k < 1 ? String(k) : "1";
    }, 650);
    return () => window.clearTimeout(id);
  }, [w, sizes]);

  const word = WORDS[w];
  const fs = (i: number) => (sizes ? sizes[i] : 96);
  const lineH = Math.round(Math.max(...WORDS.map((_, i) => fs(i))) * 0.92);
  const next = () => setW((c) => ({ prev: c.w, w: (c.w + 1) % WORDS.length }));

  return (
    <div className="panel-frame pb-2 sm:pb-4 app:hidden">
      <footer
        ref={root}
        style={{ ["--ww" as string]: `${ww}px` }}
        className="footer-band relative overflow-hidden rounded-[28px] px-[clamp(10px,2vw,28px)] pt-[clamp(130px,11vw,170px)] pb-[clamp(10px,2vw,28px)]"
      >
        <div className="footer-card relative z-[1] flex flex-col rounded-[24px] px-[18px] pt-[250px] pb-7 text-sand md:min-h-[clamp(520px,42vw,640px)] md:px-11 md:pt-11 md:pb-1.5">
          {/* Colonnes */}
          <div className="order-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-x-[clamp(20px,2.5vw,40px)] gap-y-[clamp(24px,3vw,44px)] md:order-1 md:ml-[calc(var(--ww)*0.95-24px)]">
            {NAV.map((col) => (
              <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3">
                <p className={`${mono} m-0 text-[14px] font-bold tracking-[0.06em] text-mint`}>{col.title}</p>
                {col.items.map(([label, href]) => (
                  <Link
                    key={label}
                    href={href}
                    className={`${mono} text-[13px] font-medium tracking-[0.04em] text-sand no-underline hover:text-[#f0a25e]`}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            ))}
            <div className="flex min-w-0 flex-col justify-end gap-4 md:col-span-2">
              {newsletter}
              {site.social.length > 0 && (
                <ul aria-label="Réseaux sociaux" className="m-0 flex list-none flex-wrap gap-2.5 p-0">
                  {site.social.map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        aria-label={s.label}
                        rel="noopener noreferrer"
                        target="_blank"
                        className="grid size-[46px] place-items-center rounded-full border-[1.5px] border-mint/60 text-mint transition hover:-translate-y-[3px] hover:border-accent hover:bg-accent hover:text-ink"
                      >
                        {SOCIAL_ICONS[s.label] ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                            {SOCIAL_ICONS[s.label]}
                          </svg>
                        ) : (
                          <span aria-hidden="true" className="text-[13px] font-bold">
                            {s.label.slice(0, 2)}
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="m-0 text-[13px] text-sand/70">
                © {site.shortName} {new Date().getFullYear()} · Développement local en Côte d&apos;Ivoire
              </p>
            </div>
          </div>

          {/* Titre animé */}
          <div
            ref={box}
            className="order-1 mb-9 flex flex-col gap-3 pt-8 md:order-2 md:mt-auto md:mb-0 md:ml-[calc(var(--ww)*1.04-24px)]"
          >
            <p
              key={`tag${w}`}
              aria-hidden="true"
              className="m-0 inline-flex min-h-9 items-center gap-2 self-start rounded-full border-[1.5px] border-ink bg-sand py-1 pr-4 pl-2.5 text-[12px] font-extrabold tracking-[0.08em] text-ink uppercase"
              style={{ animation: "afaPop .5s cubic-bezier(.2,.8,.2,1) both" }}
            >
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="7" fill={word.dot} stroke="#1d2417" strokeWidth="1.6" />
              </svg>
              {word.tag}
            </p>
            <p
              aria-hidden="true"
              className="m-0 font-ink text-[clamp(48px,6.2vw,104px)] leading-[0.95] whitespace-nowrap text-sand [filter:url(#afa-goo-sm)]"
            >
              Je suis
            </p>
            <div
              ref={meas}
              aria-hidden="true"
              className="pointer-events-none invisible absolute top-0 left-0 whitespace-nowrap"
            >
              {WORDS.map((x) => (
                <span key={x.t} className="block w-max font-ink text-[100px]">
                  {x.t}
                </span>
              ))}
            </div>
            <p
              aria-live="polite"
              onClick={next}
              className="m-0 ml-[0.04em] grid cursor-pointer items-start font-ink leading-[0.9] whitespace-nowrap transition-colors duration-700"
              style={{
                height: lineH,
                color: word.col,
                filter: fs(w) < 70 ? "url(#afa-goo-sm)" : "url(#afa-goo)",
              }}
            >
              <span className="sr-only">Je suis {word.t}</span>
              {prev !== null && prev !== w && (
                <span
                  key={`pw${prev}-${w}`}
                  aria-hidden="true"
                  className="footer-word-out w-max [grid-area:1/1]"
                  style={{ fontSize: fs(prev), animation: "afaMeltOut .45s ease-in both" }}
                >
                  {WORDS[prev].t}
                </span>
              )}
              <span
                ref={cur}
                key={`w${w}`}
                aria-hidden="true"
                className="w-max origin-top-left [grid-area:1/1]"
                style={{
                  fontSize: fs(w),
                  animation: prev !== null ? "afaMeltIn .6s cubic-bezier(.2,.8,.2,1) both" : "none",
                }}
              >
                <span className="inline-flex whitespace-nowrap">
                  {[...word.t].map((ch, k) => (
                    <span
                      key={k}
                      className="inline-block whitespace-pre"
                      style={{ animation: `afaLetter .55s ${k * 32}ms cubic-bezier(.2,.9,.25,1.2) both` }}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </span>
            </p>
          </div>
        </div>

        {/* La femme + fiche qui couvre le trou du bras */}
        <div
          ref={frame}
          className="pointer-events-none absolute top-3.5 left-1.5 z-[2] aspect-[0.5] h-[360px] md:top-5 md:bottom-[clamp(10px,2vw,28px)] md:left-[max(0px,calc(clamp(10px,2vw,28px)-18px))] md:h-auto"
        >
          <div
            className="footer-walk absolute inset-0"
            style={{
              opacity: seen ? 1 : 0,
              animation: seen ? "afaWalkIn 1.4s cubic-bezier(.2,.8,.2,1) both" : "none",
            }}
          >
            <div
              className="footer-bob absolute inset-0 origin-bottom"
              style={{ animation: "afaBob 1.6s ease-in-out 1.4s infinite" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- détourage en % du cadre */}
              <img
                src={`${BASE}/photos/afa-femme.webp`}
                srcSet={`${BASE}/photos/afa-femme-560.webp 560w, ${BASE}/photos/afa-femme.webp 900w`}
                sizes="(min-width: 768px) 640px, 360px"
                alt="Une femme marche, une bassine sur la tête et son enfant au dos"
                className="absolute top-0 left-0 block h-full w-auto max-w-none drop-shadow-[0_22px_26px_rgba(29,36,23,.35)]"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <Link
            href={links.join}
            className="footer-note pointer-events-auto absolute top-[63%] left-[6%] flex w-1/2 min-w-[150px] -rotate-[7deg] flex-col gap-0.5 rounded-[3px] py-3.5 pr-3.5 pb-3 pl-[34px] text-pen no-underline transition-transform hover:-translate-y-1 hover:-rotate-[4deg]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 h-[22px] w-[70px] -translate-x-1/2 rotate-[4deg] bg-white/60"
            />
            <span className="hand text-[clamp(26px,2.4vw,36px)] leading-[0.95]">Moi aussi, je suis AFA.</span>
            <span className="flex items-center gap-2 text-[12px] font-extrabold tracking-[0.08em] text-ink uppercase">
              Rejoindre le réseau
              <svg width="18" height="12" viewBox="0 0 22 14" aria-hidden="true">
                <path
                  d="M1 7 H20 M14 1 L20 7 L14 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
