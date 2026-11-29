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
  "min-h-11 flex-1 cursor-pointer rounded-full border-[1.5px] border-ink px-3 text-[14px] font-semibold transition-colors hover:bg-ink hover:text-sand active:bg-ink active:text-sand";

/**
 * Variétés de manioc dans un grand panier (Manioc #varietes) : on pioche une carte, elle sort
 * du panier et sa fiche s'ouvre en petite fenêtre posée sur le panier ; « Renverser le panier » les
 * étale toutes. Consigne en petit au-dessus, pour laisser toute la place à la photo de la productrice.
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
    <div className="rm-fast relative mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,400px),1fr))] items-end gap-[clamp(20px,3vw,48px)] app:flex app:flex-col app:items-stretch app:gap-5">
      {/* Panier, avec sa consigne en petit au-dessus */}
      <div className="relative flex flex-col gap-4 self-end app:self-stretch">
        {/* Téléphone : la productrice en haut à droite, à moitié derrière le panier, consigne à gauche. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 -right-3 z-0 hidden w-[66%] [mask-image:linear-gradient(to_bottom,#000_72%,transparent_96%)] app:block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- export statique */}
          <img
            src={`${BASE}/photos/femme-manioc-tete-560.webp`}
            width={560}
            height={560}
            loading="lazy"
            alt=""
            className="block h-auto w-full"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 app:relative app:z-[1] app:flex-col app:items-start app:pr-[46%]">
          <p className="max-w-[44ch] text-[14px] leading-snug text-ink-soft">
            <span className="font-semibold text-accent-text">Le panier AFA.</span> Variétés locales
            traditionnelles et variétés améliorées par la recherche agronomique.{" "}
            {app ? "Touchez" : "Choisissez"} une carte pour lire sa fiche.
          </p>
          <button
            type="button"
            onClick={() => {
              setSpill((x) => !x);
              setSel(null);
            }}
            className="min-h-11 flex-none cursor-pointer rounded-full border-[1.5px] border-ink bg-accent px-4 text-[14px] font-semibold text-ink shadow-[0_3px_0_#1d2417] transition-[transform,background-color] duration-150 hover:bg-accent-hover active:translate-y-[2px] active:shadow-[0_1px_0_#1d2417]"
          >
            {spill ? "Tout ranger" : "Renverser le panier"}
          </button>
        </div>
        <div ref={ref} className="relative" style={{ height: Math.round(640 * s) }}>
          <div
            className="absolute top-0 left-1/2 h-[640px] w-[560px] origin-[50%_0] transition-transform duration-[180ms] ease-[cubic-bezier(.2,.75,.2,1)]"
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
                  className="absolute bottom-10 flex w-[118px] cursor-pointer flex-col items-start gap-1 rounded-[12px] border-[1.5px] border-ink px-2.5 py-3 text-left shadow-[0_4px_0_#1d2417,0_14px_24px_rgba(11,15,8,.2)] transition-transform duration-[600ms] ease-[cubic-bezier(.2,.75,.2,1)]"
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
              className="pointer-events-none absolute bottom-[72px] left-11 z-[22] rounded-full border-[1.5px] border-ink bg-mint font-extrabold text-ink"
              style={app ? { fontSize: 20, padding: "10px 20px" } : { fontSize: 14, padding: "9px 18px" }}
            >
              {n} variétés · 1 panier
            </span>
          </div>

          {/* Fiche de la variété : petite fenêtre posée sur le panier. */}
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-x-1 bottom-1 z-[60] flex justify-center"
          >
            {v && sel !== null && (
              <div
                key={sel}
                className="pointer-events-auto relative flex w-full max-w-[460px] flex-col gap-2 rounded-[18px] border-[1.5px] border-ink bg-white px-4 pt-4 pb-3.5 text-ink shadow-[0_5px_0_#1d2417]"
                style={{ animation: "afaPop .3s both" }}
              >
                <Tape className="h-5 w-[72px]" />
                <div className="flex items-center gap-2.5 pr-10">
                  <span
                    aria-hidden="true"
                    className="size-5 flex-none rounded-[6px] border-[1.5px] border-ink"
                    style={{ background: LOOK[sel].bg }}
                  />
                  <span className="text-[13px] font-semibold text-accent-text">
                    Variété {pad(sel)} sur {pad(n - 1)}
                  </span>
                </div>
                <h3 className="text-[24px] leading-none font-black tracking-[-0.035em] lg:text-[30px]">
                  {v.name}
                </h3>
                <p className="text-[15px] leading-normal text-pretty text-ink-soft">{v.text}</p>
                <div className="mt-1 flex gap-2">
                  <button type="button" onClick={() => pick(mod(sel - 1, n))} className={BTN}>
                    ← Précédente
                  </button>
                  <button type="button" onClick={() => pick(mod(sel + 1, n))} className={BTN}>
                    Suivante →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSel(null)}
                  aria-label="Remettre la carte dans le panier"
                  className="absolute top-1.5 right-1.5 grid size-11 cursor-pointer place-items-center rounded-full text-[24px] leading-none hover:bg-sand"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ordinateur : illustration à côté du panier (téléphone : en haut, voir plus haut). */}
      <div className="relative z-[1] mx-auto -mb-[34px] w-[min(100%,560px)] app:hidden">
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
      </div>
    </div>
  );
}
