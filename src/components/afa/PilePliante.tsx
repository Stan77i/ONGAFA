"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Pli = {
  id: string;
  /** Ancre de la carte (#ancre) : un lien vers elle l'ouvre. */
  ancre?: string;
  titre: string;
  /** Ligne courte sous le titre (facultative), visible même replié. */
  sous?: string;
  /** Pictogramme décoratif à droite (médaillon, icône). */
  visuel?: ReactNode;
  /** Ce qui se déplie. */
  contenu: ReactNode;
};

/** Teintes des cartes, dans l'ordre ; texte vérifié AA sur chaque fond. */
const TEINTES = [
  { bg: "#2c4520", fg: "#f7f2e8" }, // forêt
  { bg: "#8c4a2f", fg: "#f7f2e8" }, // latérite
  { bg: "#a9c98f", fg: "#1d2417" }, // feuille claire
  { bg: "#df8433", fg: "#1d2417" }, // orange
] as const;

/**
 * Pile pliante : cartes teintées qui se chevauchent, une seule ouverte à la fois. Toucher l'en-tête
 * d'une carte l'ouvre, toucher la carte ouverte la referme. Téléphone et ordinateur (en grand) : la page
 * reste courte, chaque bloc se déplie à la demande.
 */
export function PilePliante({
  plis,
  ouvertParDefaut = 0,
  titresLongs = false,
  className,
}: {
  plis: Pli[];
  ouvertParDefaut?: number | null;
  /** Titres de plusieurs lignes (articles) : taille stable, deux lignes au plus une fois replié. */
  titresLongs?: boolean;
  className?: string;
}) {
  const base = useId();
  const [ouvert, setOuvert] = useState<string | null>(
    ouvertParDefaut === null ? null : (plis[ouvertParDefaut]?.id ?? null),
  );

  // Lien vers l'ancre d'une carte (#mais…) : la carte s'ouvre.
  const ancres = plis.map((p) => `${p.ancre ?? ""}=${p.id}`).join("|");
  useEffect(() => {
    // Aucune carte n'a d'ancre : rien à suivre.
    if (!/(^|\|)[^|=]+=/.test(ancres)) return;
    const suivre = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const cible = h ? ancres.split("|").find((x) => x.startsWith(`${h}=`)) : undefined;
      if (cible) setOuvert(cible.slice(h.length + 1));
    };
    suivre();
    window.addEventListener("hashchange", suivre);
    return () => window.removeEventListener("hashchange", suivre);
  }, [ancres]);

  return (
    <ol className={cn("rm-fast flex flex-col", className)}>
      {plis.map((p, i) => {
        const t = TEINTES[i % TEINTES.length];
        const ouv = ouvert === p.id;
        const panneau = `${base}-${p.id}`;
        return (
          <li
            key={p.id}
            id={p.ancre}
            data-spot
            className={cn(
              "scroll-mt-24",
              "relative rounded-[26px] shadow-[0_-10px_26px_-16px_rgba(11,15,8,.45)] lg:rounded-[34px]",
              i > 0 && "-mt-[24px] pt-[24px] lg:-mt-[30px] lg:pt-[30px]",
            )}
            style={{ zIndex: plis.length - i, backgroundColor: t.bg, color: t.fg }}
          >
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={ouv}
                aria-controls={panneau}
                onClick={() => setOuvert(ouv ? null : p.id)}
                className={cn(
                  "flex min-h-[72px] w-full cursor-pointer items-center gap-3.5 px-[18px] text-left transition-[padding] duration-500 ease-[cubic-bezier(.2,.85,.2,1)] lg:min-h-[104px] lg:gap-6 lg:px-10",
                  ouv ? "pt-5 pb-3 lg:pt-8 lg:pb-4" : "py-3.5 lg:py-5",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-10 flex-none place-items-center rounded-full text-[15px] font-extrabold tabular-nums transition-colors duration-500 lg:size-14 lg:text-[19px]",
                    ouv ? "bg-sand text-ink" : "bg-ink text-sand",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "font-extrabold tracking-[-0.02em] transition-[font-size] duration-500",
                      titresLongs
                        ? cn(
                            "text-[18px] leading-[1.2] text-balance lg:text-[24px]",
                            ouv ? "lg:text-[28px]" : "line-clamp-2",
                          )
                        : ouv
                          ? "text-[26px] leading-[1.05] lg:text-[44px]"
                          : "text-[19px] leading-[1.15] lg:text-[28px]",
                    )}
                  >
                    {p.titre}
                  </span>
                  {p.sous && (
                    <span className="mt-0.5 text-[14px] leading-snug font-semibold lg:text-[16px]">
                      {p.sous}
                    </span>
                  )}
                </span>
                {p.visuel && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid flex-none place-items-center transition-transform duration-500 ease-[cubic-bezier(.2,.85,.2,1)]",
                      ouv && "scale-[1.15]",
                    )}
                  >
                    {p.visuel}
                  </span>
                )}
              </button>
            </h3>
            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.85,.2,1)]",
                ouv ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div id={panneau} className="overflow-hidden" inert={!ouv}>
                <div className="px-[18px] pt-1 pb-6 lg:pr-10 lg:pb-10 lg:pl-[120px]">{p.contenu}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
