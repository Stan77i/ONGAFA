import { Factory, Sprout, UsersRound } from "lucide-react";
import { results } from "@/content/afa";
import { cn } from "@/lib/cn";
import { StatTile } from "./kit";
import { Declared } from "./ui";

/** Icône de chaque résultat, dans l'ordre de `results.items` (plantations, unités, coopératives). */
const ICONS = [Sprout, Factory, UsersRound] as const;
const LABELS = ["Plantations", "Transformation", "Coopératives"] as const;

/**
 * Résultats déclarés par l'ONG en tuiles de chiffres (T60) : libellé court et icône, valeur, détail.
 * `lead` : teinte de la première tuile (vert forêt sur fond clair, orange sur fond forêt).
 */
export function ResultStamps({
  lead = "accent",
  className,
  declaredClassName,
}: {
  lead?: "dark" | "accent";
  className?: string;
  declaredClassName?: string;
}) {
  return (
    <div className={cn("mt-[clamp(32px,4vw,56px)]", className)}>
      <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
        {results.items.map((r, i) => (
          <StatTile
            key={r.label}
            icon={ICONS[i] ?? Sprout}
            label={LABELS[i] ?? "Bilan"}
            value={r.value}
            note={r.label}
            tone={i === 0 ? lead : "card"}
          />
        ))}
      </div>
      <Declared className={cn("mt-3 text-[13px]", declaredClassName ?? "text-mint")} />
    </div>
  );
}
