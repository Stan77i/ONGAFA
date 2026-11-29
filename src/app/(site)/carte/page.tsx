import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { DeploymentBar } from "@/components/afa/dataviz";
import { Crumbs } from "@/components/afa/ui";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TerritoryMap } from "@/components/map/TerritoryMap";
import { TerritoryStats } from "@/components/map/TerritoryStats";
import { links } from "@/config/navigation";
import { site } from "@/config/site";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Carte nationale",
  description:
    "Où l'ONG AFA est-elle présente en Côte d'Ivoire ? Implantée dans la région du N'Zi, AFA prépare son déploiement dans la Nawa puis sur l'ensemble du territoire.",
};

/**
 * Carte nationale : la carte (TerritoryMap) en plein écran, titre, filtres, texte et chiffres dans un
 * panneau pliant posé dessus, en volets : chiffres, étapes du déploiement, rejoindre AFA. Rien sous la
 * carte : la molette zoome la carte, tout reste accessible. Fond CARTO / OpenStreetMap, crédité (ⓘ).
 */
/** Étapes du déploiement (déclarées par l'ONG). */
const etapes = [
  {
    quand: formatDate(site.foundedOn),
    titre: "Création d'AFA dans le N'Zi",
    texte:
      "Plantations de manioc, unités de transformation et coopératives accompagnées dans une dizaine de sous-préfectures.",
    couleur: "#4a7230",
  },
  {
    quand: "En cours",
    titre: "Région de la Nawa",
    texte: "Chef-lieu : Soubré. Première étape du déploiement national annoncé par AFA.",
    couleur: "#df8433",
  },
  {
    quand: "Ensuite",
    titre: "Les autres régions de Côte d'Ivoire",
    texte: "Un déploiement progressif sur l'ensemble du territoire national.",
    couleur: undefined,
  },
];

/** Volet du panneau de la carte (dépliant natif, un seul ouvert à la fois, accessible au clavier). */
function Volet({
  titre,
  ouvert = false,
  id,
  children,
}: {
  titre: string;
  ouvert?: boolean;
  id?: string;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      name="carte-volets"
      open={ouvert}
      className="group scroll-mt-2 border-b border-current/12 last:border-b-0"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
        {titre}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="flex-none transition-transform duration-300 group-open:rotate-180"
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
      </summary>
      <div className="flex flex-col gap-4 pt-1 pb-5">{children}</div>
    </details>
  );
}

export default function MapPage() {
  return (
    <>
      {/* Carte plein écran ; titre, filtres et détails dans le panneau pliant. */}
      <div id="carte" data-tone="sand" className="relative overflow-hidden">
        <div className="territory-head absolute inset-x-0 top-0 z-[10] p-[clamp(12px,2vw,26px)] app:hidden">
          <SiteHeader current="/carte" />
        </div>
        <TerritoryMap
          variant="page"
          details={
            <div className="flex flex-col">
              <Volet titre="Le territoire en chiffres" ouvert>
                <p className="text-[15px] leading-normal font-medium">
                  Implantée dans la région du N&apos;Zi depuis 2016, AFA déploie son action dans la Nawa, puis
                  sur l&apos;ensemble du pays.
                </p>
                <TerritoryStats compact />
              </Volet>
              <Volet titre="Les étapes du déploiement" id="chronologie">
                <DeploymentBar />
                <ol className="flex flex-col gap-3.5">
                  {etapes.map((e) => (
                    <li key={e.titre} className="grid grid-cols-[14px_minmax(0,1fr)] gap-x-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1 size-3 rounded-full border-[1.5px] border-current"
                        style={e.couleur ? { background: e.couleur, borderColor: e.couleur } : undefined}
                      />
                      <div className="flex flex-col gap-0.5">
                        <p className="text-[12.5px] font-semibold opacity-75">{e.quand}</p>
                        <p className="text-[15px] leading-snug font-bold">{e.titre}</p>
                        <p className="text-[14px] leading-snug opacity-80">{e.texte}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Volet>
              <Volet titre="AFA dans ma région ?">
                <p className="text-[15px] leading-normal">
                  Productrices, producteurs, coopératives : faisons pousser AFA ensemble.
                </p>
                <Link
                  href={links.join}
                  className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border-[1.5px] border-ink bg-accent px-5 text-[15px] font-semibold text-ink hover:bg-accent-hover"
                >
                  Rejoindre le réseau <span aria-hidden="true">→</span>
                </Link>
              </Volet>
            </div>
          }
        >
          <div id="contenu" tabIndex={-1} className="flex flex-col items-start gap-1.5 outline-none">
            <div className="app:hidden">
              <Crumbs items={[{ href: "/", label: "Accueil" }, { label: "Carte nationale" }]} />
            </div>
            <h1 className="ink-title text-[32px] leading-[0.92] [filter:url(#afa-goo-sm)] app:text-[28px]">
              Le territoire AFA
            </h1>
          </div>
        </TerritoryMap>
      </div>
    </>
  );
}
