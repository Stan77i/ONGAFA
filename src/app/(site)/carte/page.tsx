import type { Metadata } from "next";
import { DeploymentBar } from "@/components/afa/dataviz";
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
 * Carte nationale : la carte (TerritoryMap) occupe tout le premier écran, titre et filtres au-dessus ;
 * chiffres dessous, puis la chronologie. Fond de carte CARTO / OpenStreetMap, crédité sur la carte.
 */
export default function MapPage() {
  return (
    <>
      <div className="panel-frame" id="carte">
        <div data-tone="sand" className="relative overflow-hidden rounded-[22px] sm:rounded-[28px]">
          <div className="territory-head absolute inset-x-0 top-0 z-[10] p-[clamp(12px,2vw,26px)] app:hidden">
            <SiteHeader current="/carte" />
          </div>
          <TerritoryMap variant="page">
            <div id="contenu" tabIndex={-1} className="flex flex-col items-center gap-3 outline-none">
              <div className="app:hidden">
                <Crumbs items={[{ href: "/", label: "Accueil" }, { label: "Carte nationale" }]} />
              </div>
              <h1 className="ink-title text-[clamp(44px,6vw,96px)] leading-[0.92] app:text-[40px]">
                Le territoire AFA
              </h1>
              <p className="max-w-[52ch] text-[17px] leading-[1.55]">
                Implantée dans la région du N&apos;Zi depuis 2016, AFA prépare son déploiement dans la Nawa,
                puis sur l&apos;ensemble du pays.
              </p>
            </div>
          </TerritoryMap>
          <div className="territory border-t-[1.5px] border-ink/15">
            <TerritoryStats />
          </div>
        </div>
      </div>

      <div>
        <Panel id="chronologie" tone="sand" labelledBy="t-chronologie">
          <SectionHead
            id="t-chronologie"
            eyebrow="Chronologie"
            title="Les étapes du déploiement."
            intro="La carte s'enrichira à chaque nouvelle implantation."
          />
          <DeploymentBar className="mb-8 max-w-[640px]" />
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-4">
            <li className="afa-card sticker on-dark flex flex-col gap-3 bg-afa p-[26px] text-white">
              <span className="text-[13px] font-extrabold tracking-[0.1em] text-sand uppercase">
                <time dateTime={site.foundedOn}>{formatDate(site.foundedOn)}</time>
              </span>
              <span className="text-[clamp(24px,2.4vw,28px)] leading-[1.05] font-extrabold tracking-[-0.02em]">
                Création d&apos;AFA dans le N&apos;Zi
              </span>
              <span className="text-[16px] leading-normal text-sand">
                Plantations de manioc, unités de transformation et coopératives accompagnées dans une dizaine
                de sous-préfectures.
              </span>
            </li>
            <li className="afa-card flex flex-col gap-3 rounded-[22px] border-[1.5px] border-dashed border-ink bg-white p-[26px]">
              <span className="text-[13px] font-extrabold tracking-[0.1em] text-accent-text uppercase">
                Prochaine étape
              </span>
              <span className="text-[clamp(24px,2.4vw,28px)] leading-[1.05] font-extrabold tracking-[-0.02em]">
                Région de la Nawa
              </span>
              <span className="text-[16px] leading-normal text-ink-soft">
                Chef-lieu : Soubré. Première étape du déploiement national annoncé par AFA.
              </span>
            </li>
            <li className="afa-card flex flex-col gap-3 rounded-[22px] border-[1.5px] border-dashed border-ink bg-cream p-[26px]">
              <span className="text-[13px] font-extrabold tracking-[0.1em] text-accent-text uppercase">
                Ensuite
              </span>
              <span className="text-[clamp(24px,2.4vw,28px)] leading-[1.05] font-extrabold tracking-[-0.02em]">
                Les autres régions de Côte d&apos;Ivoire
              </span>
              <span className="text-[16px] leading-normal text-ink-soft">
                Un déploiement progressif sur l&apos;ensemble du territoire national.
              </span>
            </li>
          </ol>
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
