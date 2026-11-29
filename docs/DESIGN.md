# Design system — ONG AFA

Direction **« Terre et trait » v2** (refonte du 2026-11-28, maquettes haute fidélité de l'ONG) :
chaque section est une feuille arrondie (28 px) posée dans un cadre de 16 px sur un fond encre. Titres géants
à l'encre (Shrikhand), interface en Archivo, notes au bic sur papier ligné, cartes « autocollant » à ombre dure,
vraies photos du terrain. Les données restent datées et sourcées.

Démonstration vivante : `/design-system` (en développement uniquement ; en production, 404 sauf si
`SHOW_DESIGN_SYSTEM=1` au moment du build).

## Couleurs

Définies dans `src/app/globals.css` (`@theme`). Classes Tailwind : `bg-afa`, `text-forest`, etc.

| Jeton          | Code      | Usage                                                  | Contraste                        |
| -------------- | --------- | ------------------------------------------------------ | -------------------------------- |
| `forest`       | `#2c4520` | Titres, sections sombres, pied de page                 | 10,6:1 sur blanc                 |
| `afa`          | `#4a7230` | Primaire : boutons (texte blanc), liens                | 5,6:1                            |
| `leaf`         | `#59883c` | Vert du logo : surfaces, illustrations                 | 4,2:1 — **pas de texte courant** |
| `leaf-light`   | `#a9c98f` | Texte et accents sur fond `forest`                     | 5,8:1 sur forêt                  |
| `accent`       | `#df8433` | Orange : boutons et surfaces, **toujours texte `ink`** | encre dessus 5,7:1               |
| `accent-hover` | `#eb9652` | Survol du bouton orange                                | encre dessus 6,9:1               |
| `accent-deep`  | `#c26418` | Grands numéros orange sur fond clair (≥ 36 px)         | ≥ 3,3:1 sur blanc, crème, sable  |
| `night`        | `#141a10` | Fond de la carte immersive                             | —                                |
| `pen`          | `#1f3f9e` | Écriture au bic (Reenie Beanie)                        | ≥ 3,3:1 sur orange, 8:1 papier   |
| `paper`        | `#fbf7ee` | Papier ligné                                           | —                                |
| `accent-text`  | `#9a4c15` | Orange lisible : catégories, surtitres                 | ≥ 4,9:1 sur blanc, sable, crème  |
| `laterite`     | `#8c4a2f` | Touche terre : filets, citations                       | 6,7:1                            |
| `harvest`      | `#e9b44c` | Statut « en cours », focus sur fond sombre             | encre dessus 8,4:1               |
| `sand`         | `#f7f2e8` | Fond alterné                                           | —                                |
| `cream`        | `#efe6d2` | Cartes, encadrés, espace manioc                        | —                                |
| `ink`          | `#1d2417` | Texte principal                                        | 16:1                             |
| `ink-soft`     | `#4b5444` | Texte secondaire, dates                                | ≥ 6,3:1                          |
| `field`        | `#858b78` | Bordure des champs                                     | ≥ 3,2:1 (exigence composants)    |
| `rule`         | `#ddd5c3` | Filets **décoratifs** uniquement                       | —                                |
| `danger`       | `#b3261e` | Erreurs                                                | 6,5:1                            |

**Interdits :** texte blanc sur orange (2,8:1) ; texte orange `accent` sur fond clair ; texte courant en
`leaf` ; information portée par la couleur seule (toujours forme, icône ou texte en plus).

Toute nouvelle couleur doit être vérifiée (WCAG AA : 4,5:1 texte, 3:1 grands titres et composants).

## Jour et nuit

`data-theme` sur `<html>` (script anti-flash dans `src/app/layout.tsx`, sélecteur `theme/ThemeToggle`). Les panneaux
marqués `data-tone` sand/cream passent en sombre ; les fiches (`.sticker`, `bg-white`, papier) gardent leurs couleurs.
Toute nouvelle carte claire doit porter `.sticker` ou un fond `bg-white`/`bg-sand` pour rester lisible la nuit.

Nuit : les panneaux forêt passent en `#141d0e`, l'en-tête et la barre de l'app en `#0b0f08` ; l'onglet actif
reste orange comme le jour. **Jour et nuit, rien de plus** : changement immédiat, sans voile, sans message
(« Bonsoir »), sans animation d'icône, sans étoiles, lucioles, halo ni lueur (retirés le 2026-11-29, trop
« IA » pour une institution).

