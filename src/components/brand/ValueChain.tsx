import { cn } from "@/lib/cn";

/** Les étapes de la filière, dans l'ordre défini par l'ONG AFA. */
/**
 * Étapes de la chaîne de valeur. `text` : rédigé à partir de src/content/afa.ts (à faire valider par l'ONG).
 * `short` / `sub` : libellé coupé pour la roue ; `tag` et `img` : cartes de l'éventail (Manioc).
 */
export const VALUE_CHAIN_STEPS = [
  {
    key: "production",
    label: "Production",
    short: "Production",
    tag: "Champ",
    img: "manioc-detoure.webp",
    text: "Planter et cultiver le manioc. AFA déclare 4 000 ha de plantations réalisées depuis 2016.",
  },
  {
    key: "collecte",
    label: "Collecte",
    short: "Collecte",
    tag: "Coopératives",
    img: "camion-detoure.webp",
    text: "Rassembler les récoltes avec les coopératives, structurées et accompagnées dans une dizaine de sous-préfectures du N'Zi.",
  },
  {
    key: "transformation",
    label: "Transformation",
    short: "Transformation",
    tag: "Unités",
    text: "Transformer les racines en produits finis : une demi-dizaine d'unités de transformation construites.",
  },
  {
    key: "valorisation",
    label: "Valorisation",
    short: "Valorisation",
    tag: "Dérivés",
    text: "Tirer parti de toute la plante : alimentation, pharmacie, cosmétique, feuilles, épluchures et tiges.",
  },
  {
    key: "commercialisation",
    label: "Commercialisation",
    short: "Commercialisation",
    tag: "Marchés",
    img: "femme-detoure.webp",
    text: "Soutenir une structure d'achat et de distribution, et la bancarisation des commerçantes et des productrices.",
  },
  {
    key: "debouches",
    label: "Débouchés",
    short: "Débouchés",
    tag: "Export",
    text: "Approvisionner les marchés régional et international, avec des centrales d'achat en Côte d'Ivoire et à l'étranger.",
  },
  {
    key: "autonomisation",
    label: "Autonomisation des producteurs",
    short: "Autonomisation",
    sub: "des producteurs",
    tag: "Le but",
    img: "femmes-groupe.webp",
    text: "Que la valeur créée par le manioc profite d'abord aux productrices et aux producteurs, aux femmes et aux jeunes.",
  },
] as const satisfies readonly {
  key: string;
  label: string;
  short: string;
  sub?: string;
  tag: string;
  img?: string;
  text: string;
}[];

export type ValueChainStepDef = (typeof VALUE_CHAIN_STEPS)[number];
export const stepImg = (s: ValueChainStepDef) => ("img" in s ? s.img : undefined);
export const stepSub = (s: ValueChainStepDef) => ("sub" in s ? s.sub : undefined);

export type ValueChainStep = (typeof VALUE_CHAIN_STEPS)[number]["key"];

/**
 * Ruban de la chaîne de valeur : fil visuel récurrent de l'identité AFA.
 * Vertical sur mobile (lisible), horizontal à partir de la tablette.
 */
export function ValueChain({
  current,
  className,
  variant = "light",
}: {
  current?: ValueChainStep;
  className?: string;
  /** `dark` : version des panneaux forêt (refonte), cercles numérotés et fil pointillé menthe. */
  variant?: "light" | "dark";
}) {
  if (variant === "dark") return <ValueChainDark className={className} />;
  return (
    <ol
      className={cn("grid gap-0 md:grid-flow-col md:auto-cols-fr", className)}
      aria-label="Chaîne de valeur"
    >
      {VALUE_CHAIN_STEPS.map((step, i) => {
        const active = step.key === current;
        const last = i === VALUE_CHAIN_STEPS.length - 1;
        return (
          <li
            key={step.key}
            aria-current={active ? "step" : undefined}
            className="relative flex items-center gap-3 py-2 md:flex-col md:items-start md:py-0 md:pr-3"
          >
            {/* Liaison entre les étapes */}
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-10 bottom-0 left-[1.1rem] w-0.5 bg-leaf/40 md:top-[1.1rem] md:right-0 md:bottom-auto md:left-10 md:h-0.5 md:w-auto"
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 font-display text-base font-semibold",
                active ? "border-forest bg-accent text-ink" : "border-afa bg-white text-afa",
              )}
            >
              {i + 1}
            </span>
            <span
              className={cn(
                "text-base font-semibold md:mt-2 md:text-meta",
                active ? "text-ink" : "text-forest",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Chaîne de valeur sur fond forêt : la dernière étape (l'autonomisation, le but) est orange.
 * Verticale jusqu'à 1280 px (les libellés restent entiers), horizontale au-delà.
 */
function ValueChainDark({ className }: { className?: string }) {
  return (
    <ol
      aria-label="Chaîne de valeur"
      className={cn("m-0 grid list-none gap-0 p-0 xl:grid-cols-7 xl:gap-y-7", className)}
    >
      {VALUE_CHAIN_STEPS.map((step, i) => {
        const last = i === VALUE_CHAIN_STEPS.length - 1;
        return (
          <li
            key={step.key}
            className="relative flex items-center gap-4 pb-4 xl:flex-col xl:items-start xl:gap-3.5 xl:pr-3 xl:pb-0"
          >
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-12 bottom-0 left-[23px] border-l-2 border-dashed border-mint/60 xl:top-[27px] xl:right-1 xl:bottom-auto xl:left-16 xl:border-t-2 xl:border-l-0"
              />
            )}
            <span
              className={cn(
                "relative grid size-12 flex-none place-items-center rounded-full border-2 text-[17px] font-extrabold xl:size-14 xl:text-[20px]",
                last ? "border-accent bg-accent text-ink" : "border-mint text-mint",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={cn("text-[17px] leading-[1.25] font-bold", last ? "text-mint" : "text-sand")}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
