import regionsData from "@/data/ci-regions.json";
import { results } from "@/content/afa";
import { cn } from "@/lib/cn";

/** Bande de chiffres sous la carte : bilan déclaré et déploiement (aucun chiffre sans source). */
export function TerritoryStats({ className }: { className?: string }) {
  const total = regionsData.regions.length;
  const stats = [
    { v: results.items[0].value, l: "de manioc plantés", note: "bilan déclaré" },
    { v: "1 région", l: "implantée : le N'Zi", note: "depuis 2016" },
    { v: "1 région", l: "prochaine étape : la Nawa", note: "annoncée par AFA" },
    { v: `${total} régions`, l: "à couvrir progressivement", note: "selon geoBoundaries" },
  ];
  return (
    <div className={cn("px-[clamp(20px,4vw,64px)] py-[clamp(24px,3vw,40px)]", className)}>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="flex flex-col gap-1">
            <dt className="order-2 text-[15px] leading-snug">
              {s.l} <span className="block text-[12.5px] opacity-70">{s.note}</span>
            </dt>
            <dd className="order-1 text-[clamp(28px,3vw,40px)] leading-none font-extrabold tracking-[-0.03em]">
              {s.v}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-[13px] opacity-75">
        {results.period} · Source : {results.source}. Régions : geoBoundaries (CC BY 4.0).
      </p>
    </div>
  );
}
