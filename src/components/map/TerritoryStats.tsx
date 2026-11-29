import { Flag, MapPin, Map as MapIcon, Sprout } from "lucide-react";
import regionsData from "@/data/ci-regions.json";
import { StatTile } from "@/components/afa/kit";
import { results } from "@/content/afa";
import { cn } from "@/lib/cn";

/**
 * Chiffres sous la carte en tuiles (T60) : bilan déclaré et déploiement (aucun chiffre sans source).
 * Vert forêt pour le bilan, orange pour la prochaine étape, le reste en surfaces calmes.
 */
export function TerritoryStats({ className }: { className?: string }) {
  const total = regionsData.regions.length;
  return (
    <div className={cn("px-[clamp(20px,4vw,64px)] py-[clamp(20px,3vw,36px)]", className)}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatTile
          tone="dark"
          icon={Sprout}
          label="Manioc planté"
          value={results.items[0].value}
          note="bilan déclaré"
        />
        <StatTile icon={MapPin} label="Implantée" value="1 région" note="le N'Zi, depuis 2016" />
        <StatTile
          tone="accent"
          icon={Flag}
          label="Prochaine étape"
          value="1 région"
          note="la Nawa, annoncée par AFA"
        />
        <StatTile
          icon={MapIcon}
          label="À couvrir"
          value={`${total} régions`}
          note="progressivement, selon geoBoundaries"
        />
      </div>
      <p className="mt-3 text-[13px] opacity-75">
        {results.period} · Source : {results.source}. Régions : geoBoundaries (CC BY 4.0).
      </p>
    </div>
  );
}
