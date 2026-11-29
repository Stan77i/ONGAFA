"use client";

import { useEffect, useMemo, useState } from "react";
import { markVeilleSeen, veilleSeenAt } from "@/lib/search/client";
import { NewsPile } from "@/components/content/NewsPile";
import type { NewsEntry, Option } from "@/lib/content/data";
import { cn } from "@/lib/cn";

const PAGE = 12;

function Pills({
  label,
  all,
  options,
  value,
  onChange,
  size = "md",
}: {
  label: string;
  all: string;
  options: Option[];
  value: string | null;
  onChange: (v: string | null) => void;
  size?: "md" | "sm";
}) {
  const items = [{ slug: null as string | null, name: all }, ...options];
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((it) => {
        const active = it.slug === value;
        return (
          <button
            key={it.slug ?? "tout"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(it.slug)}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-ink px-[18px] font-bold whitespace-nowrap transition-colors duration-200",
              size === "sm" ? "text-[14px]" : "text-[15px]",
              active ? "bg-ink text-sand" : "text-ink hover:bg-ink/8",
            )}
          >
            {it.name}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Veille filtrable dans le navigateur (site statique : les données sont intégrées à la page au moment
 * de la publication, rafraîchie automatiquement plusieurs fois par jour).
 * Porte aussi le titre de la section, pour placer les filtres par culture à côté.
 */
export function NewsExplorer({
  items,
  categories,
  crops,
  headingId,
}: {
  items: NewsEntry[];
  categories: Option[];
  crops: Option[];
  headingId: string;
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [crop, setCrop] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  // Filtres repliés par défaut : une ligne de résumé, le détail se déplie.
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  // Informations parues depuis la dernière visite de la veille (mémoire de ce navigateur).
  const [seenAt, setSeenAt] = useState<number | null>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setSeenAt(veilleSeenAt()));
    const t = window.setTimeout(markVeilleSeen, 2500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, []);

  const filtered = useMemo(
    () =>
      items.filter(
        (it) =>
          (!category || it.category?.slug === category) && (!crop || it.crops.some((c) => c.slug === crop)),
      ),
    [items, category, crop],
  );
  const reset = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };
  const cropLabel = crop
    ? (crops.find((c) => c.slug === crop)?.name ?? "Toutes les cultures")
    : "Toutes les cultures";
  const categoryLabel = category
    ? (categories.find((c) => c.slug === category)?.name ?? "Tous les thèmes")
    : "Tous les thèmes";
  const filteredOut = filtered.length === 0 && items.length > 0;

  return (
    <div>
      <div className="mb-[clamp(20px,2.5vw,32px)] flex max-w-[760px] flex-col gap-3.5">
        <p className="eyebrow text-accent-text">Information agricole</p>
        <h2 id={headingId} className="h-section">
          La veille du vivrier
        </h2>
      </div>
      {items.length > 0 && (crops.length > 0 || categories.length > 0) && (
        <div className="mb-6 rounded-[22px] border-[1.5px] border-ink bg-white text-ink">
          <button
            type="button"
            aria-expanded={filtresOuverts}
            aria-controls="filtres-veille"
            onClick={() => setFiltresOuverts(!filtresOuverts)}
            className="flex min-h-14 w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2.5 text-left"
          >
            <span className="text-[16px] font-extrabold">Filtrer</span>
            <span className="order-last basis-full text-[14px] font-semibold text-ink-soft sm:order-none sm:basis-auto sm:flex-1">
              {cropLabel} · {categoryLabel}
            </span>
            <span className="ml-auto text-[14px] font-semibold sm:ml-0">
              {filtered.length} information{filtered.length > 1 ? "s" : ""}
            </span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn("flex-none transition-transform duration-300", filtresOuverts && "rotate-180")}
            >
              <path
                d="M6 9l6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div
            className={cn(
              "rm-fast grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.85,.2,1)]",
              filtresOuverts ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div id="filtres-veille" className="overflow-hidden" inert={!filtresOuverts}>
              <div className="flex flex-col gap-4 border-t-[1.5px] border-rule px-5 pt-4 pb-5">
                {crops.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="text-[13px] font-semibold text-ink-soft">Culture</p>
                    <Pills
                      label="Filtrer par culture"
                      all="Toutes les cultures"
                      options={crops}
                      value={crop}
                      onChange={(v) => reset(() => setCrop(v))}
                    />
                  </div>
                )}
                {categories.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <p className="text-[13px] font-semibold text-ink-soft">Thème</p>
                    <Pills
                      size="sm"
                      label="Filtrer par thème"
                      all="Tous les thèmes"
                      options={categories}
                      value={category}
                      onChange={(v) => reset(() => setCategory(v))}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {filtered.length === 0
          ? "Aucune information"
          : `${filtered.length} information${filtered.length > 1 ? "s" : ""}`}
        {(category || crop) && " pour ces filtres"}
      </p>

      {filtered.length === 0 ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-[clamp(20px,3vw,40px)] rounded-[22px] border-[1.5px] border-dashed border-ink bg-white p-[clamp(24px,3vw,44px)]">
          <div className="flex flex-col gap-3">
            <span className="self-start rounded-lg bg-cream px-3.5 py-1.5 text-[13px] font-semibold">
              {cropLabel}
            </span>
            <h3 className="text-[clamp(24px,2.4vw,34px)] leading-[1.1] font-extrabold tracking-[-0.02em]">
              {filteredOut
                ? "Rien pour ces filtres pour le moment."
                : "Aucune information publiée pour le moment."}
            </h3>
            <p className="max-w-[52ch] text-[17px] leading-[1.55] text-ink-soft">
              {filteredOut
                ? "Essayez une autre culture ou un autre thème."
                : "Les premières informations apparaîtront ici dès leur publication, collectées toutes les deux heures auprès de l'AIP, du CNRA, de l'ANADER et de la presse ivoirienne."}
            </p>
            <span className="hand mt-1 text-[38px] text-pen">les nouvelles arrivent…</span>
          </div>
          <ul aria-hidden="true" className="flex flex-col gap-3">
            {[1, 0.6, 0.3].map((o) => (
              <li
                key={o}
                className="grid grid-cols-[56px_1fr] items-center gap-3.5 rounded-2xl bg-sand p-3.5"
                style={{ opacity: o }}
              >
                <span className="size-14 rounded-xl bg-cream" />
                <span className="flex flex-col gap-2">
                  <span className="h-3 w-4/5 rounded-md bg-rule" />
                  <span className="h-2.5 w-[55%] rounded-md bg-rule" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <NewsPile
          key={`${crop ?? ""}-${category ?? ""}`}
          items={filtered.slice(0, shown)}
          isNew={(it) => seenAt !== null && Date.parse(it.publishedAt) > seenAt}
        />
      )}
      {shown < filtered.length && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="inline-flex min-h-[52px] cursor-pointer items-center rounded-full border-[1.5px] border-ink px-[26px] font-bold hover:bg-ink hover:text-sand"
          >
            Voir plus d&apos;informations
          </button>
        </div>
      )}
    </div>
  );
}
