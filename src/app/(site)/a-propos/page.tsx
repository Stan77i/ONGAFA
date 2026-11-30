import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import { AfaIconDark, Check } from "@/components/afa/icons";
import { DossierOnglets } from "@/components/afa/DossierOnglets";
import { FolderStack, type Folder } from "@/components/afa/FolderStack";
import { PhotoStory, type StorySpot } from "@/components/afa/PhotoStory";
import { AnchorPills, Crumbs, CtaBand, Declared, Notebook, Panel, SectionHead } from "@/components/afa/ui";
import { HeroPanel } from "@/components/layout/HeroPanel";
import { links } from "@/config/navigation";
import { site } from "@/config/site";
import { ambitions, perspectives, president, purpose, results } from "@/content/afa";

export const metadata: Metadata = {
  title: "L'ONG AFA",
  description: `${site.name} : ONG ivoirienne créée en 2016, née dans la région du N'Zi, engagée pour l'autonomisation des femmes et la filière manioc.`,
};

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const resultIcons = ["field", "factory", "people"] as const;

/** Un dossier par article de l'objet (`purpose`) ; onglet = résumé court de l'article. */
const FOLDERS_OBJET: Folder[] = [
  { tab: "Développement local", bg: "#2c4520", fg: "#f7f2e8", num: "#df8433", st: "rgba(247,242,232,.3)" },
  { tab: "Transfert & fonds", bg: "#8c4a2f", fg: "#f7f2e8", num: "#efe6d2", st: "rgba(247,242,232,.3)" },
  { tab: "Conventions", bg: "#a9c98f", fg: "#1d2417", num: "#2c4520", st: "rgba(29,36,23,.3)" },
  { tab: "Jeunes & femmes", bg: "#e9b44c", fg: "#1d2417", num: "#8c4a2f", st: "rgba(29,36,23,.3)" },
  { tab: "Revenus", bg: "#df8433", fg: "#1d2417", num: "#1d2417", st: "rgba(29,36,23,.3)" },
];

function FicheTitre({
  id,
  eyebrow,
  color,
  children,
}: {
  id?: string;
  eyebrow: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[14px] font-extrabold" style={{ color }}>
        {eyebrow}
      </p>
      <h3
        id={id}
        className="text-[clamp(26px,3vw,40px)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance"
      >
        {children}
      </h3>
    </div>
  );
}