## Typographie

- **Archivo** (400 à 900) : interface et texte (`font-sans`, `font-display`).
- **Shrikhand** (`font-ink`) : titres géants, toujours avec la classe `.ink-title` (filtre « encre » `#afa-goo`,
  remplacé par `#afa-goo-sm` sous 768 px, sinon les lettres sont rongées). Jamais de fondu d'opacité sur ces titres.
- **Reenie Beanie** (`.hand`) : notes manuscrites, en `pen` sur papier ou en menthe / orange sur fond sombre.
- Polices chargées par `src/app/fonts.ts`, auto-hébergées au build.
- Surtitres `.eyebrow` (15 px, 600, casse de phrase, sans espacement élargi ; audit unslop du 2026-11-29) : brique `accent-text` sur clair, menthe sur sombre, encre sur orange. Pas de petits libellés en majuscules espacées.
- Titres de section `.h-section` : 800, `clamp(34px, 4.4vw, 68px)`, interligne 0,98.

## Signature visuelle

- **Panneaux** (`Panel`, `HeroPanel`) : tons `sand`, `cream`, `forest`, `orange`, `green`, `night`.
- **Cartes autocollant** (`.sticker`) : bordure encre 1,5 px, rayon 22 px, ombre `0 6px 0` encre.
  Ajouter `.afa-card` pour le zoom, le reflet et l'inclinaison au survol.
- **Papier au bic** (`Notebook`), **pilules** (`PillLink`, `AnchorPills`), **bandeau final** (`CtaBand`).
- **Chaîne de valeur** (`ValueChain variant="dark"`) : verticale jusqu'à 1280 px, horizontale au-delà.
- **Icônes dessinées** (`AfaIcon`, `AfaIconDark`) : grille 48, trait encre 2,2, un aplat de la palette.

## Composants (`src/components/`)

| Dossier    | Composants                                                                                                                                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/`      | `Button` (primary, accent, secondary, ghost, danger, on-dark ; `href` = lien), `Badge` (+ `VerifiedBadge`, `ExternalSourceBadge`), `Alert`, `Toast`, `Modal` (dialog natif, panneau bas sur mobile), `Skeleton`/`CardSkeleton`, `EmptyState`, `Spinner`, `Avatar`, `MediaFrame`, `Breadcrumb`, `Pagination`, `FilterChips` |
| `forms/`   | `Field` (libellé, aide, erreur reliés), `Input`, `Textarea`, `Select`, `Checkbox`, `ChoiceChips`, `Stepper`, `ConsentCheckbox`, `NewsletterForm`                                                                                                                                                                           |
| `content/` | `ArticleCard`, `EventCard`, `OpportunityCard`, `ResourceCard`, `DiscussionCard`, `ProducerCard`, `TestimonialQuote`, `PriceTable`, `DerivativeCard`, `KeyFigure`, `DataStamp`                                                                                                                                              |
| `map/`     | `StatusPill`/`StatusShape`/`MapLegend` (implantée ● / en cours ◐ / bientôt ◌), `TerritoryPanel`                                                                                                                                                                                                                            |
| `brand/`   | `InkUnderline`, `InkMark`, `ValueChain`                                                                                                                                                                                                                                                                                    |
| `layout/`  | `SiteHeader`, `MobileTabBar`, `SiteFooter`, `Section`, `Container`, `SectionHeading`                                                                                                                                                                                                                                       |

Refonte v2 : `afa/` (`Panel`, `SectionHead`, `PillLink`, `AnchorPills`, `CtaBand`, `Crumbs`, `Notebook`, `Declared`,
`AfaIcon`, `InkFilter`, `AfaChrome`), `home/HeroJeSuisAfa`, `layout/HeroPanel`, `layout/SiteMenu`,
`layout/VivrierHero`, `map/TerritoryMap` + `map/TerritoryStats`, `join/ProfilePicker`, `search/` (`SearchPalette`, `SearchButton`, `NewsBadge`),
`afa/dataviz` (`DeploymentBar`, `VeillePulse`), `afa/Signpost` (carrefour de la veille ; simple liste des dernières informations sur téléphone),
`content/NewsPile` (veille en pile pliante : titre, source et date repliés ; fiche papier dépliée avec thème,
cultures, extrait court et lien vers la source). Photos de l'ONG dans `public/photos/` (WebP, variante
560 px pour le mobile) ; photos détourées `manioc-detoure.webp` et `mais-detoure.webp`, collées aux cartes « affiche ».

Sections interactives (refonte du 2026-11-29) :

- `brand/ValueWheel` (Accueil, chaîne de valeur) : roue qu'on fait tourner (glisser, flèches du clavier, boutons) ;
  l'étape active passe sous une pièce orange fixe, rebond court à chaque changement, défilement automatique toutes
  les 4,2 s jusqu'au premier geste (coupé si « réduire les animations »).
- `afa/FolderStack` (Nos actions, « Ce qu'AFA prépare » ; L'ONG, « Ce pour quoi AFA a été créée ») : classeur à
  onglets, un dossier par texte (`perspectives`, `purpose`) ; teintes, mot manuscrit (« chantier », « article ») et
  tampon passés en props ; hauteur du dossier ouvert mesurée sur son texte ;
  les dossiers suivants glissent vers le bas (`top` .75 s).
- `afa/DossierOnglets` (L'ONG, bas de page : bilan, moyens, ambitions, présidence) : rangée d'onglets à
  pictogrammes SVG, une seule fiche affichée, couleur par fiche ; onglets ARIA ; `#realisations`, `#perspectives`,
  `#ambitions`, `#gouvernance` ouvrent la fiche.
