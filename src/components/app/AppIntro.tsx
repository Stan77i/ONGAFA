"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/config/site";
import { AfaIcon } from "@/components/afa/icons";
import { AfaMap } from "@/components/map/AfaMap";
import { INTRO_DONE, store } from "./appMode";
import { InkBrush, Scribble } from "./InkBrush";

const noop = () => () => {};
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const RULES = [
  { icon: "calendar", label: "Daté" },
  { icon: "search", label: "Sourcé" },
  { icon: "badge", label: "Vérifié" },
] as const;

/**
 * Première visite sur téléphone : écran de lancement (~2,2 s) puis présentation en 3 écrans
 * (« Passer » à tout moment). Mémorisé (localStorage `afa:intro`). Visible seulement si le
 * script de <head> a posé `data-intro` (CSS `.afa-intro`), donc jamais sur ordinateur.
 */
export function AppIntro() {
  const [phase, setPhase] = useState<"splash" | "onboard" | "done">("splash");
  const [slide, setSlide] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Serveur : rendu (masqué par CSS sans data-intro) pour éviter tout flash ; client : lu sur <html>.
  const needed = useSyncExternalStore(
    noop,
    () => document.documentElement.dataset.intro === "1",
    () => true,
  );

  useEffect(() => {
    if (!needed) return;
    const t = window.setTimeout(() => setPhase("onboard"), 2200);
    return () => window.clearTimeout(t);
  }, [needed]);

  useEffect(() => {
    if (phase === "onboard") nextRef.current?.focus();
  }, [phase, slide]);

  if (!needed || phase === "done") return null;

  const enter = () => {
    store.set("afa:intro", "1");
    delete document.documentElement.dataset.intro;
    setPhase("done");
    window.dispatchEvent(new Event(INTRO_DONE));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Présentation de l'${site.shortName}`}
      className="afa-intro fixed inset-0 z-[90] flex-col bg-ink text-sand"
    >
      {phase === "splash" ? (
        // Toucher l'écran de lancement passe directement à la présentation.
        <div
          onClick={() => setPhase("onboard")}
          className="flex flex-1 flex-col items-center justify-center gap-[22px]"
        >
          <div className="relative size-[140px] animate-[afaPop_.7s_cubic-bezier(.2,.8,.2,1)_both]">
            <span className="absolute inset-0 animate-[afaPulse_2.4s_cubic-bezier(.2,.6,.3,1)_infinite] rounded-full border-[3px] border-accent" />
            <span className="absolute inset-0 grid place-items-center rounded-full bg-white shadow-[0_8px_0_#0b0f08]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={site.logos.mark}
                alt={site.shortName}
                width={128}
                height={128}
                className="size-32 object-contain"
              />
            </span>
          </div>
          <span className="animate-[afaPop_.6s_.3s_both] text-[26px] font-black tracking-[-0.02em]">
            <InkBrush delay={0.6}>{site.shortName}</InkBrush>
          </span>
          <span className="hand max-w-[280px] animate-[afaPop_.6s_.5s_both] text-center text-[34px] leading-none text-accent">
            {site.slogan}
          </span>
          <span className="mt-2.5 h-1 w-[140px] overflow-hidden rounded-sm bg-sand/15">
            <span className="block h-full origin-left animate-[afaFill_2s_cubic-bezier(.6,0,.3,1)_both] bg-mint" />
          </span>
        </div>
      ) : (
        <div className="flex flex-1 flex-col px-5 pt-[calc(env(safe-area-inset-top)+8px)] pb-[calc(env(safe-area-inset-bottom)+30px)] animate-[afaScreen_.5s_both]">
          <div className="flex min-h-12 justify-end">
            <button
              type="button"
              onClick={enter}
              className="min-h-11 cursor-pointer rounded-full border border-sand/35 px-4 text-[14px] font-bold"
            >
              Passer
            </button>
          </div>
          <div key={slide} className="flex flex-1 flex-col justify-center gap-5 animate-[afaScreen_.5s_both]">
            {slide === 0 && (
              <>
                <div className="overflow-hidden rounded-[28px] bg-white pt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${BASE}/photos/femmes-groupe-560.webp`}
                    alt="Productrices tenant maïs et manioc"
                    className="block max-h-[38vh] w-full object-contain"
                  />
                </div>
                <h2 className="ink-title text-[56px] leading-[.95] text-white">
                  Je suis <span className="text-accent">AFA.</span>
                </h2>
                <Scribble />
                <p className="text-[17px] leading-normal text-cream">
                  Des femmes qui structurent la filière manioc en Côte d&apos;Ivoire, de la plantation à la
                  transformation, depuis 2016.
                </p>
              </>
            )}
            {slide === 1 && (
              <>
                <div className="flex flex-col gap-3 rounded-[28px] bg-sand px-5 py-7">
                  {RULES.map((r) => (
                    <div
                      key={r.label}
                      className="flex items-center gap-3.5 rounded-[18px] border-[1.5px] border-ink bg-white px-3.5 py-3 text-ink shadow-[0_5px_0_#1d2417]"
                    >
                      <AfaIcon name={r.icon} size={40} />
                      <span className="text-[22px] font-extrabold tracking-[-0.02em]">{r.label}</span>
                    </div>
                  ))}
                </div>
                <h2 className="text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-white">
                  Le vivrier,{" "}
                  <span className="hand text-[52px] leading-[.8] tracking-normal text-accent">en vrai.</span>
                </h2>
                <p className="text-[17px] leading-normal text-cream">
                  La veille et les prix du vivrier, toujours avec leur date et leur source.
                </p>
              </>
            )}
            {slide === 2 && (
              <>
                <div className="pointer-events-none overflow-hidden rounded-[28px]" aria-hidden="true">
                  <AfaMap mode="teaser" className="relative block h-[34vh] min-h-[220px]" />
                </div>
                <h2 className="text-[40px] leading-[.98] font-extrabold tracking-[-0.035em] text-white">
                  Du N&apos;Zi à <InkBrush>tout le pays.</InkBrush>
                </h2>
                <p className="text-[17px] leading-normal text-cream">
                  Suivez le déploiement d&apos;AFA, région par région, et faites venir AFA chez vous.
                </p>
              </>
            )}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-1.5" aria-label={`Écran ${slide + 1} sur 3`} role="img">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-2 rounded transition-all duration-300 ${i === slide ? "w-7 bg-accent" : "w-2 bg-sand/30"}`}
                />
              ))}
            </div>
            <button
              ref={nextRef}
              type="button"
              onClick={() => (slide < 2 ? setSlide(slide + 1) : enter())}
              className="min-h-[58px] cursor-pointer rounded-full bg-accent px-7 text-[17px] font-extrabold text-ink active:scale-[.97]"
            >
              {slide < 2 ? "Suivant" : "Commencer"} →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
