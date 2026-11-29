"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useAppMode } from "@/components/app/appMode";

const TAB_BG = ["#e9b44c", "#a9c98f", "#f0c9a0", "#efe6d2", "#df8433"];
/** Géométrie choisie selon la largeur mesurée du classeur (ONG-OBJET-ET-NUIT.md §A et §A-bis). */
const GEO = {
  desk: {
    h: 520,
    sr: 64,
    sb: 12,
    tw: 84,
    th: 80,
    tt: 28,
    tg: 94,
    tpad: 18,
    tfs: 40,
    ml: 72,
    hx: 24,
    hs: 22,
    lh: 40,
    lo: 22,
    pad: "34px 40px 28px 96px",
    hdr: 90,
    nfs: 84,
    afs: 32,
    fs: 22,
    stfs: 12,
    b1: "6px 60px 6px 5px",
    b2: "12px 66px 0 10px",
    tx: 10,
    persp: 1400,
  },
  mob: {
    h: 612,
    sr: 44,
    sb: 10,
    tw: 58,
    th: 84,
    tt: 24,
    tg: 102,
    tpad: 12,
    tfs: 32,
    ml: 47,
    hx: 14,
    hs: 18,
    lh: 32,
    lo: 18,
    pad: "26px 16px 18px 60px",
    hdr: 64,
    nfs: 58,
    afs: 23,
    fs: 17,
    stfs: 11,
    b1: "5px 48px 5px 4px",
    b2: "10px 52px 0 8px",
    tx: 8,
    persp: 1100,
  },
} as const;
const HOLES = ["16%", "50%", "84%"];
const pad = (n: number) => String(n + 1).padStart(2, "0");
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * « Ce pour quoi AFA a été créée » : un classeur à intercalaires sur le côté droit. Chaque article
 * de l'objet statutaire est une feuille de papier ligné ; on tourne la page (intercalaire, glisser,
 * flèches). Distinct de `FolderStack` (chemises à onglets en haut).
 */
