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

/**
 * Pile pliante : cartes claires qui se chevauchent (surfaces calmes, T60), une seule ouverte à la
 * fois, en vert forêt avec son numéro orange. Toucher l'en-tête d'une carte l'ouvre, toucher la carte
 * ouverte la referme. Téléphone et ordinateur (en grand) : la page reste courte, chaque bloc se déplie
 * à la demande.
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
        const ouv = ouvert === p.id;
        const panneau = `${base}-${p.id}`;
        return (
          <li
            key={p.id}
            id={p.ancre}
            className={cn(
              "scroll-mt-24 relative rounded-[24px] transition-colors duration-500 lg:rounded-[30px]",
              ouv
                ? "on-dark bg-forest text-sand shadow-[0_-12px_30px_-18px_rgba(11,15,8,.55)]"
                : "surface shadow-[0_-10px_24px_-18px_rgba(29,36,23,.35)]",
              i > 0 && "-mt-[24px] pt-[24px] lg:-mt-[30px] lg:pt-[30px]",
            )}
            style={{ zIndex: plis.length - i }}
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
                    ouv ? "bg-accent text-ink" : "fill-soft",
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
