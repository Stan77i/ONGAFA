"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAppMode } from "@/components/app/appMode";

export type Folder = { tab: string; bg: string; fg: string; num: string; st: string };

/** Teintes des dossiers, dans l'ordre ; texte vérifié AA sur chaque fond. */
export const FOLDERS_PREPARE: readonly Folder[] = [
  { tab: "Achat & distribution", bg: "#2c4520", fg: "#f7f2e8", num: "#df8433", st: "rgba(247,242,232,.3)" },
  { tab: "Financement", bg: "#8c4a2f", fg: "#f7f2e8", num: "#efe6d2", st: "rgba(247,242,232,.3)" },
  { tab: "Centrales d'achat", bg: "#a9c98f", fg: "#1d2417", num: "#2c4520", st: "rgba(29,36,23,.3)" },
  { tab: "Logistique", bg: "#df8433", fg: "#1d2417", num: "#1d2417", st: "rgba(29,36,23,.3)" },
];
const STEP = 68;
const pad = (n: number) => String(n + 1).padStart(2, "0");

/**
 * Classeur à onglets, un dossier par texte : « Ce qu'AFA prépare » (`perspectives`, Nos actions) et
 * « Ce pour quoi AFA a été créée » (`purpose`, L'ONG). Un onglet ouvre son dossier ; les suivants
 * glissent vers le bas. La hauteur du dossier ouvert suit son texte (mesurée).
 */
export function FolderStack({
  items,
  folders = FOLDERS_PREPARE,
  unit = "chantier",
  stamp = "Annoncé par l'ONG AFA",
}: {
  items: readonly string[];
  folders?: readonly Folder[];
  /** Mot manuscrit : « chantier 01 sur 04 », « article 01 sur 05 ». */
  unit?: string;
  /** Tampon sous le texte. */
  stamp?: string;
}) {
  const app = useAppMode();
  const uid = useId();
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const [need, setNeed] = useState(0);
  const [chosen, setOpen] = useState<number | null>(null);
  const [mob, setMob] = useState(true);
  const [cw, setCw] = useState(358);
  // Ouvert par défaut : le dernier sur ordinateur, le 01 sur téléphone.
  const open = chosen ?? (app ? 0 : items.length - 1);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setMob(el.offsetWidth < 700);
      setCw(el.offsetWidth);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setNeed(bodies.current[open]?.offsetHeight ?? 0);
  }, [open, cw, app]);

  const FOLDERS = folders;
  const n = Math.min(items.length, FOLDERS.length);
  const last = n - 1;
  // Téléphone (MOBILE.md) : onglets côte à côte, numéro seul ; titre repris dans le dossier.
  const STEPX = app ? 64 : STEP;
  const TOP = app ? 54 : 56;
  const OPEN = Math.max(app ? 400 : mob ? 430 : 330, need - STEPX + 64);
  const tabW = app ? Math.floor((cw - 18) / n) : mob ? 190 : 260;

  return (
    <div
      ref={ref}
      data-spot
      className="rm-fast relative mt-[clamp(24px,3vw,40px)] overflow-hidden rounded-b-[22px]"
      style={{ height: TOP + last * STEPX + OPEN + STEPX + (app ? 6 : 10) }}
    >
      {items.slice(0, n).map((t, i) => {
        const f = FOLDERS[i];
        const isOpen = i === open;
        const top = TOP + i * STEPX + (i > open ? OPEN : 0);
        return (
          <div
            key={t}
            className="absolute inset-x-0 rounded-[22px] transition-[top] duration-[750ms] ease-[cubic-bezier(.2,.85,.2,1)]"
            style={{
              top,
              height: OPEN + STEPX * 2 + 40,
              borderRadius: app ? 20 : undefined,
              zIndex: i + 1,
              backgroundColor: f.bg,
              color: f.fg,
              boxShadow: "0 -14px 30px rgba(11,15,8,.28), inset 0 1px 0 rgba(255,255,255,.22)",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-expanded={isOpen}
              aria-controls={`${uid}-${i}`}
              aria-label={app ? f.tab : undefined}
              className="hand absolute top-[-54px] h-[58px] cursor-pointer rounded-t-[18px] px-2.5 pt-1.5 whitespace-nowrap transition-transform duration-250 hover:-translate-y-[5px] app:top-[-52px] app:h-14 app:rounded-t-[16px] app:active:-translate-y-[5px]"
              style={{
                left: `calc((100% - ${tabW}px) * ${(i / Math.max(1, last)).toFixed(3)})`,
                width: tabW,
                fontSize: app ? 34 : mob ? 30 : 36,
                backgroundColor: f.bg,
                color: f.fg,
                boxShadow: "0 -8px 14px rgba(11,15,8,.16), inset 0 1px 0 rgba(255,255,255,.22)",
              }}
            >
              {app ? pad(i) : f.tab}
            </button>
            <div
              aria-hidden="true"
              className="absolute inset-x-[22px] top-3.5 border-t-2 border-dashed app:inset-x-4 app:top-4"
              style={{ borderColor: f.st }}
            />
            {app ? (
              <div
                id={`${uid}-${i}`}
                ref={(el) => {
                  bodies.current[i] = el;
                }}
                hidden={!isOpen}
                className="flex flex-col gap-2.5 px-[18px] pt-7 pb-5"
                style={{
                  animation: isOpen ? "afaScreen .6s .15s cubic-bezier(.2,.85,.2,1) both" : undefined,
                }}
              >
                <div className="flex items-end gap-3">
                  <span
                    aria-hidden="true"
                    className="font-ink text-[84px] leading-[.85]"
                    style={{ color: f.num }}
                  >
                    {pad(i)}
                  </span>
                  <span className="hand text-[26px]">
                    {unit} {pad(i)} sur {pad(last)}
                  </span>
                </div>
                <span className="text-[12px] font-semibold">{f.tab}</span>
                <p className="text-[20px] leading-[1.25] font-extrabold text-pretty">{t}</p>
                <span className="self-start rounded-lg border-[1.5px] border-current px-3 py-1.5 text-[11px] font-semibold">
                  {stamp}
                </span>
              </div>
            ) : (
              <div
                id={`${uid}-${i}`}
                ref={(el) => {
                  bodies.current[i] = el;
                }}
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
                    {unit} {pad(i)} sur {pad(last)}
                  </span>
                  <p className="text-[clamp(21px,2.3vw,32px)] leading-[1.2] font-extrabold tracking-[-0.015em] text-pretty">
                    {t}
                  </p>
                  <span className="self-start rounded-lg border-[1.5px] border-current px-3 py-1.5 text-[12px] font-semibold">
                    {stamp}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
