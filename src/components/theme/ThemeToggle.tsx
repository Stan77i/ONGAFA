"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

type Theme = "light" | "dark";
const KEY = "afa:theme";

function read(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
/** Applique le thème immédiatement, sans animation. */
function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* navigation privée : le choix ne sera pas mémorisé */
  }
}

const Sun = ({ size = 16, stroke = false }: { size?: number; stroke?: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke ? 2.2 : 2}
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4.5" fill={stroke ? "none" : "currentColor"} />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
  </svg>
);
const Moon = ({ size = 16, stroke = false }: { size?: number; stroke?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"
      fill={stroke ? "none" : "currentColor"}
      stroke={stroke ? "currentColor" : "none"}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/* ───────── Mode flou ─────────
   `html[data-flou="off"]` coupe le flou au défilement et la mise en avant (globals.css, Spotlight). */
const FLOU_KEY = "afa:flou";
function readFlou() {
  return document.documentElement.dataset.flou !== "off";
}
function subscribeFlou(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-flou"] });
  return () => mo.disconnect();
}
function applyFlou(on: boolean) {
  if (on) delete document.documentElement.dataset.flou;
  else document.documentElement.dataset.flou = "off";
  try {
    localStorage.setItem(FLOU_KEY, on ? "on" : "off");
  } catch {
    /* navigation privée : le choix ne sera pas mémorisé */
  }
}
const useFlou = () => useSyncExternalStore(subscribeFlou, readFlou, () => true);

/** Viseur net : effet coupé. */
const Net = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="3.6" fill="currentColor" />
  </svg>
);
/** Point qui se diffuse : effet actif. */
const Flou = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <circle cx="12" cy="12" r="3" />
    {[
      [12, 5],
      [12, 19],
      [5, 12],
      [19, 12],
    ].map(([x, y]) => (
      <circle key={`a${x}${y}`} cx={x} cy={y} r="1.7" opacity=".75" />
    ))}
    {[
      [7, 7],
      [17, 7],
      [7, 17],
      [17, 17],
    ].map(([x, y]) => (
      <circle key={`b${x}${y}`} cx={x} cy={y} r="1.2" opacity=".5" />
    ))}
    {[
      [12, 1.6],
      [12, 22.4],
      [1.6, 12],
      [22.4, 12],
    ].map(([x, y]) => (
      <circle key={`c${x}${y}`} cx={x} cy={y} r=".8" opacity=".35" />
    ))}
  </svg>
);

/** Interrupteur segmenté net / flou (menu), jumeau du sélecteur jour / nuit. */
export function FlouToggle({ className }: { className?: string }) {
  const on = useFlou();
  const btn = (v: boolean, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => applyFlou(v)}
      aria-pressed={on === v}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-full",
        on === v ? "bg-sand text-ink" : "opacity-70 hover:opacity-100",
      )}
    >
      {icon}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Mode flou"
      className={cn(
        "flex items-center gap-0.5 rounded-full border-[1.5px] border-current p-[3px]",
        className,
      )}
    >
      {btn(false, "Flou coupé", <Net />)}
      {btn(true, "Flou actif", <Flou />)}
    </div>
  );
}

/**
 * Sélecteur jour / nuit (soleil, lune), à la manière d'un interrupteur segmenté.
 * `withFlou` (en-tête ordinateur) : ajoute derrière un trait fin le bouton net ⇄ flou, dans la même pastille.
 */
export function ThemeToggle({
  className,
  onDark = false,
  withFlou = false,
}: {
  className?: string;
  onDark?: boolean;
  withFlou?: boolean;
}) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  const flou = useFlou();
  const on = onDark ? "bg-sand text-ink" : "bg-(--hfg) text-(--hbg)";
  const btn = (t: Theme, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => apply(t)}
      aria-pressed={theme === t}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-full",
        theme === t ? on : "opacity-70 hover:opacity-100",
      )}
    >
      {icon}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Thème d'affichage"
      className={cn(
        "flex items-center gap-0.5 rounded-full border-[1.5px] border-current p-[3px]",
        className,
      )}
    >
      {btn("light", "Mode jour", <Sun />)}
      {btn("dark", "Mode nuit", <Moon />)}
      {withFlou && (
        <>
          <span aria-hidden="true" className="mx-1 h-[22px] w-[1.5px] bg-current opacity-35" />
          <button
            type="button"
            onClick={() => applyFlou(!flou)}
            aria-pressed={flou}
            aria-label="Mode flou"
            title={flou ? "Mode flou : actif" : "Mode flou : coupé"}
            className={cn(
              "grid size-9 cursor-pointer place-items-center rounded-full",
              flou ? on : "opacity-70 hover:opacity-100",
            )}
          >
            {flou ? <Flou /> : <Net />}
          </button>
        </>
      )}
    </div>
  );
}

/** Bouton rond unique jour ⇄ nuit (en-tête de l'application mobile). */
export function ThemeSwitch({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => apply(dark ? "light" : "dark")}
      aria-label={dark ? "Passer en mode jour" : "Passer en mode nuit"}
      title={dark ? "Mode jour" : "Mode nuit"}
      className={cn(
        "grid size-11 flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-sand/45 text-sand",
        className,
      )}
    >
      {dark ? <Sun size={20} stroke /> : <Moon size={20} stroke />}
    </button>
  );
}
