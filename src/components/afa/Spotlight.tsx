"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const DIM = "spot-dim";
const ON = "spot-on";
const PATH = "spot-path";

/**
 * Mise en avant : quand on ouvre ou choisit un élément d'un bloc marqué `data-spot` (carte pliante,
 * dossier, onglet, alerte, point d'une photo), ce bloc reste net et tout le reste de la page se floute,
 * comme une notification qu'on ouvre. Pur habillage visuel : le contenu flouté reste lisible par les
 * lecteurs d'écran et au clavier.
 *
 * Fin de la mise en avant : bloc refermé, toucher à côté (ce toucher ne déclenche rien d'autre),
 * Échap, défilement de plus de 120 px, changement de page.
 */
export function Spotlight() {
  const pathname = usePathname();

  useEffect(() => {
    let cur: HTMLElement | null = null;
    let y0 = 0;
    let t0 = 0;
    let swallow = 0;

    const off = () => {
      if (!cur) return;
      document.querySelectorAll(`.${DIM}, .${PATH}`).forEach((n) => n.classList.remove(DIM, PATH));
      cur.classList.remove(ON);
      document.documentElement.removeAttribute("data-spot-mode");
      cur = null;
    };

    const on = (el: HTMLElement) => {
      // Mode flou coupé (menu) : pas de mise en avant.
      if (document.documentElement.dataset.flou === "off") return off();
      if (cur === el) return;
      off();
      cur = el;
      el.classList.add(ON);
      // Tout ce qui n'est pas sur le chemin du bloc jusqu'à <body> passe au flou.
      for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
        const parent: HTMLElement | null = n.parentElement;
        if (!parent) break;
        if (n !== el) n.classList.add(PATH);
        for (const sib of parent.children) {
          if (sib === n || !(sib instanceof HTMLElement)) continue;
          if (/^(SCRIPT|STYLE|TEMPLATE|LINK|META)$/.test(sib.tagName)) continue;
          sib.classList.add(DIM);
        }
      }
      document.documentElement.setAttribute("data-spot-mode", "");
      y0 = window.scrollY;
      t0 = performance.now();
    };

    const onClick = (e: MouseEvent) => {
      // Toucher à côté pendant la mise en avant : il referme seulement.
      if (swallow && performance.now() - swallow < 600) {
        swallow = 0;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const t = e.target as HTMLElement | null;
      const box = t?.closest<HTMLElement>("[data-spot]");
      const ctl = t?.closest<HTMLElement>("button, [role='tab'], [role='button']");
      if (!box || !ctl || !box.contains(ctl)) return;
      // Après la mise à jour de React : ouvert, choisi ou refermé ?
      requestAnimationFrame(() => {
        if (!box.isConnected) return;
        if (ctl.getAttribute("aria-expanded") === "false") {
          if (cur === box || cur?.contains(box)) off();
          return;
        }
        on(box);
      });
    };

    const onDown = (e: PointerEvent) => {
      if (!cur) return;
      if (cur.contains(e.target as Node)) return;
      off();
      swallow = performance.now();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") off();
    };

    const onScroll = () => {
      if (!cur) return;
      // Un bloc qui s'ouvre peut déplacer la page : on laisse 0,7 s avant de compter.
      if (performance.now() - t0 < 700) {
        y0 = window.scrollY;
        return;
      }
      if (Math.abs(window.scrollY - y0) > 120) off();
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      off();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
