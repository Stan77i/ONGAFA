import type { Metadata } from "next";
import Link from "next/link";
import { DomainArt, DomainMedallion, hasDomainPhoto } from "@/components/afa/DomainMedallion";
import { domainIcon } from "@/components/afa/domains";
import { AfaIcon, Arrow } from "@/components/afa/icons";
import { Crumbs, CtaBand, Panel, SectionHead } from "@/components/afa/ui";
import { HeroPanel } from "@/components/layout/HeroPanel";
import { links } from "@/config/navigation";
import { domains, perspectives } from "@/content/afa";
import { FolderStack } from "@/components/afa/FolderStack";
import { PilePliante } from "@/components/afa/PilePliante";

export const metadata: Metadata = {
  title: "Nos actions",
  description:
    "Filière manioc, maïs, transformation agroalimentaire, femmes et revenus, jeunes et formation, coopératives, commercialisation et développement local : les domaines d'intervention de l'ONG AFA.",
};

const tileRot = [-6, 4, -3, 7, 5, -7, 3, -4];
const tileBg = ["#4a7230", "#f7f2e8", "#efe6d2", "#f7f2e8", "#efe6d2", "#f7f2e8", "#efe6d2", "#f7f2e8"];

export default function ActionsPage() {
  return (
    <>
      <HeroPanel tone="orange" current="/actions">
        <div className="grid items-center gap-[clamp(28px,4vw,64px)] lg:grid-cols-2">
          <div className="flex flex-col gap-[22px]">
            <Crumbs items={[{ href: "/", label: "Accueil" }, { label: "Nos actions" }]} />
            <h1 className="ink-title text-[clamp(72px,11vw,210px)]">Nos actions</h1>
            <p className="text-[clamp(22px,2.2vw,32px)] leading-[1.15] font-extrabold tracking-[-0.015em]">
              Nos domaines d&apos;intervention
            </p>
            <p className="max-w-[56ch] text-[17px] leading-[1.55] font-medium sm:text-[18px]">
              Le manioc est l&apos;axe prioritaire d&apos;AFA. Autour de lui, l&apos;ONG agit sur la
              production, la transformation, la formation, l&apos;organisation des producteurs et l&apos;accès
              aux marchés.
            </p>
          </div>
          <nav aria-label="Aller à un domaine" className="w-full max-w-[520px] justify-self-center">
            <ul className="grid grid-cols-4 gap-[clamp(10px,1.4vw,20px)]">
              {domains.map((d, i) => (
                <li key={d.slug}>
                  <a
                    href={`#${d.slug}`}
                    aria-label={d.title}
                    title={d.title}
                    className="relative grid aspect-square place-items-center rounded-full border-[1.5px] border-ink shadow-[0_5px_0_#1d2417] transition-transform duration-[250ms] ease-(--ease-afa) hover:rotate-0!"
                    style={{ background: tileBg[i], rotate: `${tileRot[i]}deg` }}
                  >
                    {hasDomainPhoto(d.slug) ? (
                      <DomainArt slug={d.slug} />
                    ) : (
                      <AfaIcon name={domainIcon[d.slug]} size={54} className="h-auto w-[58%]" />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </HeroPanel>

      <Panel tone="sand" label="Domaines d'intervention" className="py-[clamp(20px,3vw,48px)]">
        <PilePliante
          plis={domains.map((d) => ({
            id: d.slug,
            ancre: d.slug,
            titre: d.title,
            visuel: <DomainMedallion slug={d.slug} className="size-12 lg:size-[72px]" />,
            contenu: (
              <div className="flex flex-col items-start gap-4">
                <p className="max-w-[60ch] text-[16px] leading-normal lg:text-[19px]">{d.text}</p>
                {"href" in d && (
                  <Link
                    href={d.href}
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-sand px-[22px] text-[15px] font-semibold whitespace-nowrap text-ink hover:bg-white"
                  >
                    Explorer l&apos;espace manioc <Arrow />
                  </Link>
                )}
              </div>
            ),
          }))}
        />
      </Panel>

      <Panel frameClassName="app-flat" tone="sand" labelledBy="t-prepare">
        <SectionHead
          id="t-prepare"
          eyebrow="Prochaines étapes"
          title="Ce qu'AFA prépare"
          intro="Les chantiers annoncés par l'ONG pour accompagner son déploiement national."
        />
        <FolderStack items={perspectives} />
      </Panel>

      <CtaBand
        id="t-cta-actions"
        title="Agir avec AFA"
        note="Et vous, que cultivez-vous ?"
        href={links.join}
        label="Rejoindre le réseau"
      />
    </>
  );
}