- Flou au défilement (globals.css, `afaFlouIn` / `afaFlouOut`) : chaque bloc direct d'un `.panel` arrive flou et
  se précise, puis se floute légèrement en sortant par le haut ; CSS seul (`animation-timeline: view()`), rien
  sur les navigateurs qui ne le gèrent pas ; `data-flou="non"` exclut un bloc.
- `afa/Spotlight` (monté dans le gabarit) : ouvrir ou choisir un élément d'un bloc `data-spot` le met en avant,
  le reste de la page se floute ; fin au toucher à côté, Échap, défilement > 120 px ou bloc refermé.
- `afa/AlerteDepliante` (Manioc, sécurité alimentaire) : bandeau encre à liseré rayé, règle lisible repliée,
  explication et procédés dépliés.
- `brand/ValueFan` + `afa/ResultStamps` (Manioc #chaine) : éventail de 7 cartes (glisser ou pastilles) et résultats
  déclarés en « tampons ».
- `afa/VarietyBasket` (Manioc #varietes) : panier tressé de 7 cartes-variétés ; une carte piochée sort du panier et
  sa fiche s'ouvre en petite fenêtre posée sur le panier ; consigne et « Renverser le panier » en petit au-dessus.
  `afa/VarietyPhotos` : trois photos de femmes au champ (fournies par l'ONG) en fondu enchaîné, fondues dans le fond
  de la section (colonne droite sur ordinateur, bandeau en haut sur téléphone), légende manuscrite et barres.
- `afa/PilePliante` (« pliant-dépliant », 2026-11-29) : cartes teintées (forêt, latérite, feuille claire, orange) qui se
  chevauchent, une seule ouverte à la fois, téléphone et ordinateur (en grand). Règle : toute liste de blocs longs
  (domaines, dérivés, doux/amer, veille, sources, chronologie) se range en pile plutôt qu'en mur de cartes.
  `titresLongs` pour les titres d'articles. `content/NewsPile` l'applique à la veille.
- Carte nationale : titre seul et filtres sur la carte, texte d'introduction dessous ; crédits OpenStreetMap / CARTO
  repliés dans le bouton ⓘ (obligation de licence, toujours accessibles).
  Textes des étapes : `VALUE_CHAIN_STEPS.text` (rédigés depuis `afa.ts`, à faire valider par l'ONG).

## Règles d'usage

- **Logique du hero partout** : `brand/Rature` (double rature à la main) sous chaque titre de section
  (`SectionHead`, automatique) et sous le titre des infos ; `brand/Tape` (scotch translucide) pour tenir une feuille
  ou une carte posée. Pas d'objet décoratif dessiné (baguette, épingle…).
- **Photos réelles** : manioc, maïs, femmes, jeunes et logistique sont montrés par leurs photos détourées
  (`afa/DomainMedallion`, `DomainArt`), jamais par une icône ; les autres domaines gardent l'icône.

- **Rien d'inventé** : une section sans contenu réel est masquée ou affiche un `EmptyState` explicite.
  `MediaFrame` sans image affiche le symbole AFA, jamais une photo générique.
- **Zones tactiles ≥ 48 px** (boutons, champs, pastilles) ; liens de navigation ≥ 44 px.
- **Focus toujours visible** (contour vert forêt ; or récolte sur fond sombre).
- **Cartes cliquables** : un seul lien (le titre), étendu à toute la carte par `after:absolute after:inset-0`.
- **Cartes blanches** : fixent leur propre couleur de texte (`text-ink`), pour rester lisibles dans une section sombre.
- **Formulaires** : libellé visible, erreur sous le champ, une question par écran sur mobile, consentement jamais pré-coché.
- **Prix** : tendances en couleurs neutres (une hausse n'est ni « bonne » ni « mauvaise » selon le lecteur).

## Mouvement

- Hero « Je suis AFA » (`HeroJeSuisAfa`) : trois femmes sur fond blanc ; le mot après « Je suis » change toutes les 2,4 s
  (fonte d'encre, lettres qui montent), sa couleur suit la photo ; fils animés vers les fiches.
- `AfaChrome` + `useAfaFx` : retour en haut, compteur « 4 000 ha »
  (`data-count`), cartes inclinables, pilules magnétiques. Le texte, les images et les icônes s'affichent tout
  de suite : ni apparition en cascade, ni icône qui se dessine, ni pollen lumineux (retirés le 2026-11-29).
- Carte du territoire (`TerritoryMap`, décision T59) : vrai fond de carte plein cadre (clair le jour, sombre la nuit),
  épingles photo sur les lieux réels, itinéraire pointillé N'Zi → Nawa, fiche à côté de l'épingle (panneau bas sur
  téléphone), barre de filtres région / statut qui recentre la carte, zoom. Chargée à l'approche ; états de
  chargement et d'erreur. Pas d'inclinaison, de halo ni de radar.
- Photos racontées (`PhotoStory`) : fils tracés à l'arrivée, puis les points s'activent tour à tour (fil coloré,
  étiquette ouverte) ; survol ou toucher = pause. Aucune lumière.
- Carrefour de la veille (`Signpost`) : plaques qui pivotent tour à tour (pause au survol, choix au clic), fil animé
  vers une fiche ; plaques « actualité » alimentées par les vraies dernières informations (`getRecentNews()`).
- **Animations complètes pour tous** (décision T45), y compris si le système demande de réduire les animations.

## Responsive

| Point        | Cible             | Règle                                                      |
| ------------ | ----------------- | ---------------------------------------------------------- |
| base 360 px  | petits téléphones | 1 colonne, marges 16 px                                    |
| 390 px       | référence         | toute vérification visuelle se fait ici                    |
| `md` 768 px  | tablette          | 2 colonnes, chaîne de valeur horizontale, tableau des prix |
| `lg` 1024 px | ordinateur        | navigation complète, barre basse masquée, 3 colonnes       |
| 1200 px      | grand écran       | largeur de contenu plafonnée (`Container`)                 |

Mobile : barre de navigation basse (`MobileTabBar`) ; la page réserve l'espace avec
`pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0`. Menu plein écran ; fenêtres en panneau bas.

Budget : photo d'accueil ≤ 120 Ko sur mobile ; carte interactive chargée à l'usage (phase 4).

## Images

Chaque image publiée doit avoir : texte alternatif, crédit, et **droit à l'image obtenu** (champ obligatoire
de la future table `media`, phase 3). Optimisation automatique par `next/image`.

## Sobriété (audit unslop du 2026-11-29)

- Survol des cartes : l'ombre dure s'allonge un peu, rien d'autre (pas de zoom, de saut, d'inclinaison ni de reflet).
- Une seule courbe d'animation (`--ease-afa`), jamais de rebond. Pas de boucle sur ce qui n'est pas vivant.
- Pas de grain, de trame ni de rayures décoratives. Pas de barre de navigation flottante ni de bandeau défilant.
- Pilule réservée aux boutons ; étiquettes et puces en coins arrondis (8 px).
- Graisses : 800 pour les grands titres, 600 pour les petits textes, libellés et boutons.
- Pas de point final aux titres, surtitres, libellés et boutons.
