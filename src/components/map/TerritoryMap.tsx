"use client";

/* eslint-disable @next/next/no-img-element -- export statique (GitHub Pages) */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Map as MlMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { results } from "@/content/afa";
import { site } from "@/config/site";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Carte du territoire AFA, plein cadre : vrai fond de carte (CARTO, données OpenStreetMap), clair le jour,
 * sombre la nuit. Seuls les lieux réels sont épinglés (épingles de localisation) : la région du N'Zi
 * (implantée, au chef-lieu) et la Nawa (en cours, à Soubré). Une fiche s'ouvre sur l'épingle choisie, sous le
 * slogan d'AFA. Page /carte : carte plein écran, titre, filtres et détails dans un panneau pliant.
 * Chargée à l'approche (MapLibre est lourd) ; état de chargement et d'erreur visibles.
 */

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const STYLE = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
};

type Status = "active" | "upcoming";
type Place = {
  id: "nzi" | "nawa";
  status: Status;
  /** [longitude, latitude] */
  at: [number, number];
  pin: string;
  name: string;
  where: string;
  photo?: { src: string; alt: string };
  text: string;
  facts: string[];
  cta: { label: string; href: string };
};

const places: Place[] = [
  {
    id: "nzi",
    status: "active",
    at: [-4.7053, 6.6505],
    pin: "N'Zi",
    name: "Région du N'Zi",
    where: `Implantée depuis le ${formatDate(site.foundedOn)}`,
    photo: { src: `${BASE}/photos/femmes-groupe-560.webp`, alt: "Productrices AFA tenant maïs et manioc" },
    text: "Zone de naissance d'AFA : plantations de manioc, unités de transformation, coopératives accompagnées.",
    facts: [
      results.items[0].value,
      `${results.items[1].value} d'unités`,
      `${results.items[2].value} de sous-préf.`,
    ],
    cta: { label: "Voir le bilan", href: "/a-propos#realisations" },
  },
  {
    id: "nawa",
    status: "upcoming",
    at: [-6.6077, 5.7853],
    pin: "Nawa",
    name: "Région de la Nawa",
    where: "Chef-lieu : Soubré",
    text: "Première étape du déploiement national annoncé par AFA.",
    facts: ["Déploiement en cours"],
    cta: { label: "Voir les étapes", href: "/carte#chronologie" },
  },
];