function Liste({ items, check }: { items: readonly string[]; check?: string }) {
  return (
    <ul className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
      {items.map((t) => (
        <li key={t} className="grid grid-cols-[28px_1fr] gap-3 text-[17px] leading-normal">
          <Check bg={check} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/* Pictogrammes des onglets du dossier (24 × 24, trait). */
const ico = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;
const IcoBilan = () => (
  <svg {...ico}>
    <path d="M3 20 H21" />
    <path d="M6 20 V13 M11 20 V9 M16 20 V5" />
    <path d="M16 5 C16 3 18 2 20 2 C20 4 18 5 16 5 Z" />
  </svg>
);
const IcoRoute = () => (
  <svg {...ico}>
    <circle cx="6" cy="18" r="2.5" />
    <path d="M8.5 18 H15 A3.5 3.5 0 0 0 15 11 H9 A3.5 3.5 0 0 1 9 4 H14" />
    <path d="M18 2 V8 M18 2 L22 3.5 L18 5" />
  </svg>
);
const IcoCible = () => (
  <svg {...ico}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" />
  </svg>
);
const IcoPilier = () => (
  <svg {...ico}>
    <path d="M3 9 L12 4 L21 9 Z" />
    <path d="M5 9 V18 M9.5 9 V18 M14.5 9 V18 M19 9 V18" />
    <path d="M3 21 H21 M4 18 H20" />
  </svg>
);

/** Fils de la photo : faits déclarés par l'ONG (src/config/site.ts, src/content/afa.ts). */
const heroSpots: StorySpot[] = [
  {
    x: 50,
    y: 7,
    lx: -30,
    ly: 6,
    bend: -50,
    tag: "Statut",
    t: "ONG reconnue",
    d: `Enregistrée sous le ${site.registration}.`,
  },
  {
    x: 47,
    y: 33,
    lx: -36,
    ly: 46,
    bend: -60,
    tag: "Histoire",
    t: "Née dans le N'Zi",
    d: "Créée le 3 juin 2016, AFA y a bâti pendant une dizaine d'années un modèle centré sur le manioc.",
  },
  {
    x: 88,
    y: 42,
    lx: 70,
    ly: 18,
    bend: 30,
    tag: "Bilan",
    t: results.items[2].value,
    d: `${results.items[2].label}.`,
    src: true,
  },
];

export default function AboutPage() {
  return (
    <>
      <HeroPanel tone="orange" current="/a-propos">
        <div className="grid items-end gap-[clamp(28px,4vw,64px)] lg:grid-cols-2">
          <div className="flex flex-col gap-[22px]">
            <Crumbs items={[{ href: "/", label: "Accueil" }, { label: "L'ONG AFA" }]} />
            <h1 className="ink-title text-[clamp(72px,12vw,220px)]">L&apos;ONG AFA</h1>
            <p className="max-w-[24ch] text-[clamp(22px,2.2vw,32px)] leading-[1.15] font-extrabold tracking-[-0.015em]">
              {site.name}
            </p>
            <p className="max-w-[56ch] text-[17px] leading-[1.55] font-medium sm:text-[18px]">
              Une organisation non gouvernementale ivoirienne qui œuvre pour l&apos;autonomisation économique
              et sociale des femmes et des communautés rurales, avec la filière manioc comme axe prioritaire.
            </p>
            <AnchorPills
              items={[
                ["#histoire", "Histoire"],
                ["#objet", "Notre objet"],
                ["#realisations", "Réalisations"],
                ["#perspectives", "Perspectives"],
                ["#gouvernance", "Gouvernance"],
              ]}
            />
          </div>
          <div className="relative w-full max-w-[440px] justify-self-center max-lg:mt-4 max-lg:mr-3.5">
            <PhotoStory spots={heroSpots} className="aspect-[3/4]" lit="#2c4520">
              <div className="absolute inset-0 translate-x-3.5 translate-y-3 rounded-[999px_999px_22px_22px] bg-afa" />
              {/* eslint-disable-next-line @next/next/no-img-element -- srcset fait main (export statique) */}
              <img
                src={`${BASE}/photos/femme-casquette.webp`}
                srcSet={`${BASE}/photos/femme-casquette-560.webp 560w, ${BASE}/photos/femme-casquette.webp 900w`}
                sizes="(min-width: 1024px) 440px, 90vw"
                width={900}
                height={1200}
                alt="Une productrice souriante portant la casquette « Je suis AFA »"
                className="absolute inset-0 block size-full rounded-[999px_999px_22px_22px] border-[2.5px] border-ink object-cover object-top"
              />
            </PhotoStory>
            <div className="absolute bottom-9 -left-3 sm:-left-10">
              <Notebook
                rotate={-6}
                margin={32}
                className="py-2.5 pr-[26px] pl-[46px]"
                textClassName="text-[clamp(32px,3.2vw,44px)] whitespace-nowrap"
              >
                Née dans le N&apos;Zi, 2016
              </Notebook>
            </div>
          </div>
        </div>
      </HeroPanel>

      <Panel
        id="histoire"
        tone="sand"
        labelledBy="t-histoire"
        className="grid gap-[clamp(28px,4vw,64px)] lg:grid-cols-2"
      >
        <div className="flex flex-col gap-3.5">
          <p className="eyebrow text-accent-text">Notre histoire</p>
          <h2 id="t-histoire" className="h-section">
            Née dans le N&apos;Zi en 2016
          </h2>
          <div className="mt-2.5 flex max-w-[58ch] flex-col gap-4 text-[17px] leading-[1.6] sm:text-[18px]">
            <p>
              L&apos;ONG {site.name} ({site.shortName}) a été créée le 3 juin 2016 et reconnue sous le{" "}
              {site.registration}.
            </p>
            <p>
              Elle est née dans la région du N&apos;Zi, où elle a développé pendant une dizaine d&apos;années
              un modèle centré sur le manioc : plantations, unités de transformation et accompagnement des
              coopératives.
            </p>
            <p>
              Forte de ces résultats, AFA ambitionne aujourd&apos;hui de devenir un acteur de référence de la
              filière manioc en Côte d&apos;Ivoire et de se déployer sur l&apos;ensemble du territoire
              national.
            </p>
          </div>
        </div>
        <ol aria-label="Repères" className="relative flex flex-col self-center">
          {[
            {
              mark: <span className="text-[15px] font-semibold text-white">2016</span>,
              ring: "bg-afa border-solid",
              title: "Création, le 3 juin",
              text: "Dans la région du N'Zi, zone de naissance d'AFA.",
            },
            {
              mark: <AfaIconDark name="sprout" size={30} />,
              ring: "bg-afa border-solid",
              title: "Une dizaine d'années dans le N'Zi",
              text: "Plantations, transformation, coopératives.",
            },
            {
              mark: <span className="text-[13px] font-semibold">Nawa</span>,
              ring: "bg-white border-dashed",
              title: "Prochaine étape : la Nawa",
              text: "Chef-lieu : Soubré.",
            },
            {
              mark: <span className="text-[13px] font-semibold">CI</span>,
              ring: "bg-cream border-dashed",
              title: "Puis toute la Côte d'Ivoire",
              hand: "pas à pas",
            },
          ].map((step, i, all) => (
            <li
              key={step.title}
              className="relative grid grid-cols-[64px_1fr] gap-5 pb-7 last:pb-0 app:grid-cols-[46px_1fr] app:gap-4 app:pb-5"
            >
              {i < all.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-16 bottom-0 left-[31px] border-l-2 border-dashed border-ink/50 app:top-[46px] app:left-[22px]"
                />
              )}
              <span
                className={`grid size-16 place-items-center rounded-full border-2 border-ink app:size-[46px] app:[&_span]:text-[12px] app:[&_svg]:size-6 ${step.ring}`}
              >
                {step.mark}
              </span>
              <div className="flex flex-col gap-1 pt-2 app:gap-0.5 app:pt-1">
                <span className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] app:text-[18px]">
                  {step.title}
                </span>
                {step.text && (
                  <span className="text-[16px] text-ink-soft app:text-[14.5px]">{step.text}</span>
                )}
                {step.hand && <span className="hand text-[34px] text-pen app:text-[28px]">{step.hand}</span>}
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel frameClassName="app-flat" id="objet" tone="cream" labelledBy="t-objet">
        <SectionHead
          id="t-objet"
          eyebrow="Notre objet"
          title="Ce pour quoi AFA a été créée"
          intro="Extrait de l'objet de l'association."
        />
        <FolderStack items={purpose} folders={FOLDERS_OBJET} unit="article" stamp="Objet de l'association" />
      </Panel>

      <Panel tone="sand" labelledBy="t-dossier">
        <SectionHead
          id="t-dossier"
          eyebrow="Le dossier de l'ONG"
          title="Bilan, cap et présidence"
          intro="Une fiche à la fois : touchez un onglet."
        />
        <DossierOnglets
          label="Dossier de l'ONG AFA"
          fiches={[
            {
              id: "realisations",
              onglet: "Bilan",
              icone: <IcoBilan />,
              bg: "#2c4520",
              fg: "#f7f2e8",
              contenu: (
                <div className="flex flex-col gap-4">
                  <FicheTitre id="t-realisations" eyebrow="Nos réalisations" color="#a9c98f">
                    Le bilan d&apos;AFA dans le N&apos;Zi
                  </FicheTitre>
                  <p className="max-w-[62ch] text-[16px] leading-normal">
                    Résultats obtenus après une dizaine d&apos;années d&apos;activité, tels que déclarés par
                    l&apos;ONG.
                  </p>
                  <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-3">
                    {results.items.map((r, i) => (
                      <li
                        key={r.label}
                        className="grid grid-cols-[48px_1fr] items-center gap-x-4 gap-y-1 rounded-[18px] border-[1.5px] border-[#f7f2e8]/25 p-4"
                      >
                        <span className="row-span-2">
                          <AfaIconDark name={resultIcons[i]} />
                        </span>
                        <span
                          className="font-ink text-[clamp(30px,3.4vw,48px)] leading-[1.05] text-[#df8433]"
                          {...(i === 0 ? { "data-count": "4000", "data-unit": "ha" } : {})}
                        >
                          {r.value}
                        </span>
                        <span className="text-[16px] leading-snug">{r.label}</span>
                      </li>
                    ))}
                  </ul>
                  <Declared className="text-[#a9c98f]" />
                </div>
              ),
            },
            {
              id: "perspectives",
              onglet: "Moyens",
              icone: <IcoRoute />,
              bg: "#ffffff",
              fg: "#1d2417",
              contenu: (
                <div className="flex flex-col gap-4">
                  <FicheTitre id="t-perspectives" eyebrow="Nos perspectives" color="#9a4f0e">
                    Structurer toute la filière manioc
                  </FicheTitre>
                  <p className="max-w-[62ch] text-[16px] leading-normal text-[#3d4636]">
                    Après le N&apos;Zi, AFA prévoit de se déployer dans la Nawa puis progressivement dans les
                    autres régions, en travaillant sur toute la chaîne de valeur avec les structures
                    d&apos;encadrement du secteur.
                  </p>
                  <h4 className="text-[19px] font-extrabold tracking-[-0.01em]">
                    Pour y parvenir, AFA prévoit de :
                  </h4>
                  <Liste items={perspectives} />
                </div>
              ),
            },
            {
              id: "ambitions",
              onglet: "Ambitions",
              icone: <IcoCible />,
              bg: "#4a7230",
              fg: "#ffffff",
              contenu: (
                <div className="flex flex-col gap-4">
                  <FicheTitre eyebrow="À terme" color="#f7f2e8">
                    AFA vise à :
                  </FicheTitre>
                  <Liste items={ambitions} check="#f7f2e8" />
                </div>
              ),
            },
            {
              id: "gouvernance",
              onglet: "Présidence",
              icone: <IcoPilier />,
              bg: "#efe6d2",
              fg: "#1d2417",
              contenu: (
                <div className="flex flex-col gap-4">
                  <FicheTitre id="t-gouvernance" eyebrow="Gouvernance" color="#9a4f0e">
                    La présidence de l&apos;ONG
                  </FicheTitre>
                  <figure className="flex flex-wrap items-center gap-5 rounded-[18px] border-[1.5px] border-[#1d2417] bg-white p-5">
                    {president.photo ? (
                      <Image
                        src={president.photo}
                        alt={`${president.title} ${president.name}`}
                        width={104}
                        height={104}
                        className="size-[104px] flex-none rounded-full border-2 border-[#1d2417] object-cover"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label="Photo à venir"
                        className="grid size-[104px] flex-none place-items-center rounded-full border-2 border-[#1d2417] bg-[#df8433] font-ink text-[40px]"
                      >
                        É
                      </div>
                    )}
                    <figcaption className="flex min-w-0 flex-[1_1_200px] flex-col gap-1.5">
                      <span className="text-[13px] font-extrabold text-[#9a4f0e]">{president.role}</span>
                      <span className="text-[clamp(22px,2.2vw,30px)] leading-[1.1] font-extrabold tracking-[-0.02em]">
                        {president.title} {president.name}
                      </span>
                    </figcaption>
                  </figure>
                </div>
              ),
            },
          ]}
        />
      </Panel>

      <CtaBand
        id="t-cta-ong"
        title={<>Vous souhaitez travailler avec AFA&nbsp;?</>}
        href={links.join}
        label="Rejoindre le réseau"
      />
    </>
  );
}
