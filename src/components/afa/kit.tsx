import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/*
 * Kit « surfaces calmes » (T60) : cartes claires à ombre douce, tuiles de chiffres, en-têtes de carte,
 * frise datée, pastilles d'état. Un seul accent par écran (orange) ; le vert forêt pour la tuile
 * mise en avant. Icônes Lucide (licence ISC), trait 1,75.
 */

export function Surface({
  as: Tag = "div",
  className,
  children,
}: {
  as?: "div" | "section" | "article" | "aside";
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn("surface", className)}>{children}</Tag>;
}

/** Pastille ronde d'icône (en-têtes, tuiles). */
export function IconDot({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("fill-soft grid size-11 flex-none place-items-center rounded-full", className)}
    >
      <Icon size={20} strokeWidth={1.75} />
    </span>
  );
}

/** En-tête de carte : icône ronde, titre, sous-titre, flèche vers la page complète. */
export function CardHead({
  icon,
  title,
  sub,
  href,
  hrefLabel,
  id,
  as: H = "h3",
}: {
  icon: LucideIcon;
  title: ReactNode;
  sub?: ReactNode;
  href?: string;
  hrefLabel?: string;
  id?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="flex items-center gap-3.5">
      <IconDot icon={icon} />
      <div className="flex min-w-0 flex-1 flex-col">
        <H id={id} className="text-[19px] leading-tight font-bold tracking-[-0.015em] lg:text-[21px]">
          {title}
        </H>
        {sub && <p className="text-[14px] leading-snug opacity-75">{sub}</p>}
      </div>
      {href && (
        <Link
          href={href}
          aria-label={hrefLabel}
          title={hrefLabel}
          className="grid size-12 flex-none place-items-center rounded-full border border-current/20 transition-colors hover:bg-ink hover:text-sand"
        >
          <ArrowUpRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

const TILE = {
  card: "surface",
  dark: "rounded-[24px] bg-forest text-sand on-dark",
  accent: "rounded-[24px] bg-accent text-ink",
} as const;

/** Tuile de chiffre : icône et libellé, valeur, note (source ou précision). */
export function StatTile({
  icon: Icon,
  label,
  value,
  note,
  tone = "card",
  className,
}: {
  icon: LucideIcon;
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  tone?: keyof typeof TILE;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 p-5 lg:p-6", TILE[tone], className)}>
      <p className="flex items-center gap-2 text-[14px] font-semibold lg:text-[15px]">
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="flex-none" />
        {label}
      </p>
      <p className="text-[clamp(26px,2.4vw,36px)] leading-[1.05] font-extrabold tracking-[-0.03em]">
        {value}
      </p>
      {note && <p className="mt-auto text-[14px] leading-snug opacity-80">{note}</p>}
    </div>
  );
}

export type Etat = "fait" | "encours" | "avenir";
const ETATS: Record<Etat, { label: string; dot: string; pill: string }> = {
  fait: { label: "Implantée", dot: "bg-afa", pill: "bg-afa/12 text-forest" },
  encours: { label: "Prochaine étape", dot: "bg-accent", pill: "bg-accent/18 text-accent-text" },
  avenir: { label: "À venir", dot: "border-[1.5px] border-current bg-transparent", pill: "fill-soft" },
};

/** Pastille d'état douce (point + libellé) : jamais la couleur seule. */
export function StatePill({ etat, children }: { etat: Etat; children?: ReactNode }) {
  const e = ETATS[etat];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold whitespace-nowrap",
        e.pill,
      )}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full", e.dot)} />
      {children ?? e.label}
    </span>
  );
}

export type FriseItem = {
  quand: ReactNode;
  titre: ReactNode;
  meta?: ReactNode;
  etat?: Etat;
  /** Contenu à droite (pastille, lien). */
  fin?: ReactNode;
};

/** Frise datée : colonne de dates, fil vertical à points, titre et précision. */
export function Frise({ items, className }: { items: FriseItem[]; className?: string }) {
  return (
    <ol className={cn("relative flex flex-col", className)}>
      {items.map((it, i) => (
        <li
          key={i}
          className="relative grid grid-cols-[20px_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0 sm:grid-cols-[104px_20px_minmax(0,1fr)_auto]"
        >
          <span className="hidden pt-0.5 text-[14px] leading-snug font-semibold sm:block">{it.quand}</span>
          <span aria-hidden="true" className="relative flex justify-center">
            {i < items.length - 1 && <span className="absolute top-5 -bottom-1 w-px bg-current opacity-20" />}
            <span
              className={cn(
                "relative mt-1 size-3.5 rounded-full ring-4 ring-[var(--surface-bg,#fffdf8)]",
                it.etat ? ETATS[it.etat].dot : "border-2 border-current",
              )}
            />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-[13px] leading-snug font-semibold opacity-75 sm:hidden">{it.quand}</p>
            <p className="text-[16px] leading-snug font-bold lg:text-[17px]">{it.titre}</p>
            {it.meta && <p className="text-[14px] leading-snug opacity-75">{it.meta}</p>}
            {it.fin && <div className="mt-2 sm:hidden">{it.fin}</div>}
          </div>
          {it.fin && <div className="hidden self-start sm:block">{it.fin}</div>}
        </li>
      ))}
    </ol>
  );
}