const statusText: Record<Status, string> = { active: "Implantée", upcoming: "En cours" };
/** Couleur de l'épingle : vert AFA (implantée), orange (en cours). */
const pinColor: Record<Status, string> = { active: "#4a7230", upcoming: "#df8433" };
const CARD_W = 290;
type XY = { x: number; y: number };

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setDark(el.dataset.theme === "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

export function TerritoryMap({
  variant,
  children,
  details,
  className,
}: {
  variant: "section" | "page";
  /** Titre et texte posés en haut de la carte. */
  children: ReactNode;
  /** Page /carte : contenu du panneau pliant (texte, chiffres), sous les filtres. */
  details?: ReactNode;
  className?: string;
}) {
  const page = variant === "page";
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const dark = useTheme();
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [pos, setPos] = useState<Record<string, XY>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [region, setRegion] = useState<"all" | Place["id"]>("all");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [open, setOpen] = useState<Place["id"] | null>(null);
  // Panneau pliant de la page /carte (replié par défaut : la carte d'abord).
  const [deplie, setDeplie] = useState(false);

  const visible = places.filter(
    (p) => (region === "all" || p.id === region) && (status === "all" || p.status === status),
  );

  /** Marges du cadrage : sous le titre et la barre, à côté de la fiche (ordinateur) ou au-dessus (téléphone). */
  const padding = useCallback(() => {
    const root = rootRef.current;
    const w = root?.clientWidth ?? 1000;
    const h = root?.clientHeight ?? 800;
    const small = w < 640;
    const head = headRef.current ? headRef.current.offsetTop + headRef.current.offsetHeight + 70 : 360;
    const bottom = 90;
    const side = small ? 70 : Math.min(CARD_W + 80, w / 3);
    if (page) {
      // Plein écran : sous le panneau replié (téléphone) ou à côté (ordinateur).
      return small
        ? { top: 190, bottom: 210, left: 50, right: 120 }
        : { top: 150, bottom: 110, left: Math.min(440, w / 3), right: side };
    }
    const top = Math.max(40, Math.min(head, h - bottom - 120));
    return { top, bottom, left: side, right: side };
  }, [page]);

  const frame = useCallback(
    (list: Place[], animate = true) => {
      const m = map.current;
      if (!m || list.length === 0) return;
      if (list.length === 1) {
        m.easeTo({ center: list[0].at, zoom: 8.2, padding: padding(), duration: animate ? 1200 : 0 });
        return;
      }
      const lng = list.map((p) => p.at[0]);
      const lat = list.map((p) => p.at[1]);
      m.fitBounds(
        [
          [Math.min(...lng), Math.min(...lat)],
          [Math.max(...lng), Math.max(...lat)],
        ],
        { padding: padding(), duration: animate ? 1400 : 0, maxZoom: 9 },
      );
    },
    [padding],
  );

  // Chargement de MapLibre à l'approche de la carte.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let alive = true;
    const io = new IntersectionObserver(
      async (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        setState("loading");
        try {
          const ml = await import("maplibre-gl");
          if (!alive || !mapEl.current) return;
          ml.setWorkerUrl(`${BASE}/maplibre/maplibre-gl-worker.mjs`);
          const m = new ml.Map({
            container: mapEl.current,
            style: document.documentElement.dataset.theme === "dark" ? STYLE.dark : STYLE.light,
            center: [-5.55, 7.55],
            zoom: 5.6,
            minZoom: 5,
            maxZoom: 13,
            maxBounds: [
              [-10.5, 3],
              [-1.5, 11.5],
            ],
            attributionControl: { compact: true },
            cooperativeGestures: !page,
            dragRotate: false,
            pitchWithRotate: false,
            locale: {
              "CooperativeGesturesHandler.WindowsHelpText": "Ctrl + molette pour zoomer la carte",
              "CooperativeGesturesHandler.MacHelpText": "⌘ + molette pour zoomer la carte",
              "CooperativeGesturesHandler.MobileHelpText": "Deux doigts pour déplacer la carte",
            },
          });
          m.touchZoomRotate.disableRotation();
          map.current = m;
          const project = () => {
            const next: Record<string, XY> = {};
            places.forEach((p) => {
              const q = m.project(p.at);
              next[p.id] = { x: q.x, y: q.y };
            });
            setPos(next);
            setSize({ w: m.getContainer().clientWidth, h: m.getContainer().clientHeight });
          };
          m.on("move", project);
          m.on("resize", project);
          m.once("load", () => {
            if (!alive) return;
            // Crédits repliés dans le bouton ⓘ (licences OpenStreetMap et CARTO : toujours accessibles).
            const attrib = m.getContainer().querySelector(".maplibregl-ctrl-attrib");
            attrib?.classList.remove("maplibregl-compact-show");
            attrib?.removeAttribute("open");
            setState("ready");
            // Ordinateur : la fiche du N'Zi s'ouvre d'emblée ; téléphone : on touche une épingle.
            if (m.getContainer().clientWidth >= 640) setOpen("nzi");
            project();
            frame(places);
          });
          m.on("error", (e) => {
            if (!m.loaded() && alive) setState((s) => (s === "ready" ? s : "error"));
            console.warn("Carte :", e.error?.message);
          });
        } catch {
          if (alive) setState("error");
        }
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, [frame, page]);

  // Fond de carte jour / nuit.
  useEffect(() => {
    const m = map.current;
    if (m && state === "ready") m.setStyle(dark ? STYLE.dark : STYLE.light);
  }, [dark, state]);

  const applyFilters = (r: typeof region, s: typeof status) => {
    const list = places.filter((p) => (r === "all" || p.id === r) && (s === "all" || p.status === s));
    setOpen(list.length === 1 ? list[0].id : list.some((p) => p.id === open) ? open : (list[0]?.id ?? null));
    frame(list.length ? list : places);
  };

  const zoom = (d: number) => map.current?.easeTo({ zoom: map.current.getZoom() + d, duration: 400 });

  const cur = places.find((p) => p.id === open && visible.includes(p)) ?? null;
  const curPos = cur ? pos[cur.id] : null;
  const small = size.w > 0 && size.w < 640;
  const CARD_H = cur?.photo ? 430 : 300;
  // Fiche à droite de l'étiquette de l'épingle (≈ 130 px) s'il y a la place, sinon à gauche de l'épingle.
  const cardRight = curPos ? curPos.x + 130 + CARD_W < size.w - 12 : true;
  const cardLeft = curPos ? (cardRight ? curPos.x + 130 : Math.max(12, curPos.x - 44 - CARD_W)) : 0;
  // La pointe de l'épingle est sur le lieu ; la tête est 40 px plus haut.
  // Page /carte (ordinateur) : jamais sous l'en-tête du site.
  const cardMin = page ? 104 : 12;
  const cardTop = curPos
    ? Math.max(Math.min(Math.max(curPos.y - 40 - CARD_H / 2, cardMin), size.h - CARD_H - 12), cardMin)
    : 0;

  return (
    <div
      ref={rootRef}
      className={cn(
        "territory relative isolate overflow-hidden",
        page
          ? "h-[100svh] min-h-[640px] app:h-[calc(100svh-env(safe-area-inset-top)-68px-6.5rem-env(safe-area-inset-bottom))] app:min-h-[520px]"
          : "h-[max(760px,92svh)] max-h-[980px]",
        className,
      )}
    >
      {/* Fond de carte */}
      {/* MapLibre impose « position: relative » à son conteneur : il vit dans un cadre absolu. */}
      <div className="absolute inset-0 bg-(--tm-bg)">
        <div ref={mapEl} className="size-full" aria-hidden={state !== "ready"} />
      </div>

      {/* Fondu du haut : le titre (ou l'en-tête du site, page /carte) reste lisible sur la carte. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-[1] bg-[linear-gradient(var(--tm-bg)_35%,transparent)]",
          page ? "h-[150px] app:hidden" : "h-[min(58%,520px)]",
        )}
      />

      {/* Épingles de localisation : la pointe est sur le lieu. */}
      {state === "ready" &&
        visible.map((p) => {
          const q = pos[p.id];
          if (!q) return null;
          const on = open === p.id;
          const c = pinColor[p.status];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setOpen(on ? null : p.id)}
              aria-pressed={on}
              aria-label={`${p.name} : ${statusText[p.status]}. Afficher la fiche.`}
              className="group absolute z-[3] -translate-x-1/2 -translate-y-full cursor-pointer"
              style={{ left: q.x, top: q.y }}
            >
              <span
                className={cn(
                  "relative block origin-bottom transition-transform duration-300 ease-[cubic-bezier(.2,.85,.2,1)] group-hover:-translate-y-1",
                  on && "scale-110",
                )}
              >
                <svg
                  width="52"
                  height="64"
                  viewBox="0 0 52 64"
                  aria-hidden="true"
                  className="block drop-shadow-[0_8px_10px_rgba(29,36,23,.35)]"
                >
                  <path
                    d="M26 62S3 38.5 3 26a23 23 0 0 1 46 0c0 12.5-23 36-23 36Z"
                    fill={c}
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="absolute top-[7px] left-[7px] grid size-[38px] place-items-center overflow-hidden rounded-full bg-sand">
                  {p.photo ? (
                    <img src={p.photo.src} alt="" className="size-full object-cover" />
                  ) : (
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      style={{ color: "#9a4c15" }}
                    >
                      <path
                        d="M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6ZM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                {/* Nom et statut, à droite de la tête de l'épingle. */}
                <span className="absolute top-[9px] left-[calc(100%+6px)] flex flex-col items-start rounded-[10px] bg-ink px-2.5 py-1 text-left whitespace-nowrap text-sand shadow-[0_6px_14px_rgba(29,36,23,.25)]">
                  <span className="text-[13px] leading-tight font-bold">{p.pin}</span>
                  <span className="flex items-center gap-1 text-[11px] leading-tight font-semibold opacity-85">
                    <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: c }} />
                    {statusText[p.status]}
                  </span>
                </span>
              </span>
              {/* Ombre au sol, sous la pointe. */}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-1/2 h-2 w-5 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(29,36,23,.45),transparent)]"
              />
            </button>
          );
        })}

      {/* Fiche du lieu choisi */}
      {state === "ready" && cur && (curPos || small) && (
        <article
          key={cur.id}
          className={cn(
            "sticker absolute z-[4] flex flex-col overflow-hidden bg-white text-ink",
            small ? "inset-x-3 bottom-3" : "",
          )}
          style={
            small
              ? { animation: "afaPop .35s both" }
              : {
                  width: CARD_W,
                  left: cardLeft,
                  top: cardTop,
                  animation: "afaPop .35s both",
                }
          }
        >
          {/* Bandeau AFA : logo et slogan. */}
          <div className="flex items-center gap-2.5 bg-forest py-2 pr-12 pl-3 text-sand">
            <img
              src={site.logos.seal}
              alt=""
              width={28}
              height={28}
              className="size-7 flex-none rounded-full bg-white"
            />
            <p className="text-[12.5px] leading-tight font-semibold">
              <span className="font-extrabold">ONG AFA</span> · {site.slogan}
            </p>
          </div>
          {cur.photo && !small && (
            <div className="relative h-[140px] border-b-[1.5px] border-ink">
              <img src={cur.photo.src} alt={cur.photo.alt} className="size-full object-cover" />
              <span className="absolute top-2.5 right-2.5 rounded-lg bg-white px-2.5 py-1 text-[12px] font-semibold">
                {statusText[cur.status]}
              </span>
            </div>
          )}
          <div className="flex flex-col gap-2 p-4">
            {(!cur.photo || small) && (
              <span
                className={cn(
                  "self-start rounded-full px-2.5 py-1 text-[12px] font-semibold",
                  cur.status === "active" ? "bg-afa text-white" : "bg-accent text-ink",
                )}
              >
                {statusText[cur.status]}
              </span>
            )}
            <h3 className="text-[20px] leading-[1.1] font-extrabold tracking-[-0.02em]">{cur.name}</h3>
            <p className="flex items-center gap-1.5 text-[14px] text-ink-soft">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="12" cy="9.5" r="2.4" fill="currentColor" />
              </svg>
              {cur.where}
            </p>
            {!small && <p className="text-[14.5px] leading-[1.45] text-ink-soft">{cur.text}</p>}
            {cur.status === "active" && (
              <ul className="flex flex-wrap gap-1.5" aria-label="Bilan déclaré">
                {cur.facts.map((f) => (
                  <li key={f} className="rounded-lg bg-cream px-2.5 py-1 text-[12.5px] font-bold">
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-1 flex items-center justify-between gap-3 border-t-[1.5px] border-rule pt-3">
              <span className="text-[12px] text-ink-soft">
                {cur.status === "active" ? `${results.period} · ${results.source}` : "Annoncé par l'ONG AFA"}
              </span>
              <Link
                href={cur.cta.href}
                onClick={(e) => {
                  // Page /carte : les étapes vivent dans le panneau pliant ; on l'ouvre au bon volet.
                  const volet = page ? document.getElementById("chronologie") : null;
                  if (cur.cta.href.endsWith("#chronologie") && volet instanceof HTMLDetailsElement) {
                    e.preventDefault();
                    volet.open = true;
                    setDeplie(true);
                    if (small) setOpen(null);
                    // Après le dépliage du panneau (0,5 s) : le volet en vue.
                    // Défilement limité au panneau (la page et la carte ne bougent pas).
                    window.setTimeout(() => {
                      const box = volet.closest<HTMLElement>("[data-panneau-defile]");
                      if (!box) return;
                      const dy = volet.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
                      box.scrollBy({ top: dy, behavior: "smooth" });
                    }, 550);
                  }
                }}
                className="inline-flex min-h-11 flex-none items-center rounded-full border-[1.5px] border-ink px-4 text-[14px] font-semibold hover:bg-ink hover:text-sand"
              >
                {cur.cta.label}
              </Link>
            </div>
          </div>
          {small && (
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Fermer la fiche"
              className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center text-[24px] leading-none text-sand"
            >
              ×
            </button>
          )}
        </article>
      )}

      {page ? (
        /* Page /carte : panneau pliant posé sur la carte plein écran. */
        <div
          ref={headRef}
          className="tm-panel absolute top-[108px] left-4 z-[5] flex max-h-[calc(100%-124px)] w-[min(380px,calc(100%-32px))] flex-col overflow-hidden rounded-[24px] app:inset-x-3 app:top-3 app:w-auto"
        >
          <div className="flex items-start gap-3 px-4 pt-4">
            <div className="min-w-0 flex-1">{children}</div>
            <button
              type="button"
              aria-expanded={deplie}
              aria-controls="carte-details"
              onClick={() => setDeplie(!deplie)}
              className="inline-flex min-h-11 flex-none cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-current/25 px-3.5 text-[14px] font-semibold hover:bg-ink/5"
            >
              {deplie ? "Réduire" : "Détails"}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={cn("transition-transform duration-300", deplie && "rotate-180")}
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
            </button>
          </div>
          <ul
            aria-label="Légende"
            className="flex flex-wrap gap-x-4 gap-y-1 px-4 pt-2 pb-3.5 text-[13px] font-semibold"
          >
            {(Object.keys(statusText) as Status[]).map((st) => (
              <li key={st} className="flex items-center gap-1.5">
                <svg width="12" height="15" viewBox="0 0 52 64" aria-hidden="true">
                  <path d="M26 62S3 38.5 3 26a23 23 0 0 1 46 0c0 12.5-23 36-23 36Z" fill={pinColor[st]} />
                </svg>
                {statusText[st]}
              </li>
            ))}
          </ul>
          <div
            className={cn(
              "grid min-h-0 transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.85,.2,1)]",
              deplie ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div id="carte-details" className="min-h-0 overflow-hidden" inert={!deplie}>
              <div
                data-panneau-defile=""
                className="flex max-h-[min(62svh,600px)] flex-col gap-4 overflow-y-auto border-t border-current/12 px-4 pt-4 pb-8 [mask-image:linear-gradient(#000_calc(100%-28px),transparent)] app:max-h-[calc(100svh-300px)]"
              >
                <form
                  role="search"
                  aria-label="Filtrer les lieux AFA"
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyFilters(region, status);
                  }}
                  className={cn(
                    "pointer-events-auto flex w-full items-center gap-1 rounded-[22px] border-[1.5px] border-ink bg-white p-1.5 pl-2 text-left text-ink",
                    page ? "" : "mt-2 max-w-[560px] shadow-[0_10px_30px_rgba(29,36,23,.16)]",
                  )}
                >
                  <label className="flex min-w-0 flex-1 flex-col px-2.5 py-1">
                    <span className="text-[12px] text-ink-soft">Région</span>
                    <select
                      value={region}
                      onChange={(e) => {
                        const v = e.target.value as typeof region;
                        setRegion(v);
                        applyFilters(v, status);
                      }}
                      className="min-h-7 w-full cursor-pointer bg-transparent text-[15px] font-bold"
                    >
                      <option value="all">Toutes</option>
                      {places.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.pin}
                        </option>
                      ))}
                    </select>
                  </label>
                  <span aria-hidden="true" className="h-9 w-px bg-rule" />
                  <label className="flex min-w-0 flex-1 flex-col px-2.5 py-1">
                    <span className="text-[12px] text-ink-soft">Statut</span>
                    <select
                      value={status}
                      onChange={(e) => {
                        const v = e.target.value as typeof status;
                        setStatus(v);
                        applyFilters(region, v);
                      }}
                      className="min-h-7 w-full cursor-pointer bg-transparent text-[15px] font-bold"
                    >
                      <option value="all">Tous</option>
                      <option value="active">Implantée</option>
                      <option value="upcoming">En cours</option>
                    </select>
                  </label>
                  <button
                    type="submit"
                    aria-label="Centrer la carte sur la sélection"
                    className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-ink text-sand hover:bg-forest"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                      <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </button>
                </form>
                {visible.length === 0 && (
                  <p
                    role="status"
                    className="pointer-events-auto rounded-full bg-white px-4 py-2 text-[14px] font-bold text-ink"
                  >
                    Aucun lieu AFA ne correspond à ces filtres.
                  </p>
                )}
                {details}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Accueil : titre et barre de filtres centrés en haut de la carte. */
        <div
          ref={headRef}
          className="pointer-events-none relative z-[5] mx-auto flex max-w-[900px] flex-col items-center gap-4 px-[clamp(16px,4vw,48px)] pt-[clamp(28px,5vw,72px)] text-center"
        >
          <div className="pointer-events-auto flex flex-col items-center gap-3.5">{children}</div>
          <form
            role="search"
            aria-label="Filtrer les lieux AFA"
            onSubmit={(e) => {
              e.preventDefault();
              applyFilters(region, status);
            }}
            className={cn(
              "pointer-events-auto flex w-full items-center gap-1 rounded-[22px] border-[1.5px] border-ink bg-white p-1.5 pl-2 text-left text-ink",
              page ? "" : "mt-2 max-w-[560px] shadow-[0_10px_30px_rgba(29,36,23,.16)]",
            )}
          >
            <label className="flex min-w-0 flex-1 flex-col px-2.5 py-1">
              <span className="text-[12px] text-ink-soft">Région</span>
              <select
                value={region}
                onChange={(e) => {
                  const v = e.target.value as typeof region;
                  setRegion(v);
                  applyFilters(v, status);
                }}
                className="min-h-7 w-full cursor-pointer bg-transparent text-[15px] font-bold"
              >
                <option value="all">Toutes</option>
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.pin}
                  </option>
                ))}
              </select>
            </label>
            <span aria-hidden="true" className="h-9 w-px bg-rule" />
            <label className="flex min-w-0 flex-1 flex-col px-2.5 py-1">
              <span className="text-[12px] text-ink-soft">Statut</span>
              <select
                value={status}
                onChange={(e) => {
                  const v = e.target.value as typeof status;
                  setStatus(v);
                  applyFilters(region, v);
                }}
                className="min-h-7 w-full cursor-pointer bg-transparent text-[15px] font-bold"
              >
                <option value="all">Tous</option>
                <option value="active">Implantée</option>
                <option value="upcoming">En cours</option>
              </select>
            </label>
            <button
              type="submit"
              aria-label="Centrer la carte sur la sélection"
              className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-ink text-sand hover:bg-forest"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </form>
          {visible.length === 0 && (
            <p
              role="status"
              className="pointer-events-auto rounded-full bg-white px-4 py-2 text-[14px] font-bold text-ink"
            >
              Aucun lieu AFA ne correspond à ces filtres.
            </p>
          )}
        </div>
      )}

      {/* Zoom */}
      {state === "ready" && !small && (
        <div
          className={cn(
            "absolute z-[5] flex flex-col gap-2",
            page ? "right-4 bottom-12" : "bottom-10 left-4",
          )}
        >
          <MapButton label="Zoomer" onClick={() => zoom(0.8)}>
            +
          </MapButton>
          <MapButton label="Dézoomer" onClick={() => zoom(-0.8)}>
            −
          </MapButton>
          <MapButton
            label="Revenir à la vue d'ensemble"
            onClick={() => frame(visible.length ? visible : places)}
          >
            ⌂
          </MapButton>
        </div>
      )}

      {/* Chargement / erreur */}
      {state !== "ready" && (
        <p
          role="status"
          className="absolute bottom-[18%] left-1/2 z-[5] -translate-x-1/2 rounded-full border-[1.5px] border-ink bg-white px-4 py-2 text-center text-[14px] font-bold text-ink"
        >
          {state === "error"
            ? "La carte ne peut pas s'afficher pour le moment (connexion)."
            : "Chargement de la carte…"}
        </p>
      )}
    </div>
  );
}

function MapButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-11 cursor-pointer place-items-center rounded-full border-[1.5px] border-ink bg-white text-[20px] font-bold text-ink shadow-[0_4px_0_#1d2417] hover:bg-sand"
    >
      {children}
    </button>
  );
}
