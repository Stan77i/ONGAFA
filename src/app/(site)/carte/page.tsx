import type { Metadata } from "next";
import { DeploymentBar } from "@/components/afa/dataviz";
import { PilePliante } from "@/components/afa/PilePliante";
import { Crumbs, CtaBand, Panel, SectionHead } from "@/components/afa/ui";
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
 * panneau pliant posé dessus ; puis la chronologie en pile pliante. Fond de carte CARTO / OpenStreetMap,
 * crédité dans le bouton ⓘ de la carte.
 */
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
            <>
              <p className="text-[15px] leading-normal font-medium">
                Implantée dans la région du N&apos;Zi depuis 2016, AFA déploie son action dans la Nawa, puis
                sur l&apos;ensemble du pays.
              </p>
              <TerritoryStats compact />
            </>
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

      <div>
        <Panel id="chronologie" tone="sand" labelledBy="t-chronologie">
          <SectionHead
            id="t-chronologie"
            eyebrow="Chronologie"
            title="Les étapes du déploiement"
            intro="La carte s'enrichira à chaque nouvelle implantation."
          />
          <DeploymentBar className="mb-8 max-w-[640px]" />
          <PilePliante
            plis={[
              {
                id: "creation",
                titre: "Création d'AFA dans le N'Zi",
                sous: formatDate(site.foundedOn),
                contenu: (
                  <p className="max-w-[60ch] text-[16px] leading-normal lg:text-[18px]">
                    Plantations de manioc, unités de transformation et coopératives accompagnées dans une
                    dizaine de sous-préfectures.
                  </p>
                ),
              },
              {
                id: "nawa",
                titre: "Région de la Nawa",
                sous: "Prochaine étape",
                contenu: (
                  <p className="max-w-[60ch] text-[16px] leading-normal lg:text-[18px]">
                    Chef-lieu : Soubré. Première étape du déploiement national annoncé par AFA.
                  </p>
                ),
              },
              {
                id: "ensuite",
                titre: "Les autres régions de Côte d'Ivoire",
                sous: "Ensuite",
                contenu: (
                  <p className="max-w-[60ch] text-[16px] leading-normal lg:text-[18px]">
                    Un déploiement progressif sur l&apos;ensemble du territoire national.
                  </p>
                ),
              },
            ]}
          />
        </Panel>

        <CtaBand
          id="t-cta-carte"
          title={<>AFA dans ma région&nbsp;?</>}
          note="Faisons-la pousser ensemble."
          href={links.join}
          label="Rejoindre le réseau"
        />
      </div>
    </>
  );
}
