"use client";

import { useSyncExternalStore } from "react";

/** Mode application : même règle que la variante CSS `app:` (globals.css). */
const QUERY = "(max-width: 63.99rem)";

export function isAppMode() {
  return document.documentElement.dataset.device === "mobile" && matchMedia(QUERY).matches;
}

export function isStandalone() {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIos() {
  const n = navigator;
  return /iPhone|iPad|iPod/.test(n.userAgent) || (n.maxTouchPoints > 1 && /Macintosh/.test(n.userAgent));
}

function subscribe(cb: () => void) {
  const mq = matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useAppMode() {
  return useSyncExternalStore(subscribe, isAppMode, () => false);
}

/** Événements internes : fin de la présentation, demande d'installation (menu). */
export const INTRO_DONE = "afa:intro-done";
export const OPEN_INSTALL = "afa:install";

export const store = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};
