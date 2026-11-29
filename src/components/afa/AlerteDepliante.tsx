"use client";

import { useId, useState } from "react";

/**
 * Alerte repliable (Manioc, sécurité alimentaire). Repliée, la règle reste lisible en une ligne ;
 * dépliée, elle montre l'explication et les procédés. Distincte des piles pliantes : bandeau encre
 * à liseré « danger », un seul bloc.
 */
export function AlerteDepliante({
  titre,
  regle,
  texte,
  procedes,
  procedesTitre,
}: {
  titre: string;
  /** Visible même repliée. */
  regle: string;
  texte: string;
  procedes: readonly string[];
  procedesTitre: string;
}) {
  const id = useId();
  const [ouvert, setOuvert] = useState(false);

  return (
    <div
      role="note"
      data-spot
      className="rm-fast relative mt-4 overflow-hidden rounded-[22px] border-[1.5px] border-[#1d2417] bg-[#1d2417] text-[#f7f2e8] shadow-[0_14px_30px_-18px_rgba(11,15,8,.7)]"
    >
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls={id}
        className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#df8433] sm:gap-4 sm:px-5"
      >
        <span className="grid size-12 flex-none place-items-center rounded-full bg-[#df8433]">
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M12 3.5 L21.5 20 H2.5 Z"
              fill="#f7f2e8"
              stroke="#1d2417"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M12 9.5 V14" stroke="#1d2417" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="12" cy="17" r="1.3" fill="#1d2417" />
          </svg>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[13px] font-extrabold text-[#df8433]">{titre}</span>
          <span className="text-[17px] leading-snug font-bold text-pretty">{regle}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-10 flex-none place-items-center rounded-full border-[1.5px] border-[#f7f2e8]/40 transition-transform duration-300"
          style={{ transform: ouvert ? "rotate(45deg)" : undefined }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 2 V14 M2 8 H14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="sr-only">{ouvert ? "Replier" : "Lire la suite"}</span>
      </button>

      <div
        id={id}
        className="grid transition-[grid-template-rows] duration-400 ease-[cubic-bezier(.2,.85,.2,1)]"
        style={{ gridTemplateRows: ouvert ? "1fr" : "0fr" }}
      >
        <div className="min-h-0 overflow-hidden" inert={!ouvert}>
          <div className="flex flex-col gap-3.5 border-t border-dashed border-[#f7f2e8]/25 px-4 pt-4 pb-5 sm:px-5 sm:pl-[82px]">
            <p className="max-w-[62ch] text-[16px] leading-normal text-[#f7f2e8]/90">{texte}</p>
            <p className="text-[13px] font-extrabold text-[#a9c98f]">{procedesTitre}</p>
            <ul className="flex flex-wrap gap-2">
              {procedes.map((p) => (
                <li
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f2e8] py-1.5 pr-3.5 pl-2 text-[14px] font-bold text-[#1d2417]"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                    <circle cx="9" cy="9" r="8" fill="#59883c" />
                    <path
                      d="M5.5 9.3 L7.8 11.6 L12.5 6.6"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-[7px]"
        style={{
          background: "repeating-linear-gradient(-45deg,#df8433 0 10px,#1d2417 10px 20px)",
        }}
      />
    </div>
  );
}
