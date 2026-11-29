"use client";

import { useEffect, useRef, useState } from "react";
import { useAppMode } from "@/components/app/appMode";
import { VALUE_CHAIN_STEPS, stepSub } from "./ValueChain";

const N = VALUE_CHAIN_STEPS.length;
const SEG = 360 / N;
const CX = 500;
const CY = 600;
const r2 = (n: number) => Math.round(n * 100) / 100;
const P = (r: number, a: number) => {
  const t = (a * Math.PI) / 180;
  return [r2(CX + r * Math.sin(t)), r2(CY - r * Math.cos(t))] as const;
};
const ARC = (r: number, a0: number, a1: number) => {
  const [x0, y0] = P(r, a0);
  const [x1, y1] = P(r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`;
};
const SECT = (r0: number, r1: number, a0: number, a1: number) => {
  const [x0, y0] = P(r1, a0);
  const [x1, y1] = P(r1, a1);
  const [x2, y2] = P(r0, a1);
  const [x3, y3] = P(r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
};
const pad = (n: number) => String(n + 1).padStart(2, "0");
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Compression du texte sur l'arc s'il dépasse la place disponible. */
const fit = (s: string, fs: number, max: number) =>
  s.length * fs * 0.58 > max ? { textLength: max, lengthAdjust: "spacingAndGlyphs" as const } : {};

const PATCH = {
  shape: SECT(286, 494, -25, 25),
  top: ARC(490, -24.6, 24.6),
  stitchA: ARC(474, -23, 23),
  stitchB: ARC(305, -23, 23),
  sub: ARC(340, -30, 30),
  num: ARC(446, -30, 30),
};
const RING = VALUE_CHAIN_STEPS.map((s, i) => {
  const c = i * SEG;
  const [sx1, sy1] = P(302, c + SEG / 2);
  const [sx2, sy2] = P(468, c + SEG / 2);
  return { d: ARC(373, c - SEG / 2 + 1, c + SEG / 2 - 1), nd: ARC(430, c - 12, c + 12), sx1, sy1, sx2, sy2 };
});

/**
 * Chaîne de valeur en roue (Accueil, panneau forêt) : on fait tourner la roue (glisser, flèches,
 * boutons) ; l'étape choisie passe sous la pièce orange fixe. Défilement automatique jusqu'au
 * premier geste.
 */
export function ValueWheel({ autoplay = true }: { autoplay?: boolean }) {
  const app = useAppMode();
  const [rot, setRot] = useState(0);
  const [drag, setDrag] = useState(false);
  const [bump, setBump] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const rotRef = useRef(0);
  const touched = useRef(false);
  const moved = useRef(0);
  const bumpT = useRef(0);
  useEffect(() => {
    rotRef.current = rot;
  }, [rot]);

  const active = mod(Math.round(-rot / SEG), N);
  const S = VALUE_CHAIN_STEPS[active];
  const sub = stepSub(S);

  const bumpIt = () => {
    setBump(true);
    window.clearTimeout(bumpT.current);
    bumpT.current = window.setTimeout(() => setBump(false), 200);
  };
  const wheelTo = (i: number) => {
    const cur = rotRef.current;
    setRot(cur + (mod(-i * SEG - cur + 180, 360) - 180));
    bumpIt();
  };
  const go = (i: number) => {
    touched.current = true;
    wheelTo(i);
  };

  useEffect(() => {
    if (!autoplay || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (touched.current) return;
      const a = mod(Math.round(-rotRef.current / SEG), N);
      const cur = rotRef.current;
      setRot(cur + (mod(-(a + 1) * SEG - cur + 180, 360) - 180));
      setBump(true);
      window.setTimeout(() => setBump(false), 200);
    }, 4200);
    return () => window.clearInterval(t);
  }, [autoplay]);

  const onDown = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return;
    touched.current = true;
    const r = svg.getBoundingClientRect();
    const s = r.width / VB[2];
    const c = [r.left + (CX - VB[0]) * s, r.top + (CY - VB[1]) * s];
    const ang = (ev: PointerEvent | React.PointerEvent) =>
      (Math.atan2(ev.clientX - c[0], -(ev.clientY - c[1])) * 180) / Math.PI;
    let last = ang(e);
    let acc = 0;
    const r0 = rotRef.current;
    const a0 = active;
    moved.current = 0;
    setDrag(true);
    const mv = (ev: PointerEvent) => {
      const a = ang(ev);
      acc += mod(a - last + 180, 360) - 180;
      last = a;
      moved.current = Math.abs(acc);
      setRot(r0 + acc);
    };
    const up = () => {
      off();
      const snapped = Math.round(rotRef.current / SEG) * SEG;
      setDrag(false);
      setRot(snapped);
      if (mod(Math.round(-snapped / SEG), N) !== a0) bumpIt();
    };
    const off = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      go(active + 1);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      go(active - 1);
    }
  };

  // Téléphone : roue recadrée (≈ 1,4×) et textes un peu plus grands (MOBILE.md).
  const F = app
    ? { ring: 40, ringNum: 20, patch: 64, sub: 44, step: 20, center: 160, cy: 510, sur: 22, lr: 372 }
    : { ring: 36, ringNum: 17, patch: 60, sub: 40, step: 17, center: 150, cy: 508, sur: 20, lr: 374 };
  const VB = app ? ([150, 70, 700, 495] as const) : ([0, 70, 1000, 500] as const);
  const labelArc = ARC(sub ? 392 : F.lr, -30, 30);

  return (
    <div className="rm-fast relative mx-auto mt-[clamp(12px,2vw,24px)] max-w-[1040px] app:mt-3">
      <div
        aria-hidden="true"
        className="pointer-events-none -mb-1 flex items-end justify-end gap-1.5 text-mint"
      >
        <span className="hand -rotate-4 text-[clamp(24px,2.4vw,34px)] app:text-[24px]">
          {app ? "faites tourner la roue" : "attrapez la roue, faites-la tourner"}
        </span>
        <svg width={app ? 32 : 46} height={app ? 28 : 40} viewBox="0 0 46 40">
          <path
            d="M40 4 C34 22 22 30 6 32 M12 25 L5 32 L13 37"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <svg
        ref={svgRef}
        viewBox={VB.join(" ")}
        tabIndex={0}
        role="group"
        aria-label="Roue de la chaîne de valeur : utilisez les flèches pour changer d'étape"
        onPointerDown={onDown}
        onKeyDown={onKey}
        className="block h-auto w-full cursor-grab touch-pan-y app:-mx-4 app:w-[calc(100%+32px)] app:max-w-none select-none focus:outline-none focus-visible:outline-3 focus-visible:outline-harvest"
      >
        <defs>
          <filter id="vw-sh" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#0b0f08" floodOpacity=".5" />
          </filter>
          <filter id="vw-sh-sm" x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0b0f08" floodOpacity=".45" />
          </filter>
          <linearGradient id="vw-patch" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#eb9652" />
            <stop offset=".55" stopColor="#df8433" />
            <stop offset="1" stopColor="#c26418" />
          </linearGradient>
          <radialGradient id="vw-shade" gradientUnits="userSpaceOnUse" cx="500" cy="600" r="472">
            <stop offset=".62" stopColor="#1d2417" stopOpacity=".22" />
            <stop offset=".7" stopColor="#1d2417" stopOpacity="0" />
            <stop offset=".9" stopColor="#ffffff" stopOpacity=".25" />
            <stop offset="1" stopColor="#1d2417" stopOpacity=".16" />
          </radialGradient>
        </defs>
        <g
          style={{
            transform: `rotate(${rot.toFixed(2)}deg)`,
            transformOrigin: "500px 600px",
            transition: drag ? "none" : "transform .75s cubic-bezier(.22,1.25,.36,1)",
          }}
        >
          <circle
            cx="500"
            cy="600"
            r="385"
            fill="none"
            stroke="#efe6d2"
            strokeWidth="170"
            filter="url(#vw-sh)"
          />
          <circle cx="500" cy="600" r="385" fill="none" stroke="url(#vw-shade)" strokeWidth="170" />
          {[452, 318].map((r) => (
            <circle
              key={r}
              cx="500"
              cy="600"
              r={r}
              fill="none"
              stroke="#4a7230"
              strokeWidth="2"
              strokeDasharray="9 9"
              opacity=".6"
            />
          ))}
          {RING.map((g, i) => (
            <g key={i}>
              <line
                x1={g.sx1}
                y1={g.sy1}
                x2={g.sx2}
                y2={g.sy2}
                stroke="#2c4520"
                strokeWidth="2"
                opacity=".18"
              />
              <path id={`vw-r${i}`} d={g.d} fill="none" />
              <path id={`vw-n${i}`} d={g.nd} fill="none" />
            </g>
          ))}
          {VALUE_CHAIN_STEPS.map((s, i) => (
            <g
              key={s.key}
              onClick={() => moved.current <= 3 && go(i)}
              className="cursor-pointer"
              style={{ opacity: i === active ? 0 : 1, transition: "opacity .35s" }}
            >
              <text
                style={{ fontFamily: "var(--font-sans)" }}
                fontWeight={800}
                fontSize={F.ring}
                fill="#2c4520"
                textAnchor="middle"
              >
                <textPath href={`#vw-r${i}`} startOffset="50%" {...fit(s.short, F.ring, 300)}>
                  {s.short}
                </textPath>
              </text>
              <text
                style={{ fontFamily: "var(--font-sans)" }}
                fontWeight={800}
                fontSize={F.ringNum}
                fill="#9a4c15"
                textAnchor="middle"
                letterSpacing=".16em"
              >
                <textPath href={`#vw-n${i}`} startOffset="50%">
                  {pad(i)}
                </textPath>
              </text>
            </g>
          ))}
        </g>
        <text
          x="500"
          y={F.cy}
          style={{ fontFamily: "var(--font-ink)" }}
          fontSize={F.center}
          fill="#df8433"
          textAnchor="middle"
          aria-hidden="true"
        >
          {pad(active)}
        </text>
        <text
          x="500"
          y={F.cy + 44}
          style={{ fontFamily: "var(--font-sans)" }}
          fontWeight={800}
          fontSize={F.sur}
          fill="#a9c98f"
          textAnchor="middle"
          letterSpacing=".2em"
        >
          SUR {pad(N - 1)}
        </text>
        <g
          style={{
            transform: bump ? "translateY(-6px) scale(1.035)" : "none",
            transformOrigin: "500px 300px",
            transition: "transform .22s cubic-bezier(.3,1.6,.5,1)",
          }}
        >
          <path d={PATCH.shape} fill="url(#vw-patch)" filter="url(#vw-sh)" />
          <path d={PATCH.top} fill="none" stroke="#f7f2e8" strokeOpacity=".55" strokeWidth="2.5" />
          {[PATCH.stitchA, PATCH.stitchB].map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke="#1d2417"
              strokeOpacity=".5"
              strokeWidth="2.2"
              strokeDasharray="10 8"
              strokeLinecap="round"
            />
          ))}
          <path id="vw-pl" d={labelArc} fill="none" />
          <path id="vw-ps" d={PATCH.sub} fill="none" />
          <path id="vw-pn" d={PATCH.num} fill="none" />
          <text
            style={{ fontFamily: "var(--font-sans)" }}
            fontWeight={900}
            fontSize={F.patch}
            fill="#1d2417"
            textAnchor="middle"
            letterSpacing="-.03em"
          >
            <textPath href="#vw-pl" startOffset="50%" {...fit(S.short, F.patch, 300)}>
              {S.short}
            </textPath>
          </text>
          {sub && (
            <text
              style={{ fontFamily: "var(--font-hand)" }}
              fontSize={F.sub}
              fill="#1d2417"
              textAnchor="middle"
            >
              <textPath href="#vw-ps" startOffset="50%">
                {sub}
              </textPath>
            </text>
          )}
          <text
            style={{ fontFamily: "var(--font-sans)" }}
            fontWeight={800}
            fontSize={F.step}
            fill="#1d2417"
            textAnchor="middle"
            letterSpacing=".22em"
          >
            <textPath href="#vw-pn" startOffset="50%">
              ÉTAPE {pad(active)}
            </textPath>
          </text>
        </g>
        <path
          d="M468 80 L532 80 L500 124 Z"
          fill="#f7f2e8"
          stroke="#f7f2e8"
          strokeWidth="10"
          strokeLinejoin="round"
          filter="url(#vw-sh-sm)"
        />
      </svg>

      {app ? (
        <>
          <div
            aria-live="polite"
            className="relative -mt-1.5 flex min-h-[156px] flex-col gap-1.5 rounded-[20px] border-[1.5px] border-ink bg-sand p-[18px] text-ink shadow-[0_5px_0_#0b0f08]"
          >
            <span className="text-[12px] font-bold tracking-[0.12em] text-accent-text uppercase">
              Étape {pad(active)} sur {pad(N - 1)}
            </span>
            <span className="text-[23px] leading-[1.05] font-extrabold tracking-[-0.02em]">{S.label}</span>
            <span className="text-[15px] leading-[1.45] text-pretty text-ink-soft">{S.text}</span>
          </div>
          <div className="mt-3.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Étape précédente"
              className="grid size-[52px] cursor-pointer place-items-center rounded-full border-2 border-mint text-mint active:bg-mint active:text-ink"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M19 12H5M11 6l-6 6 6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="flex items-center">
              {VALUE_CHAIN_STEPS.map((st, i) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Étape ${pad(i)}`}
                  aria-current={i === active ? "step" : undefined}
                  className="flex h-11 cursor-pointer items-center px-[3px]"
                >
                  <span
                    className="block h-2 rounded-full transition-[width,background-color] duration-300"
                    style={{
                      width: i === active ? 22 : 8,
                      background: i === active ? "#df8433" : "rgba(169,201,143,.5)",
                    }}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Étape suivante"
              className="grid size-[52px] cursor-pointer place-items-center rounded-full bg-accent text-ink active:bg-accent-hover"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </>
      ) : (
        <div className="relative mx-auto mt-[clamp(-24px,-1vw,-4px)] grid max-w-[820px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-[clamp(10px,2vw,20px)]">
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label="Étape précédente"
            className="grid size-14 cursor-pointer place-items-center rounded-full border-2 border-mint text-mint transition-colors hover:bg-mint hover:text-ink"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M19 12H5M11 6l-6 6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div
            aria-live="polite"
            className="flex min-h-[150px] flex-col gap-2 rounded-[22px] border-[1.5px] border-ink bg-sand px-[clamp(20px,2.4vw,30px)] py-[clamp(18px,2vw,26px)] text-ink shadow-[0_6px_0_#0b0f08]"
          >
            <span className="eyebrow text-accent-text">
              Étape {pad(active)} sur {pad(N - 1)}
            </span>
            <span className="text-[clamp(24px,2.2vw,30px)] leading-[1.05] font-extrabold tracking-[-0.02em]">
              {S.label}
            </span>
            <span className="text-[17px] leading-normal text-pretty text-ink-soft">{S.text}</span>
          </div>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label="Étape suivante"
            className="grid size-14 cursor-pointer place-items-center rounded-full border-2 border-accent bg-accent text-ink transition-colors hover:bg-accent-hover"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
