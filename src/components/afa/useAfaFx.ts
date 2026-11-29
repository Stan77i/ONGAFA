"use client";

import { useEffect } from "react";

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/**
 * Effets, réappliqués à chaque changement de page. Le texte, les images et les icônes s'affichent
 * tout de suite (pas d'apparition en cascade ni d'icônes qui se dessinent, retirées le 2026-11-29) :
 *  - les chiffres marqués `data-count` comptent jusqu'à leur valeur (le HTML porte déjà la valeur finale) ;
 *  - rien ne suit la souris (cartes inclinables et pilules magnétiques retirées le 2026-11-29).
 * Appliqué pour tous les visiteurs (décision T45).
 */
export function useAfaFx(pathname: string) {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const cleanups: Array<() => void> = [];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          const count = (el as HTMLElement).dataset?.count;
          if (count) countUp(el, Number(count), el.dataset.unit ?? "");
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    cleanups.push(() => io.disconnect());

    const below = (el: Element) => el.getBoundingClientRect().top >= window.innerHeight * 0.92;

    // Compteurs (chiffres vérifiés uniquement, marqués dans le code).
    main.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      if (below(el)) io.observe(el);
    });

    return () => cleanups.forEach((c) => c());
  }, [pathname]);
}

function countUp(el: HTMLElement, n: number, unit: string) {
  const node = [...el.childNodes].find((c) => c.nodeType === Node.TEXT_NODE);
  if (!node) return;
  const t0 = performance.now();
  const D = 1400;
  const label = (v: number) => `${fmt(v)}${unit ? ` ${unit}` : ""}`;
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / D);
    if (node.isConnected) node.textContent = label(Math.round(n * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
    else node.textContent = label(n);
  };
  requestAnimationFrame(step);
}
