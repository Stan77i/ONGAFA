"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useAfaFx } from "./useAfaFx";

/**
 * Habillage commun à toutes les pages : bouton « Revenir en haut » et compteurs (useAfaFx).
 * Pas de barre de navigation flottante ni de barre de progression : l'en-tête reste en haut de page
 * et ne se pose jamais sur le contenu (audit unslop du 2026-11-29).
 */
export function AfaChrome() {
  const pathname = usePathname() ?? "";
  const [top, setTop] = useState(false);

  useAfaFx(pathname);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setTop(window.scrollY > window.innerHeight * 1.5));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <button
      type="button"
      aria-label="Revenir en haut"
      tabIndex={top ? 0 : -1}
      aria-hidden={!top}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "fixed right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] grid size-12 cursor-pointer place-items-center rounded-full border-[1.5px] border-ink bg-sand text-ink transition-opacity duration-300 hover:bg-white lg:right-5 lg:bottom-5 app:hidden",
        top ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true">
        <path
          d="M9 20V2M2 9l7-7 7 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
