"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { links, menuNav } from "@/config/navigation";
import { site } from "@/config/site";
import { SiteMenu } from "@/components/layout/SiteMenu";
import { NightStars } from "@/components/theme/NightSky";
import { ThemeSwitch } from "@/components/theme/ThemeToggle";

/** Sous-écrans : bouton retour vers leur onglet. */
const PARENT: Record<string, string> = {
  "/prix": "/veille",
  "/ressources": "/veille",
  "/actions": "/a-propos",
};

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/**
 * En-tête de l'application (mode `app:` uniquement) : fixe, fond encre, logo + nom de l'écran,
 * « Rejoindre » et menu ; bouton retour sur les sous-écrans ; bandeau hors connexion.
 */
export function AppHeader() {
  const raw = usePathname() || "/";
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const section = [...menuNav]
    .reverse()
    .find((i) => (i.href === "/" ? path === "/" : path.startsWith(i.href)));
  const title = path === links.join ? "Rejoindre AFA" : (section?.label ?? site.shortName);
  const parent = PARENT[path];

  return (
    <div
      className={`app-top fixed inset-x-0 top-0 z-50 hidden flex-col pt-[calc(env(safe-area-inset-top)+8px)] text-sand app:flex ${
        path === "/carte" ? "bg-[linear-gradient(rgba(20,26,16,.92),rgba(20,26,16,0))] pb-3" : "bg-ink"
      }`}
    >
      <NightStars />
      <header
        className="relative flex items-center gap-2 px-3 pb-2"
        style={{ "--hfg": "#f7f2e8" } as React.CSSProperties}
      >
        {parent ? (
          <Link
            href={parent}
            aria-label="Retour"
            className="grid size-11 flex-none place-items-center rounded-full border-[1.5px] border-sand/45"
          >
            <svg width="20" height="14" viewBox="0 0 22 14" aria-hidden="true">
              <path
                d="M21 7H2M8 1L2 7l6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        ) : (
          <Link
            href="/"
            aria-label={`${site.shortName} — accueil`}
            className="grid size-[42px] flex-none place-items-center rounded-full bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.logos.mark} alt="" width={36} height={36} className="size-9 object-contain" />
          </Link>
        )}
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="text-[17px] font-black tracking-[-0.02em]">{site.shortName}</span>
          <span className="truncate text-[11px] font-semibold text-mint">{title}</span>
        </span>
        {path !== links.join && (
          <Link
            href={links.join}
            className="inline-flex min-h-11 items-center rounded-full bg-accent px-3.5 text-[14px] font-extrabold text-ink"
          >
            Rejoindre
          </Link>
        )}
        <ThemeSwitch />
        <SiteMenu current={path} alwaysVisible appButton />
      </header>
      {!online && (
        <p
          role="status"
          className="mx-2 mb-1.5 flex items-center gap-2 rounded-full bg-harvest px-3.5 py-2 text-[13px] font-bold text-ink"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
          Hors connexion · pages déjà vues disponibles
        </p>
      )}
    </div>
  );
}
