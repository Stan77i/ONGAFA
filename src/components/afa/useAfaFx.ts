"use client";

import { useEffect } from "react";

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/**
 * Effets, réappliqués à chaque changement de page. Le texte, les images et les icônes s'affichent
 * tout de suite (pas d'apparition en cascade ni d'icônes qui se dessinent, retirées le 2026-11-29) :
 *  - les chiffres marqués `data-count` comptent jusqu'à leur valeur (le HTML porte déjà la valeur finale) ;
 *  - les cartes `.afa-card` s'inclinent et reçoivent un reflet qui suit le pointeur ;
 *  - les pilules `[data-magnetic]` de 52 px et plus sont légèrement magnétiques.
 * Appliqué pour tous les visiteurs (décision T45).
 * N'écrit que des animations Web (WAAPI) et des propriétés CSS indépendantes (`rotate`, `translate`).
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

    // Cartes inclinables et pilules magnétiques.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const t = e.target as Element | null;
      const card = t?.closest?.<HTMLElement>(".afa-card");
      if (card) {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        card.style.rotate = `${(x * 2.4).toFixed(2)}deg`;
      }
      const pill = t?.closest?.<HTMLElement>("[data-magnetic]");
      if (pill && pill.offsetHeight >= 52) {
        const r = pill.getBoundingClientRect();
        pill.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1)}px`;
      }
    };
    const onOut = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const related = e.relatedTarget as Node | null;
      const card = t?.closest?.<HTMLElement>(".afa-card");
      if (card && !card.contains(related)) card.style.rotate = "";
      const pill = t?.closest?.<HTMLElement>("[data-magnetic]");
      if (pill && !pill.contains(related)) pill.style.translate = "";
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut);
    cleanups.push(() => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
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
