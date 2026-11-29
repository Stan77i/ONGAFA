"use client";

import { useEffect, useRef, useState } from "react";

const FOLDERS = [
  { tab: "Achat & distribution", bg: "#2c4520", fg: "#f7f2e8", num: "#df8433", st: "rgba(247,242,232,.3)" },
  { tab: "Financement", bg: "#8c4a2f", fg: "#f7f2e8", num: "#efe6d2", st: "rgba(247,242,232,.3)" },
  { tab: "Centrales d'achat", bg: "#a9c98f", fg: "#1d2417", num: "#2c4520", st: "rgba(29,36,23,.3)" },
  { tab: "Logistique", bg: "#df8433", fg: "#1d2417", num: "#1d2417", st: "rgba(29,36,23,.3)" },
] as const;
const LINEN =
  "repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(0,0,0,.07) 0 1px,transparent 1px 3px)";
const STEP = 68;
const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * « Ce qu'AFA prépare » : un classeur à onglets, un dossier par chantier annoncé (`perspectives`).
 * Un onglet ouvre son dossier ; les suivants glissent vers le bas.
 */
export function FolderStack({ items }: { items: readonly string[] }) {
  const [open, setOpen] = useState(items.length - 1);
  const [mob, setMob] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setMob(e.contentRect.width < 700));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const OPEN = mob ? 430 : 330;
  const tabW = mob ? 190 : 260;
  const n = Math.min(items.length, FOLDERS.length);
  const last = n - 1;

  return (
    <div
      ref={ref}
      className="relative mt-[clamp(24px,3vw,40px)] overflow-hidden rounded-b-[22px]"
      style={{ height: 56 + last * STEP + OPEN + STEP + 10 }}
    >
      {items.slice(0, n).map((t, i) => {
        const f = FOLDERS[i];
        const isOpen = i === open;
        const top = 56 + i * STEP + (i > open ? OPEN : 0);
        return (
          <div
            key={t}
            className="absolute inset-x-0 rounded-[22px] transition-[top] duration-[750ms] ease-[cubic-bezier(.2,.85,.2,1)]"
            style={{
              top,
              height: OPEN + STEP * 2 + 40,
              zIndex: i + 1,
              backgroundColor: f.bg,
              backgroundImage: LINEN,
              color: f.fg,
              boxShadow: "0 -14px 30px rgba(11,15,8,.28), inset 0 1px 0 rgba(255,255,255,.22)",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-expanded={isOpen}
              aria-controls={`dossier-${i}`}
              className="hand absolute top-[-54px] h-[58px] cursor-pointer rounded-t-[18px] px-2.5 pt-1.5 whitespace-nowrap transition-transform duration-250 hover:-translate-y-[5px]"
              style={{
                left: `calc((100% - ${tabW}px) * ${(i / Math.max(1, last)).toFixed(3)})`,
                width: tabW,
                fontSize: mob ? 30 : 36,
                backgroundColor: f.bg,
                backgroundImage: LINEN,
                color: f.fg,
                boxShadow: "0 -8px 14px rgba(11,15,8,.16), inset 0 1px 0 rgba(255,255,255,.22)",
              }}
            >
              {f.tab}
            </button>
            <div
              aria-hidden="true"
              className="absolute inset-x-[22px] top-3.5 border-t-2 border-dashed"
              style={{ borderColor: f.st }}
            />
            <div
              id={`dossier-${i}`}
              hidden={!isOpen}
              className="grid items-center gap-[clamp(12px,3vw,48px)] px-[clamp(22px,4vw,56px)] pt-[clamp(34px,4vw,48px)] pb-6"
              style={{
                gridTemplateColumns: mob ? "1fr" : "auto minmax(0,1fr)",
                animation: isOpen ? "afaScreen .6s .15s cubic-bezier(.2,.85,.2,1) both" : undefined,
              }}
            >
              <span
                aria-hidden="true"
                className="font-ink text-[clamp(110px,15vw,230px)] leading-[.85] [text-shadow:0_3px_0_rgba(11,15,8,.18)]"
                style={{ color: f.num }}
              >
                {pad(i)}
              </span>
              <div className="flex max-w-[44ch] flex-col gap-3.5">
                <span className="hand text-[30px]">
                  chantier {pad(i)} sur {pad(last)}
                </span>
                <p className="text-[clamp(21px,2.3vw,32px)] leading-[1.2] font-extrabold tracking-[-0.015em] text-pretty">
                  {t}
                </p>
                <span className="self-start rounded-full border-[1.5px] border-current px-3 py-1.5 text-[12px] font-extrabold tracking-[0.12em] uppercase">
                  Annoncé par l&apos;ONG AFA
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
