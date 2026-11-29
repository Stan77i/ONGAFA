import { PilePliante } from "@/components/afa/PilePliante";
import type { NewsEntry } from "@/lib/content/data";
import { formatDate } from "@/lib/format";

/** Mot d'appel de la fiche, par thème (repli : nom du thème). */
const kickers: Record<string, string> = {
  actualites: "Actualité",
  recherche: "Recherche",
  terrain: "Terrain",
  marches: "Marchés",
  opportunites: "Opportunité",
  afa: "AFA",
};

/**
 * Veille en pile pliante : chaque information se replie sur son titre (source et date visibles) et se
 * déplie sur une fiche papier : thème, cultures, extrait court, lien vers l'article d'origine.
 */
export function NewsPile({
  items,
  isNew = () => false,
  className,
}: {
  items: NewsEntry[];
  isNew?: (item: NewsEntry) => boolean;
  className?: string;
}) {
  return (
    <PilePliante
      titresLongs
      className={className}
      plis={items.map((it) => {
        const kicker = it.category ? (kickers[it.category.slug] ?? it.category.name) : "Veille";
        return {
          id: it.id,
          titre: it.title,
          sous: `${isNew(it) ? "Nouveau · " : ""}${it.source} · ${formatDate(it.publishedAt)}`,
          contenu: (
            <div className="flex flex-col gap-3 rounded-[4px] border-2 border-ink bg-paper p-4 text-ink shadow-[5px_5px_0_-1px_#fbf7ee,5px_5px_0_1px_#1d2417] lg:p-6">
              <p className="self-start bg-ink px-2.5 pt-1 pb-0.5 text-[13px] font-black tracking-[-0.01em] text-paper uppercase">
                {kicker}
              </p>
              {it.crops.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Cultures">
                  {it.crops.map((c) => (
                    <li
                      key={c.slug}
                      className="rounded-lg border-[1.5px] border-afa px-3 py-0.5 text-[12px] font-bold text-afa"
                    >
                      {c.name}
                    </li>
                  ))}
                </ul>
              )}
              {it.excerpt && (
                <p className="line-clamp-6 max-w-[70ch] text-[15px] leading-normal lg:text-[16px]">
                  {it.excerpt}
                </p>
              )}
              <p className="text-[13px] font-semibold text-ink-soft">
                <time dateTime={it.publishedAt}>{formatDate(it.publishedAt)}</time> · {it.source}
              </p>
              <a
                href={it.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold underline decoration-leaf decoration-2 underline-offset-4"
              >
                Lire l&apos;article sur {it.source.split(" · ")[0]} <span aria-hidden="true">{"↗︎"}</span>
                <span className="sr-only"> (ouvre le site de la source dans un nouvel onglet)</span>
              </a>
            </div>
          ),
        };
      })}
    />
  );
}
