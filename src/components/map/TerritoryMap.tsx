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
 * sombre la nuit. Seuls les lieux réels sont épinglés : la région du N'Zi (implantée, épingle au chef-lieu)
 * et la Nawa (prochaine étape, épingle à Soubré). Une fiche s'ouvre sur l'épingle choisie ; la barre du
 * haut filtre par région et par statut, puis recentre la carte.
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
    facts: ["Prochaine étape"],
    cta: { label: "Voir les étapes", href: "/carte#chronologie" },
  },
];

const statusText: Record<Status, string> = { active: "Implantée", upcoming: "Prochaine étape" };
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
  className,
}: {
  variant: "section" | "page";
  /** Titre et texte posés en haut de la carte. */
  children: ReactNode;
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
    const top = Math.max(40, Math.min(head, h - bottom - 120));
    const side = small ? 70 : Math.min(CARD_W + 80, w / 3);
    return { top, bottom, left: side, right: side };
  }, []);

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
  const CARD_H = cur?.photo ? 400 : 260;
  // Fiche à côté de l'épingle : à droite s'il y a la place, sinon à gauche ; verticalement centrée.
  const cardRight = curPos ? curPos.x + 44 + CARD_W < size.w - 12 : true;
  const cardLeft = curPos ? (cardRight ? curPos.x + 44 : Math.max(12, curPos.x - 44 - CARD_W)) : 0;
  const cardTop = curPos ? Math.min(Math.max(curPos.y - CARD_H / 2, 12), size.h - CARD_H - 12) : 0;

  const a = pos.nzi;
  const b = pos.nawa;
  const showRoute = state === "ready" && a && b && visible.length === 2;

  return (
    <div
      ref={rootRef}
      className={cn(
        "territory relative isolate overflow-hidden",
        page
          ? "h-[calc(100svh-24px)] min-h-[640px] app:h-[calc(100svh-env(safe-area-inset-top)-68px-6.5rem-env(safe-area-inset-bottom)-16px)] app:min-h-[540px]"
          : "h-[max(760px,92svh)] max-h-[980px]",
        className,
      )}
    >
      {/* Fond de carte */}
      {/* MapLibre impose « position: relative » à son conteneur : il vit dans un cadre absolu. */}
      <div className="absolute inset-0 bg-(--tm-bg)">
        <div ref={mapEl} className="size-full" aria-hidden={state !== "ready"} />
      </div>

      {/* Fondu du haut : le titre reste lisible sur la carte. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-[1] bg-[linear-gradient(var(--tm-bg)_35%,transparent)]",
          page ? "h-[min(36%,300px)] app:h-[min(30%,190px)]" : "h-[min(58%,520px)]",
        )}
      />

      {/* Itinéraire N'Zi → Nawa */}
      {showRoute && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] size-full overflow-visible"
        >
          <path
            d={`M${a.x},${a.y} Q${(a.x + b.x) / 2 - (b.y - a.y) * 0.25},${(a.y + b.y) / 2 + (b.x - a.x) * 0.25} ${b.x},${b.y}`}
            fill="none"
            stroke="#df8433"
            strokeWidth={2.5}
            strokeDasharray="2 7"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Épingles */}
      {state === "ready" &&
        visible.map((p) => {
          const q = pos[p.id];
          if (!q) return null;
          const on = open === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setOpen(on ? null : p.id)}
              aria-pressed={on}
              aria-label={`${p.name} : ${statusText[p.status]}`}
              className="group absolute z-[3] flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-1.5"
              style={{ left: q.x, top: q.y }}
            >
              <span
                className={cn(
                  "grid size-14 place-items-center overflow-hidden rounded-full border-[3px] bg-sand shadow-[0_8px_18px_rgba(29,36,23,.28)] transition-transform duration-300",
                  p.status === "active" ? "border-white ring-2 ring-afa" : "border-dashed border-accent",
                  on && "ring-4",
                )}
              >
                {p.photo ? (
                  <img src={p.photo.src} alt="" className="size-full object-cover" />
                ) : (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="text-accent-text"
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
              <span className="rounded-lg bg-ink px-2.5 py-0.5 text-[12px] font-semibold text-sand">
                {p.pin}
              </span>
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
          {cur.photo && !small && (
            <div className="relative h-[150px] border-b-[1.5px] border-ink">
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
                  cur.status === "active" ? "bg-afa text-white" : "border-[1.5px] border-dashed border-ink",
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
              className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full text-[22px] leading-none"
            >
              ×
            </button>
          )}
        </article>
      )}

      {/* Titre et barre de filtres */}
      <div
        ref={headRef}
        className={cn(
          "pointer-events-none relative z-[5] mx-auto flex max-w-[900px] flex-col items-center gap-4 px-[clamp(16px,4vw,48px)] text-center",
          page ? "gap-3 pt-[clamp(104px,8vw,120px)] app:pt-4" : "pt-[clamp(28px,5vw,72px)]",
        )}
      >
        <div className="pointer-events-auto flex flex-col items-center gap-3.5">{children}</div>
        <form
          role="search"
          aria-label="Filtrer les lieux AFA"
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters(region, status);
          }}
          className="pointer-events-auto mt-2 flex w-full max-w-[560px] items-center gap-1 rounded-[22px] border-[1.5px] border-ink bg-white p-1.5 pl-2 text-left text-ink shadow-[0_10px_30px_rgba(29,36,23,.16)]"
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
              <option value="upcoming">Prochaine étape</option>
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

      {/* Zoom */}
      {state === "ready" && !small && (
        <div className="absolute bottom-10 left-4 z-[5] flex flex-col gap-2">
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
