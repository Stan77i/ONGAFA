"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/config/site";
import { INTRO_DONE, OPEN_INSTALL, isAppMode, isIos, isStandalone, store } from "./appMode";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const noop = () => () => {};
const BENEFITS = ["Ouverture en un geste, en plein écran", "Pages déjà consultées disponibles sans réseau"];

/**
 * Panneau bas « Installer AFA ». Android/Chrome : vraie invite (`beforeinstallprompt`).
 * iOS : explication « Partager → Sur l'écran d'accueil ». Proposé ~3 s après l'entrée dans l'app,
 * plus jamais après « Plus tard » ; toujours accessible depuis le menu (événement OPEN_INSTALL).
 */
export function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const ios = useSyncExternalStore(noop, isIos, () => false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deferredRef = useRef<InstallEvent | null>(null);

  useEffect(() => {
    if (isStandalone()) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferredRef.current = e as InstallEvent;
      setDeferred(e as InstallEvent);
    };
    const onInstalled = () => {
      store.set("afa:install", "installed");
      setOpen(false);
    };
    const onOpen = () => setOpen(true);
    let timer = 0;
    const schedule = () => {
      if (!isAppMode() || store.get("afa:install")) return;
      // Proposé d'office seulement si l'installation est réellement possible (invite reçue ou iOS).
      timer = window.setTimeout(() => (isIos() || deferredRef.current) && setOpen(true), 3000);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener(OPEN_INSTALL, onOpen);
    if (document.documentElement.dataset.intro === "1")
      window.addEventListener(INTRO_DONE, schedule, { once: true });
    else schedule();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener(OPEN_INSTALL, onOpen);
      window.removeEventListener(INTRO_DONE, schedule);
    };
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const later = () => {
    if (!store.get("afa:install")) store.set("afa:install", "later");
    setOpen(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    store.set("afa:install", outcome === "accepted" ? "installed" : "later");
    setOpen(false);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={later}
      onClick={(e) => e.target === e.currentTarget && later()}
      aria-labelledby="afa-install-title"
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none animate-[afaScreen_.5s_cubic-bezier(.2,.8,.2,1)_both] rounded-t-[28px] bg-sand p-0 text-ink backdrop:bg-night/60"
    >
      <div className="flex flex-col gap-4 px-5 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+30px)]">
        <span aria-hidden="true" className="h-[5px] w-11 self-center rounded-[3px] bg-rule" />
        <div className="flex items-center gap-3.5">
          <span className="grid size-[72px] flex-none place-items-center rounded-[18px] border-[1.5px] border-ink bg-white shadow-[0_5px_0_#1d2417]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.logos.mark} alt="" width={60} height={60} className="size-[60px] object-contain" />
          </span>
          <span className="flex flex-col gap-1">
            <span
              id="afa-install-title"
              className="text-[22px] leading-[1.05] font-extrabold tracking-[-0.02em]"
            >
              Installer AFA
            </span>
            <span className="text-[14px] font-medium text-ink-soft">
              Sur votre écran d&apos;accueil, comme une app.
            </span>
          </span>
        </div>

        {ios || !deferred ? (
          <ol className="flex list-none flex-col gap-2.5 text-[15px] leading-snug font-medium">
            {(ios
              ? [
                  "Touchez le bouton Partager du navigateur.",
                  "Choisissez « Sur l’écran d’accueil ».",
                  "Touchez « Ajouter ».",
                ]
              : [
                  "Ouvrez le menu du navigateur (⋮).",
                  "Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».",
                ]
            ).map((t, i) => (
              <li key={t} className="flex items-start gap-2.5">
                <span className="grid size-[22px] flex-none place-items-center rounded-full border-[1.5px] border-ink bg-accent text-[12px] font-black">
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
        ) : (
          <ul className="flex list-none flex-col gap-2.5 text-[15px] leading-snug font-medium">
            {BENEFITS.map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid size-[22px] flex-none place-items-center rounded-full border-[1.5px] border-ink bg-accent text-[12px] font-black"
                >
                  ✓
                </span>
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={later}
            className={`min-h-14 cursor-pointer rounded-full border-2 border-ink px-5 text-[16px] font-extrabold ${ios || !deferred ? "flex-1" : ""}`}
          >
            {ios || !deferred ? "Compris" : "Plus tard"}
          </button>
          {deferred && !ios && (
            <button
              type="button"
              onClick={install}
              className="min-h-14 flex-1 cursor-pointer rounded-full border-[1.5px] border-ink bg-accent text-[17px] font-extrabold hover:bg-accent-hover"
            >
              Installer
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
