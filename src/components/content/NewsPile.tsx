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
 * Titre court, sans rien changer au texte : retire le préfixe d'agence (« Côte d'Ivoire-AIP/ »),
 * déjà indiqué par la source sous le titre.
 */
function shortTitle(raw: string): string {
  const t = raw.replace(/^\s*C[ôo]te d[’']Ivoire\s*-\s*AIP\s*\/\s*/i, "").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const TZ = "Africa/Abidjan";
const day = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", timeZone: TZ }).format(new Date(d));
const month = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: TZ }).format(new Date(d)).replace(".", "");

/**
 * Veille en registre : une ligne par information (date, titre court, source), qui se déplie sur
 * l'extrait, les cultures et le lien vers l'article d'origine. Différent des piles colorées du site.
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
    <ul
      className={`overflow-hidden rounded-[22px] border-[1.5px] border-ink bg-white text-ink shadow-[0_6px_0_#1d2417] ${className ?? ""}`}
    >
      {items.map((it) => {
        const kicker = it.category ? (kickers[it.category.slug] ?? it.category.name) : "Veille";
        const neuf = isNew(it);
        return (
          <li key={it.id} className="border-rule not-last:border-b">
            <details className="group">
              <summary className="flex min-h-[84px] cursor-pointer list-none items-center gap-3.5 px-4 py-3.5 hover:bg-sand sm:gap-5 sm:px-6 [&::-webkit-details-marker]:hidden">
                <time
                  dateTime={it.publishedAt}
                  className="flex w-12 shrink-0 flex-col items-center border-r-[1.5px] border-rule pr-3.5 leading-none sm:w-14"
                >
                  <span className="text-[26px] font-extrabold tracking-[-0.03em] text-accent-deep tabular-nums">
                    {day(it.publishedAt)}
                  </span>
                  <span className="mt-1 text-[12px] font-bold uppercase">{month(it.publishedAt)}</span>
                </time>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="line-clamp-2 text-[17px] leading-[1.2] font-extrabold tracking-[-0.015em] sm:text-[19px]">
                    {shortTitle(it.title)}
                  </span>
                  <span className="text-[13px] font-semibold text-ink-soft">
                    {neuf && <span className="mr-1.5 rounded bg-accent px-1.5 py-px text-ink">Nouveau</span>}
                    {it.source.split(" · ")[0]} · {kicker}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-ink transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.6}
                  >
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <div className="flex flex-col gap-3 border-t border-dashed border-rule bg-paper px-4 py-4 sm:pl-[104px] sm:pr-6">
                <p className="text-[15px] leading-snug font-semibold">{it.title}</p>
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
                  <p className="line-clamp-6 max-w-[70ch] text-[15px] leading-normal text-ink-soft">
                    {it.excerpt}
                  </p>
                )}
                <p className="text-[13px] font-semibold text-ink-soft">
                  {formatDate(it.publishedAt)} · {it.source}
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
            </details>
          </li>
        );
      })}
    </ul>
  );
}