export function BinderTabs({ items, head }: { items: readonly string[]; head: ReactNode }) {
  const app = useAppMode();
  const n = items.length;
  const [cur, setCur] = useState(0);
  const [flip, setFlip] = useState(false);
  const [w, setW] = useState(700);
  const [need, setNeed] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useIsoLayout(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      setW(el.offsetWidth);
      setNeed(ghost.current?.offsetHeight ?? 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (ghost.current) ro.observe(ghost.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const G = w < 560 ? GEO.mob : GEO.desk;
  const pick = (i: number) => {
    const t = ((i % n) + n) % n;
    if (t === cur || flip) return;
    setFlip(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCur(t);
      setFlip(false);
    }, 180);
  };
  const onDown = (e: React.PointerEvent) => {
    const x0 = e.clientX;
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const dx = ev.clientX - x0;
      if (Math.abs(dx) > 50) pick(cur + (dx < 0 ? 1 : -1));
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      pick(cur + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      pick(cur - 1);
    }
  };

  const arrow = (d: string) => (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const longest = items.reduce((a, t, k) => (t.length > items[a].length ? k : a), 0);
  const page = (k: number, cls: string) => (
    <div className={`relative flex flex-col ${cls}`} style={{ padding: G.pad }}>
      <div className="flex flex-wrap items-end gap-x-3" style={{ minHeight: G.hdr }}>
        <span className="num-glow font-ink leading-[.9] text-[#c26418]" style={{ fontSize: G.nfs }}>
          {pad(k)}
        </span>
        <span className="hand pb-1 whitespace-nowrap text-[#1f3f9e]" style={{ fontSize: G.afs }}>
          article {pad(k)} sur {pad(n - 1)}
        </span>
      </div>
      <p
        className="m-0 mb-4 max-w-[52ch] font-bold tracking-[-0.005em] text-pretty"
        style={{ fontSize: G.fs, lineHeight: `${G.lh}px` }}
      >
        {items[k]}
      </p>
      <span
        className="mt-auto -rotate-4 self-start whitespace-nowrap rounded-lg border-2 border-[#8c4a2f] bg-[rgba(251,247,238,.85)] px-2.5 py-1.5 font-extrabold tracking-[0.14em] text-[#8c4a2f] uppercase"
        style={{ fontSize: G.stfs }}
      >
        Objet de l&apos;association
      </span>
    </div>
  );

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-start gap-[clamp(24px,4vw,64px)]">
      <div className="flex max-w-[520px] flex-col gap-3.5">
        {head}
        <p className="hand mt-[clamp(4px,2vw,28px)] -rotate-3 self-start text-[clamp(28px,2.6vw,38px)] text-pen">
          {app ? "touchez un intercalaire →" : "feuilletez le classeur →"}
        </p>
        <div className="mt-1 flex gap-2">
          <button
            type="button"
            onClick={() => pick(cur - 1)}
            aria-label="Article précédent"
            className="grid size-[52px] cursor-pointer place-items-center rounded-full border-[1.5px] border-ink text-ink transition-transform hover:-translate-y-0.5"
          >
            {arrow("M19 12H5M11 6l-6 6 6 6")}
          </button>
          <button
            type="button"
            onClick={() => pick(cur + 1)}
            aria-label="Article suivant"
            className="cta-glow grid size-[52px] cursor-pointer place-items-center rounded-full border-[1.5px] border-[#1d2417] bg-accent text-[#1d2417] transition-transform hover:-translate-y-0.5 hover:bg-accent-hover"
          >
            {arrow("M5 12h14M13 6l6 6-6 6")}
          </button>
        </div>
      </div>

      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-roledescription="classeur"
        aria-label={`Objet de l'association, ${n} articles, flèches pour naviguer`}
        onKeyDown={onKey}
        onPointerDown={onDown}
        className="relative w-full max-w-[780px] touch-pan-y justify-self-end rounded-[18px] focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-harvest"
        style={{ height: Math.max(G.h, need + G.sb) }}
      >
        <div
          className="binder-back absolute rounded-[6px_18px_18px_6px] bg-[#e3d8bf]"
          style={{ inset: G.b2 }}
        />
        <div
          className="binder-back absolute rounded-[6px_18px_18px_6px] bg-[#efe6d2]"
          style={{ inset: G.b1 }}
        />
        {items.map((_, i) => {
          const on = i === cur;
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={on}
              aria-label={`Article ${pad(i)}`}
              className="binder-tab hand absolute right-0 grid cursor-pointer place-items-center rounded-[0_16px_16px_0] border-[1.5px] border-l-0 border-[#1d2417] text-[#1d2417] shadow-[3px_3px_0_#1d2417]"
              data-on={on || undefined}
              style={{
                top: G.tt + i * G.tg,
                width: G.tw,
                height: G.th,
                paddingLeft: G.tpad,
                fontSize: G.tfs,
                zIndex: on ? 12 : 5 - Math.abs(i - cur),
                backgroundColor: TAB_BG[i % TAB_BG.length],
                ["--tx" as string]: on ? "0px" : `${G.tx}px`,
              }}
            >
              {pad(i)}
            </button>
          );
        })}
        <article
          aria-live="polite"
          className="binder-sheet bg-paper absolute top-0 left-0 z-10 overflow-hidden rounded-[6px_18px_18px_6px] border-[1.5px] border-[#1d2417] text-[#1d2417]"
          data-flip={flip || undefined}
          style={{
            right: G.sr,
            bottom: G.sb,
            ["--ml" as string]: `${G.ml}px`,
            ["--lh" as string]: `${G.lh}px`,
            ["--lo" as string]: `${G.lo}px`,
            ["--persp" as string]: `${G.persp}px`,
          }}
        >
          <div
            className="absolute inset-x-0 top-0 h-2.5"
            style={{ background: TAB_BG[cur % TAB_BG.length] }}
          />
          {HOLES.map((top, k) => (
            <span
              key={top}
              aria-hidden="true"
              className="binder-hole absolute rounded-full"
              style={{
                left: G.hx,
                top,
                width: G.hs,
                height: G.hs,
                marginTop: k === 0 ? 0 : k === 1 ? -G.hs / 2 : -G.hs,
              }}
            />
          ))}
          {page(cur, "h-full")}
        </article>
        <div
          ref={ghost}
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 border-[1.5px]"
          style={{ right: G.sr }}
        >
          {page(longest, "")}
        </div>
      </div>
    </div>
  );
}
