"use client";

import { useEffect, useSyncExternalStore } from "react";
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
function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* navigation privée : le choix ne sera pas mémorisé */
  }
}

/** Transitions de couleur actives seulement après le premier rendu (jamais au chargement). */
function useThemeReady() {
  useEffect(() => {
    const id = requestAnimationFrame(() => document.documentElement.classList.add("theme-ready"));
    return () => cancelAnimationFrame(id);
  }, []);
}

let busy = false;

/**
 * Change de thème avec un voile « coucher / lever de soleil » qui s'ouvre depuis le bouton touché :
 * le thème est appliqué sous le voile à 700 ms, puis le voile s'efface (≈ 1,2 s en tout).
 * Sans voile si l'utilisateur limite les animations.
 */
function switchTheme(to: Theme, from?: HTMLElement | null) {
  if (busy || read() === to) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(to);
  busy = true;
  const night = to === "dark";
  const r = from?.getBoundingClientRect();
  const at = r ? `${Math.round(r.left + r.width / 2)}px ${Math.round(r.top + r.height / 2)}px` : "50% 0px";
  const big = innerWidth >= 1024;

  const veil = document.createElement("div");
  veil.className = "theme-veil";
  veil.dataset.to = to;
  veil.setAttribute("aria-hidden", "true");
  veil.style.clipPath = `circle(0px at ${at})`;
  if (night) {
    for (let i = 0; i < 40; i++) {
      const s = document.createElement("i");
      s.style.cssText = `left:${(i * 37) % 100}%;top:${(i * 53) % 78}%;width:${i % 4 ? 2 : 3}px;height:${i % 4 ? 2 : 3}px;animation-duration:${1.5 + (i % 5) * 0.4}s;animation-delay:${-(i % 7) * 0.4}s`;
      veil.appendChild(s);
    }
  }
  const box = document.createElement("div");
  box.className = "theme-veil-sky";
  const orb = document.createElement("span");
  orb.className = "theme-veil-orb";
  orb.style.width = orb.style.height = big ? "150px" : "110px";
  const word = document.createElement("span");
  word.className = "theme-veil-word";
  word.style.fontSize = big ? "76px" : "58px";
  word.textContent = night ? "Bonsoir." : "Bonjour.";
  box.append(orb, word);
  veil.appendChild(box);
  document.body.appendChild(veil);

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      veil.style.clipPath = `circle(150vmax at ${at})`;
      veil.dataset.stage = "1";
    }),
  );
  window.setTimeout(() => {
    apply(to);
    veil.dataset.stage = "2";
  }, 700);
  window.setTimeout(() => {
    veil.remove();
    busy = false;
  }, 1250);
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

/** Sélecteur jour / nuit (soleil, lune), à la manière d'un interrupteur segmenté. */
export function ThemeToggle({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  useThemeReady();
  const btn = (t: Theme, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={(e) => switchTheme(t, e.currentTarget)}
      aria-pressed={theme === t}
      aria-label={label}
      title={label}
      data-mode={t}
      className={cn(
        "grid size-9 cursor-pointer place-items-center rounded-full transition-[background-color,color,box-shadow] duration-300",
        theme === t
          ? onDark
            ? "bg-sand text-ink"
            : "bg-(--hfg) text-(--hbg)"
          : "opacity-70 hover:opacity-100",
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
        "theme-toggle flex items-center gap-0.5 rounded-full border-[1.5px] border-current p-[3px] transition-[border-color] duration-400",
        className,
      )}
    >
      {btn("light", "Mode jour", <Sun />)}
      {btn("dark", "Mode nuit", <Moon />)}
    </div>
  );
}

/** Bouton rond unique jour ⇄ nuit (en-tête de l'application mobile), icône en morphose. */
export function ThemeSwitch({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  useThemeReady();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={(e) => switchTheme(dark ? "light" : "dark", e.currentTarget)}
      aria-label={dark ? "Passer en mode jour" : "Passer en mode nuit"}
      title={dark ? "Mode jour" : "Mode nuit"}
      className={cn(
        "theme-switch relative grid size-11 flex-none cursor-pointer place-items-center rounded-full border-[1.5px] border-sand/45 text-sand",
        className,
      )}
    >
      <span className="theme-morph" data-on={!dark || undefined}>
        <Moon size={20} stroke />
      </span>
      <span className="theme-morph" data-on={dark || undefined} data-rev="">
        <Sun size={20} stroke />
      </span>
    </button>
  );
}
