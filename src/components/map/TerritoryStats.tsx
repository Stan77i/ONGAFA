import regionsData from "@/data/ci-regions.json";
import { results } from "@/content/afa";
import { cn } from "@/lib/cn";

/**
 * Chiffres du territoire : bilan déclaré et déploiement (aucun chiffre sans source).
 * `compact` : version du panneau pliant de la carte plein écran (/carte).
 */
export function TerritoryStats({ className, compact = false }: { className?: string; compact?: boolean }) {
  const total = regionsData.regions.length;
  const stats = [
    { v: results.items[0].value, l: "de manioc plantés", note: "bilan déclaré" },
    { v: "1 région", l: "implantée : le N'Zi", note: "depuis 2016" },
    { v: "1 région", l: "en cours : la Nawa", note: "annoncée par AFA" },
    { v: `${total} régions`, l: "à couvrir progressivement", note: "selon geoBoundaries" },
  ];
  return (
    <div className={cn(!compact && "px-[clamp(20px,4vw,64px)] py-[clamp(24px,3vw,40px)]", className)}>
      <dl className={cn("grid grid-cols-2", compact ? "gap-x-4 gap-y-4" : "gap-x-6 gap-y-6 lg:grid-cols-4")}>
        {stats.map((s) => (
          <div key={s.l} className="flex flex-col gap-1">
            <dt className={cn("order-2 leading-snug", compact ? "text-[14px]" : "text-[15px]")}>
              {s.l} <span className="block text-[12.5px] opacity-70">{s.note}</span>
            </dt>
            <dd
              className={cn(
                "order-1 leading-none font-extrabold tracking-[-0.03em]",
                compact ? "text-[24px]" : "text-[clamp(28px,3vw,40px)]",
              )}
            >
              {s.v}
            </dd>
          </div>
        ))}
      </dl>
      <p className={cn("text-[13px] opacity-75", compact ? "mt-4" : "mt-5")}>
        {results.period} · Source : {results.source}. Régions : geoBoundaries (CC BY 4.0).
      </p>
    </div>
  );
}
