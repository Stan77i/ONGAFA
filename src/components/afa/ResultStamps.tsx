"use client";

import { useAppMode } from "@/components/app/appMode";
import { results } from "@/content/afa";
import { Declared } from "./ui";

const ROT = [-1.5, 1, -0.8];
/** Téléphone : tampons empilés, rotations plus discrètes. */
const ROT_APP = [-1.2, 0.8, -0.6];

/** Résultats déclarés par l'ONG, en « tampons » (Manioc, panneau forêt). */
export function ResultStamps() {
  const app = useAppMode();
  return (
    <>
      <div className="mt-[clamp(40px,5vw,64px)] grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-[clamp(18px,2.5vw,32px)] border-t-[1.5px] border-sand/20 pt-[clamp(32px,3.5vw,48px)] app:mt-8 app:flex app:flex-col app:gap-[26px] app:pt-[30px]">
        {results.items.map((r, i) => (
          <div
            key={r.label}
            className="relative flex flex-col gap-2 rounded-[18px] border-[2.5px] border-accent px-[22px] pt-[22px] pb-5 outline-[1.5px] outline-offset-[5px] outline-accent/55 outline-solid"
            style={{ rotate: `${(app ? ROT_APP : ROT)[i % ROT.length]}deg` }}
          >
            <span className="absolute -top-[13px] left-[18px] bg-forest px-2 text-[11px] app:text-[10px] font-extrabold tracking-[0.16em] text-mint uppercase">
              Déclaré · ONG AFA
            </span>
            <p className="font-ink text-[clamp(34px,3.4vw,52px)] leading-[1.05] text-accent app:text-[36px]">
              {r.value}
            </p>
            <p className="text-[17px] leading-[1.4] app:text-[16px]">{r.label}</p>
          </div>
        ))}
      </div>
      <Declared className="mt-[22px] text-[14px] text-mint app:text-[13px]" />
    </>
  );
}
