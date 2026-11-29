"use client";

import { useEffect, useRef, useState } from "react";
import { useAppMode } from "@/components/app/appMode";
import { VALUE_CHAIN_STEPS, stepImg } from "./ValueChain";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const N = VALUE_CHAIN_STEPS.length;
const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * Chaîne de valeur en éventail de cartes (Manioc, panneau forêt) : glisser horizontalement,
 * toucher une carte ou une pastille pour l'amener devant.
 */
export function ValueFan() {
  const app = useAppMode();
  const [act, setAct] = useState(0);
  const [w, setW] = useState(360);
  const ref = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Téléphone : géométrie resserrée (MOBILE.md).
  const W = app ? Math.round(Math.min(260, w * 0.68)) : Math.round(Math.min(300, w * 0.66));
  const H = Math.round(W * (app ? 1.45 : 1.42));
  const sp = app
    ? Math.max(22, Math.min(W * 0.4, (w - W) / 6 + 14))
    : Math.max(26, Math.min(W * 0.46, (w - W) / 6 + 18));
  const G = app
    ? { ty: -12, dy: 10, rot: 5, step: 1.6, top: 30, extra: 80 }
    : { ty: -14, dy: 12, rot: 6, step: 1.15, top: 34, extra: 90 };

  const onDown = (e: React.PointerEvent) => {
    const x0 = e.clientX;
    const a0 = act;
    dragged.current = false;
    const mv = (ev: PointerEvent) => {
      const dx = ev.clientX - x0;
      if (Math.abs(dx) > 6) dragged.current = true;
      setAct(Math.max(0, Math.min(N - 1, a0 - Math.round(dx / (sp * G.step)))));
    };
    const up = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <>
      <div
        ref={ref}
        onPointerDown={onDown}
        className="rm-fast relative mt-[clamp(20px,3vw,40px)] cursor-grab touch-pan-y select-none app:mt-5"
        style={{ height: H + G.extra }}
      >
        {VALUE_CHAIN_STEPS.map((s, i) => {
          const d = i - act;
          const ad = Math.abs(d);
          const last = i === N - 1;
          const img = stepImg(s);
          return (
            <article
              key={s.key}
              aria-hidden={i !== act}
              onClick={() => !dragged.current && setAct(i)}
              className="absolute left-1/2 flex cursor-pointer flex-col gap-2 overflow-hidden rounded-[22px] border-[1.5px] border-ink p-[clamp(16px,2vw,24px)] app:rounded-[20px] app:p-4 text-ink shadow-[0_6px_0_#0b0f08,0_24px_40px_rgba(11,15,8,.35)] transition-[transform,filter] duration-[600ms,400ms] ease-[cubic-bezier(.2,.85,.25,1.08)]"
              style={{
                top: G.top,
                width: W,
                height: H,
                marginLeft: -W / 2,
                transform: `translateX(${(d * sp).toFixed(1)}px) translateY(${d === 0 ? G.ty : ad * G.dy}px) rotate(${d * G.rot}deg) scale(${d === 0 ? 1.03 : 1})`,
                transformOrigin: "50% 130%",
                zIndex: 20 - ad,
                filter: `brightness(${(1 - Math.min(ad, 3) * 0.07).toFixed(2)})`,
                background: last ? "#df8433" : "#f7f2e8",
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="font-ink text-[clamp(44px,4vw,58px)] leading-[.9] app:text-[44px]"
                  style={{ color: last ? "#1d2417" : "#c26418" }}
                >
                  {pad(i)}
                </span>
                <span className="rounded-full border-[1.5px] border-ink px-[9px] py-[5px] text-[11px] font-extrabold app:text-[10px] tracking-[0.14em] uppercase">
                  {s.tag}
                </span>
              </div>
              <h3 className="text-[clamp(22px,2vw,27px)] leading-[1.05] font-extrabold tracking-[-0.02em] app:text-[21px]">
                {s.label}
              </h3>
              <p className="text-[15px] leading-[1.45] text-pretty text-ink-soft app:text-[14px] app:leading-[1.4]">
                {s.text}
              </p>
              {img && (
                <div
                  aria-hidden="true"
                  className="-mx-2 -mb-2 min-h-0 flex-1 bg-contain bg-bottom bg-no-repeat drop-shadow-[0_10px_8px_rgba(29,36,23,.25)]"
                  style={{ backgroundImage: `url("${BASE}/photos/${img}")` }}
                />
              )}
            </article>
          );
        })}
      </div>
      <div
        className="no-scrollbar mt-2 flex flex-wrap justify-center gap-2 app:-mx-4 app:flex-nowrap app:justify-start app:overflow-x-auto app:px-4 app:pb-1"
        role="group"
        aria-label="Étapes de la chaîne de valeur"
      >
        {VALUE_CHAIN_STEPS.map((s, i) => {
          const on = i === act;
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={on}
              onClick={() => setAct(i)}
              className={`min-h-12 flex-none cursor-pointer rounded-full border-[1.5px] px-4 text-[14px] font-bold whitespace-nowrap transition-colors duration-250 app:min-h-11 ${
                on ? "border-accent bg-accent text-ink" : "border-mint/60 text-sand"
              }`}
            >
              {pad(i)} · {s.short}
            </button>
          );
        })}
      </div>
    </>
  );
}
