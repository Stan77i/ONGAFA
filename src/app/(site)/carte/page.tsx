import type { Metadata } from "next";
import { DeploymentBar } from "@/components/afa/dataviz";
import { CalendarDays } from "lucide-react";
import { CardHead, Frise, StatePill, Surface } from "@/components/afa/kit";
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
 * texte et chiffres dessous, puis la chronologie en pile pliante. Fond de carte CARTO / OpenStreetMap,
 * crédité dans le bouton ⓘ de la carte.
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
              <h1 className="ink-title text-[clamp(36px,3.6vw,56px)] leading-[0.92] [filter:url(#afa-goo-sm)] app:text-[30px]">
                Le territoire AFA
              </h1>
            </div>
          </TerritoryMap>
          <div className="territory border-t-[1.5px] border-ink/15">
            {/* Le texte d'introduction vit sous la carte : la carte reste lisible. */}
            <p className="max-w-[60ch] px-[clamp(20px,4vw,64px)] pt-[clamp(22px,2.6vw,36px)] text-[17px] leading-[1.55] font-medium">
              Implantée dans la région du N&apos;Zi depuis 2016, AFA prépare son déploiement dans la Nawa,
              puis sur l&apos;ensemble du pays.
            </p>
            <TerritoryStats />
          </div>
        </div>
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
          <Surface className="p-5 lg:p-8">
            <CardHead
              icon={CalendarDays}
              title="Déploiement national"
              sub="Une région implantée, une annoncée, les autres ensuite"
            />
            <Frise
              className="mt-7"
              items={[
                {
                  quand: <time dateTime={site.foundedOn}>{formatDate(site.foundedOn)}</time>,
                  titre: "Création d'AFA dans le N'Zi",
                  meta: "Plantations de manioc, unités de transformation et coopératives accompagnées dans une dizaine de sous-préfectures.",
                  etat: "fait",
                  fin: <StatePill etat="fait" />,
                },
                {
                  quand: "Prochaine étape",
                  titre: "Région de la Nawa",
                  meta: "Chef-lieu : Soubré. Première étape du déploiement national annoncé par AFA.",
                  etat: "encours",
                  fin: <StatePill etat="encours" />,
                },
                {
                  quand: "Ensuite",
                  titre: "Les autres régions de Côte d'Ivoire",
                  meta: "Un déploiement progressif sur l'ensemble du territoire national.",
                  etat: "avenir",
                  fin: <StatePill etat="avenir" />,
                },
              ]}
            />
          </Surface>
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
