"use client";

import { useState } from "react";
import { AfaIcon, type AfaIconName } from "@/components/afa/icons";
import { cn } from "@/lib/cn";

type Profile = { icon: AfaIconName; label: string; text: string };

/** Les profils, rangés le long de la filière : du champ jusqu'au marché, puis ceux qui l'accompagnent. */
const groups: { title: string; profiles: Profile[] }[] = [
  {
    title: "Au champ",
    profiles: [
      {
        icon: "manioc",
        label: "Productrice ou producteur",
        text: "Manioc, maïs ou autres cultures vivrières.",
      },
      { icon: "coop", label: "Coopérative", text: "Groupement de producteurs ou de productrices." },
      { icon: "jeunes", label: "Jeune", text: "Formation et insertion dans la filière." },
    ],
  },
  {
    title: "De la récolte au marché",
    profiles: [
      {
        icon: "transfo",
        label: "Transformatrice ou transformateur",
        text: "Attiéké, gari, placali, farine, amidon…",
      },
      { icon: "logistique", label: "Transporteur", text: "Collecte, transport et conservation." },
      { icon: "commerce", label: "Commerçante", text: "Commercialisation des produits vivriers et dérivés." },
    ],
  },
  {
    title: "Acheter et accompagner",
    profiles: [
      { icon: "acheteur", label: "Acheteur", text: "Grossiste, centrale d'achat, entreprise." },
      {
        icon: "partenaire",
        label: "Partenaire ou institution",
        text: "Organisation, collectivité, structure d'encadrement.",
      },
    ],
  },
];

/**
 * Choix du profil (version statique, avant l'ouverture des inscriptions en ligne) :
 * le choix est confirmé par un message ; aucune donnée n'est envoyée ni enregistrée.
 * Sur téléphone, chaque groupe se plie et se déplie ; sur ordinateur, tout reste affiché.
 */
export function ProfilePicker() {
  const [sel, setSel] = useState<string | null>(null);
  /** Sur téléphone, le premier groupe est ouvert ; plusieurs peuvent l'être à la fois. */
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (i: number) =>
    setOpen((o) => {
      const n = new Set(o);
      if (!n.delete(i)) n.add(i);
      return n;
    });
  return (
    <>
      <div className="grid items-start gap-[clamp(24px,3vw,32px)] lg:grid-cols-3">
        {groups.map((g, gi) => (
          <section key={g.title} aria-label={g.title}>
            {/* Ordinateur : titre fixe, liste toujours visible. */}
            <h3 className="mb-3 flex items-baseline gap-3 px-1 app:hidden">
              <GroupTitle n={gi + 1} title={g.title} />
              <span aria-hidden className="h-px flex-1 self-center bg-current opacity-20" />
            </h3>
            {/* Téléphone : le titre plie et déplie son groupe. */}
            <h3 className="hidden app:block">
              <button
                type="button"
                aria-expanded={open.has(gi)}
                aria-controls={`grp-${gi}`}
                onClick={() => toggle(gi)}
                className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-1 text-left"
              >
                <GroupTitle n={gi + 1} title={g.title} />
                <span className="ml-auto text-[13px] font-semibold whitespace-nowrap opacity-75">
                  {g.profiles.some((p) => p.label === sel) ? "1 choisi" : `${g.profiles.length} profils`}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-current transition-transform duration-300",
                    open.has(gi) && "rotate-180",
                  )}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.6}
                  >
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={`grp-${gi}`}
              className={cn(
                "app:grid app:transition-[grid-template-rows,visibility] app:duration-300 app:ease-out motion-reduce:transition-none",
                open.has(gi) ? "app:grid-rows-[1fr]" : "app:invisible app:grid-rows-[0fr]",
              )}
            >
              <div className="app:min-h-0 app:overflow-hidden app:pt-2 app:pb-2">
                <ul className="overflow-hidden rounded-[22px] border-[1.5px] border-ink bg-white text-ink shadow-[0_6px_0_#1d2417]">
                  {g.profiles.map((p) => {
                    const on = sel === p.label;
                    return (
                      <li key={p.label} className="border-ink/12 not-last:border-b">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => setSel(on ? null : p.label)}
                          className={cn(
                            "flex min-h-[76px] w-full cursor-pointer items-center gap-4 px-4 py-3.5 text-left transition-colors duration-200 sm:px-5",
                            on ? "bg-accent" : "hover:bg-sand",
                          )}
                        >
                          <span className="grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-sand">
                            <AfaIcon name={p.icon} size={30} />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-[17px] leading-tight font-extrabold tracking-[-0.01em]">
                              {p.label}
                            </span>
                            <span
                              className={cn("text-[14.5px] leading-snug", on ? "text-ink" : "text-ink-soft")}
                            >
                              {p.text}
                            </span>
                          </span>
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-ink transition-colors",
                              on ? "bg-ink text-white" : "bg-white",
                            )}
                          >
                            {on && (
                              <svg
                                viewBox="0 0 16 16"
                                className="size-3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2.5}
                              >
                                <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>
      <div className="on-dark mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-forest px-7 py-[22px] text-sand">
        <p aria-live="polite" className="flex-[1_1_380px] text-[17px] leading-[1.45] sm:text-[18px]">
          {sel === null
            ? "Choisissez votre profil ci-dessus. L'inscription en ligne ouvre bientôt sur cette page."
            : `${sel} : votre place est dans le réseau AFA. L'inscription en ligne ouvre bientôt sur cette page.`}
        </p>
        <span className="hand text-[38px] text-mint">à très vite !</span>
      </div>
    </>
  );
}

function GroupTitle({ n, title }: { n: number; title: string }) {
  return (
    <>
      <span className="text-[15px] font-extrabold text-accent-text tabular-nums">0{n}</span>
      <span className="min-w-0 text-[17px] leading-tight font-extrabold tracking-[-0.01em]">{title}</span>
    </>
  );
}
