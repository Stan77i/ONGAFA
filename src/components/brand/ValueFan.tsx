"use client";

import { useEffect, useRef, useState } from "react";
import { VALUE_CHAIN_STEPS, stepImg } from "./ValueChain";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const N = VALUE_CHAIN_STEPS.length;
const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * Chaîne de valeur en éventail de cartes (Manioc, panneau forêt) : glisser horizontalement,
 * toucher une carte ou une pastille pour l'amener devant.
 */
export function ValueFan() {
  const [act, setAct] = useState(0);
  const [w, setW] = useState(360);
  const ref = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const W = Math.round(Math.min(300, w * 0.66));
  const H = Math.round(W * 1.42);
  const sp = Math.max(26, Math.min(W * 0.46, (w - W) / 6 + 18));

  const onDown = (e: React.PointerEvent) => {
    const x0 = e.clientX;
    const a0 = act;
    dragged.current = false;
    const mv = (ev: PointerEvent) => {
      const dx = ev.clientX - x0;
      if (Math.abs(dx) > 6) dragged.current = true;
      setAct(Math.max(0, Math.min(N - 1, a0 - Math.round(dx / (sp * 1.15)))));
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
        className="relative mt-[clamp(20px,3vw,40px)] cursor-grab touch-pan-y select-none"
        style={{ height: H + 90 }}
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
              className="absolute top-[34px] left-1/2 flex cursor-pointer flex-col gap-2 overflow-hidden rounded-[22px] border-[1.5px] border-ink p-[clamp(16px,2vw,24px)] text-ink shadow-[0_6px_0_#0b0f08,0_24px_40px_rgba(11,15,8,.35)] transition-[transform,filter] duration-[600ms,400ms] ease-[cubic-bezier(.2,.85,.25,1.08)]"
              style={{
                width: W,
                height: H,
                marginLeft: -W / 2,
                transform: `translateX(${(d * sp).toFixed(1)}px) translateY(${d === 0 ? -14 : ad * 12}px) rotate(${d * 6}deg) scale(${d === 0 ? 1.03 : 1})`,
                transformOrigin: "50% 130%",
                zIndex: 20 - ad,
                filter: `brightness(${(1 - Math.min(ad, 3) * 0.07).toFixed(2)})`,
                background: last ? "#df8433" : "#f7f2e8",
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="font-ink text-[clamp(44px,4vw,58px)] leading-[.9]"
                  style={{ color: last ? "#1d2417" : "#c26418" }}
                >
                  {pad(i)}
                </span>
                <span className="rounded-full border-[1.5px] border-ink px-[9px] py-[5px] text-[11px] font-extrabold tracking-[0.14em] uppercase">
                  {s.tag}
                </span>
              </div>
              <h3 className="text-[clamp(22px,2vw,27px)] leading-[1.05] font-extrabold tracking-[-0.02em]">
                {s.label}
              </h3>
              <p className="text-[15px] leading-[1.45] text-pretty text-ink-soft">{s.text}</p>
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
        className="mt-2 flex flex-wrap justify-center gap-2"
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
              className={`min-h-12 cursor-pointer rounded-full border-[1.5px] px-4 text-[14px] font-bold transition-colors duration-250 ${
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
