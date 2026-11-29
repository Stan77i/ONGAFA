import { results } from "@/content/afa";
import { Declared } from "./ui";

/**
 * Résultats déclarés par l'ONG (Manioc, panneau forêt), compilés dans un seul « tampon » :
 * trois lignes sur téléphone, trois colonnes sur ordinateur.
 */
export function ResultStamps() {
  return (
    <>
      <div className="relative mt-[clamp(40px,5vw,64px)] -rotate-[0.6deg] rounded-[18px] border-[2.5px] border-accent app:mt-9">
        <span className="absolute -top-[11px] left-[18px] bg-forest px-2 text-[11px] font-semibold text-mint">
          Déclaré · ONG AFA
        </span>
        <dl className="grid divide-y-[1.5px] divide-dashed divide-accent/60 md:grid-cols-3 md:divide-x-[1.5px] md:divide-y-0">
          {results.items.map((r) => (
            <div key={r.label} className="flex flex-col gap-1 px-5 py-4 md:px-6 md:py-6">
              <dt className="order-2 text-[15px] leading-[1.35] md:text-[17px]">{r.label}</dt>
              <dd className="order-1 font-ink text-[28px] leading-[1.05] text-accent md:text-[clamp(30px,3vw,46px)]">
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <Declared className="mt-[18px] text-[14px] text-mint app:text-[13px]" />
    </>
  );
}
