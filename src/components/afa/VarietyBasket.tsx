"use client";

import { useEffect, useRef, useState } from "react";
import { Tape } from "@/components/brand/Rature";
import { useAppMode } from "@/components/app/appMode";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Habillage des cartes-variétés (l'ordre suit `cassava.varieties`). */
const LOOK = [
  { bg: "#fbf7ee", fg: "#1d2417", left: 52, h: 385, rot: -13, z: 5 },
  { bg: "#a9c98f", fg: "#1d2417", left: 110, h: 420, rot: -5, z: 7 },
  { bg: "#2c4520", fg: "#f7f2e8", left: 168, h: 370, rot: 4, z: 6 },
  { bg: "#e9b44c", fg: "#1d2417", left: 222, h: 430, rot: -2, z: 9 },
  { bg: "#ffffff", fg: "#1d2417", left: 282, h: 380, rot: 7, z: 8 },
  { bg: "#8c4a2f", fg: "#f7f2e8", left: 340, h: 410, rot: -3, z: 10 },
  { bg: "#efe6d2", fg: "#1d2417", left: 394, h: 375, rot: 12, z: 6 },
] as const;
const C = {
  bar: "#df8433",
  handle: "#c26418",
  rim: "linear-gradient(#eb9652,#df8433 45%,#c26418)",
  back: "linear-gradient(rgba(11,15,8,.55),rgba(11,15,8,.25)),#8c4a2f",
};
const FRONT = `linear-gradient(90deg,rgba(255,255,255,.2),rgba(255,255,255,0) 30%,rgba(11,15,8,0) 70%,rgba(11,15,8,.25)),repeating-linear-gradient(90deg,${C.bar} 0 10px,transparent 10px 31px),repeating-linear-gradient(180deg,${C.bar} 0 9px,transparent 9px 29px)`;
const CLIP = "polygon(0 0,100% 0,93% 100%,7% 100%)";
const pad = (n: number) => String(n + 1).padStart(2, "0");
const mod = (n: number, m: number) => ((n % m) + m) % m;
const BTN =
  "min-h-12 cursor-pointer rounded-full border-[1.5px] border-ink px-[18px] text-[14px] font-extrabold transition-colors hover:bg-ink hover:text-sand active:bg-ink active:text-sand";

/**
 * Variétés de manioc dans un grand panier (Manioc #varietes) : on pioche une carte, elle sort
 * du panier et sa fiche s'affiche ; « Renverser le panier » les étale toutes.
 */
export function VarietyBasket({ varieties }: { varieties: readonly { name: string; text: string }[] }) {
  const app = useAppMode();
  const [sel, setSel] = useState<number | null>(null);
  const [spill, setSpill] = useState(false);
  const [hov, setHov] = useState<number | null>(null);
  const [jig, setJig] = useState(0);
  const [w, setW] = useState(340);
  const ref = useRef<HTMLDivElement>(null);
  const jt = useRef(0);
  const n = Math.min(varieties.length, LOOK.length);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pick = (i: number | null) => {
    setSel((cur) => (cur === i ? null : i));
    setJig(-1.6);
    window.clearTimeout(jt.current);
    jt.current = window.setTimeout(() => setJig(0), 170);
  };
  const s = Math.min(1, w / 560);
  const v = sel !== null ? varieties[sel] : null;

  return (
    <div className="rm-fast relative mt-[clamp(-150px,-9vw,-24px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-end gap-[clamp(20px,3vw,48px)] app:mt-6 app:flex app:flex-col app:items-stretch app:gap-5">
      {/* Panier */}
      <div ref={ref} className="relative self-end app:self-stretch" style={{ height: Math.round(640 * s) }}>
        <div
          className="absolute top-0 left-1/2 h-[640px] w-[560px] origin-[50%_0] transition-transform duration-[180ms] ease-[cubic-bezier(.3,1.8,.5,1)]"
          style={{ transform: `translateX(-50%) scale(${s.toFixed(3)}) rotate(${jig}deg)` }}
        >
          <div
            aria-hidden="true"
            className="absolute bottom-1.5 left-[8%] h-[46px] w-[84%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(29,36,23,.42),rgba(29,36,23,0))]"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-[276px] left-1/2 z-[1] -ml-[155px] h-[250px] w-[310px] rounded-t-[155px] border-[24px] border-b-0 shadow-[inset_0_6px_0_rgba(255,255,255,.18),0_4px_0_rgba(11,15,8,.15)]"
            style={{ borderColor: C.handle }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-[34px] bottom-[30px] z-[2] h-[250px]"
            style={{ clipPath: CLIP, background: C.back }}
          />
          {LOOK.slice(0, n).map((L, i) => {
            let tx = 0;
            let ty = 0;
            let r: number = L.rot;
            let sc = 1;
            let z: number = L.z;
            if (spill) {
              tx = 14 + i * 70 - L.left;
              ty = -(110 + 60 * Math.sin((Math.PI * i) / 6));
              r = (i - 3) * 7;
              z = 30 + i;
            }
            if (sel === i) {
              tx = 221 - L.left;
              ty = -(620 - (40 + L.h));
              r = 0;
              sc = 1.12;
              z = 40;
            } else if (hov === i) {
              ty -= 26;
              r *= 0.6;
            }
            return (
              <button
                key={varieties[i].name}
                type="button"
                aria-pressed={sel === i}
                onClick={() => pick(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHov(i)}
                onPointerLeave={() => setHov(null)}
                className="absolute bottom-10 flex w-[118px] cursor-pointer flex-col items-start gap-1 rounded-[12px] border-[1.5px] border-ink px-2.5 py-3 text-left shadow-[0_4px_0_#1d2417,0_14px_24px_rgba(11,15,8,.2)] transition-transform duration-[600ms] ease-[cubic-bezier(.2,.9,.25,1.15)]"
                style={{
                  left: L.left,
                  height: L.h,
                  zIndex: z,
                  transform: `translate(${tx}px,${ty.toFixed(1)}px) rotate(${r}deg) scale(${sc})`,
                  backgroundColor: L.bg,
                  backgroundImage: "linear-gradient(90deg,rgba(11,15,8,.12) 0 8px,transparent 8px)",
                  color: L.fg,
                }}
              >
                <span className="hand pl-1.5 leading-[.8]" style={{ fontSize: app ? 34 : 30 }}>
                  {pad(i)}
                </span>
                <span
                  className="pl-1.5 leading-[1.02] font-extrabold tracking-[-0.02em]"
                  style={{ fontSize: app ? 22 : 19 }}
                >
                  {varieties[i].name}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-1.5 ml-1.5 w-14 border-t-[1.5px] border-current opacity-40"
                />
                <span
                  aria-hidden="true"
                  className="mt-[5px] ml-1.5 w-10 border-t-[1.5px] border-current opacity-40"
                />
              </button>
            );
          })}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[34px] bottom-[30px] z-20 h-[250px]"
            style={{ clipPath: CLIP, background: FRONT }}
          >
            <div
              className="absolute inset-x-0 bottom-0 h-6 shadow-[inset_0_3px_0_rgba(255,255,255,.18)]"
              style={{ background: C.bar }}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 bottom-[262px] z-[21] h-9 rounded-[18px] shadow-[0_8px_12px_rgba(11,15,8,.28),inset_0_2px_0_rgba(255,255,255,.35)]"
            style={{ background: C.rim }}
          />
          <span
            className="pointer-events-none absolute bottom-[72px] left-11 z-[22] rounded-full border-[1.5px] border-ink bg-mint font-extrabold tracking-[0.1em] text-ink uppercase"
            style={app ? { fontSize: 20, padding: "10px 20px" } : { fontSize: 14, padding: "9px 18px" }}
          >
            {n} variétés · 1 panier
          </span>
        </div>
      </div>

      {/* Illustration + fiche */}
      <div className="flex flex-col gap-[18px] app:flex-col-reverse app:gap-0">
        <div className="relative z-[1] mx-auto mt-[clamp(-120px,-8vw,-40px)] -mb-[34px] w-[min(100%,560px)] app:mt-[26px] app:-mr-4 app:-mb-9 app:ml-[18%] app:w-auto">
          {/* eslint-disable-next-line @next/next/no-img-element -- export statique, srcset fait main */}
          <img
            src={`${BASE}/photos/femme-manioc-tete.webp`}
            srcSet={`${BASE}/photos/femme-manioc-tete-560.webp 560w, ${BASE}/photos/femme-manioc-tete.webp 1024w`}
            sizes="(min-width: 900px) 560px, 100vw"
            width={1024}
            height={1024}
            loading="lazy"
            alt="Une productrice souriante portant des racines de manioc sur la tête"
            className="block h-auto w-full"
          />
          <span
            aria-hidden="true"
            className="hand absolute top-[62%] left-[-6%] -rotate-6 text-[clamp(26px,2.4vw,36px)] whitespace-nowrap text-pen app:top-[30%] app:left-[-18%] app:text-[28px]"
          >
            {"la récolte du jour ↘\uFE0E"}
          </span>
        </div>
        <div
          aria-live="polite"
          className="relative z-[2] flex min-h-[250px] flex-col gap-3 rounded-[22px] border-[1.5px] border-ink bg-white p-[clamp(22px,2.6vw,34px)] shadow-[0_6px_0_#1d2417] app:min-h-[230px] app:rounded-[20px] app:px-[18px] app:pt-[22px] app:pb-[18px] app:shadow-[0_5px_0_#1d2417]"
        >
          <Tape className="app:h-6 app:w-[84px]" />
          {v && sel !== null ? (
            <>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="size-[26px] rounded-[8px] border-[1.5px] border-ink"
                  style={{ background: LOOK[sel].bg }}
                />
                <span className="eyebrow text-accent-text">
                  Variété {pad(sel)} sur {pad(n - 1)}
                </span>
              </div>
              <h3 className="text-[clamp(32px,3.4vw,48px)] leading-[.95] font-black tracking-[-0.04em] app:text-[30px]">
                {v.name}
              </h3>
              <p className="text-[18px] leading-normal text-pretty text-ink-soft app:text-[16px]">{v.text}</p>
              <div className="mt-auto flex flex-wrap gap-2 app:grid app:grid-cols-2">
                <button type="button" onClick={() => pick(mod(sel - 1, n))} className={BTN}>
                  ← Précédente
                </button>
                <button type="button" onClick={() => pick(mod(sel + 1, n))} className={BTN}>
                  Suivante →
                </button>
                <button
                  type="button"
                  onClick={() => setSel(null)}
                  className="min-h-12 cursor-pointer rounded-full bg-afa px-[18px] text-[14px] font-extrabold text-white transition-colors hover:bg-forest active:bg-forest app:col-span-2"
                >
                  Remettre dans le panier
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow text-accent-text">Le panier AFA</span>
              <p className="hand text-[clamp(38px,3.6vw,52px)] leading-[.95] text-pen app:text-[38px]">
                {app
                  ? "Touchez une variété, elle sort du panier."
                  : "Piochez une variété, elle sort du panier."}
              </p>
              <p className="text-[17px] leading-normal text-ink-soft">
                Variétés locales traditionnelles et variétés améliorées par la recherche agronomique : chaque
                fiche se lit en un geste.
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setSpill((x) => !x);
              setSel(null);
            }}
            className="mt-2 min-h-14 cursor-pointer self-start rounded-full app:min-h-[54px] app:self-stretch border-[1.5px] border-ink bg-accent px-[26px] text-[16px] font-extrabold text-ink shadow-[0_4px_0_#1d2417] transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-accent-hover active:translate-y-[3px] active:shadow-[0_1px_0_#1d2417]"
          >
            {spill ? "Tout ranger dans le panier" : "Renverser le panier"}
          </button>
        </div>
      </div>
    </div>
  );
}
