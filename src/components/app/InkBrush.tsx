import type { ReactNode } from "react";

const EASE = "cubic-bezier(.65,0,.35,1)";
const STROKES = [
  { d: "M8 30 C80 18 190 16 312 22", w: 16, dur: 0.7, off: 0 },
  { d: "M30 46 C110 34 210 34 300 36", w: 9, dur: 0.6, off: 0.25 },
  { d: "M120 56 C180 48 240 48 290 50", w: 5, dur: 0.5, off: 0.45 },
];

/** Trait de pinceau à 3 tracés qui se dessine sous un mot-clé (même tracé que le hero). */
export function InkBrush({
  children,
  color = "#df8433",
  delay = 0.4,
}: {
  children: ReactNode;
  color?: string;
  delay?: number;
}) {
  return (
    <span className="relative isolate inline-block whitespace-nowrap">
      {children}
      <svg
        viewBox="0 0 320 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute -bottom-[.26em] -left-[5%] -z-10 h-[.5em] w-[110%] overflow-visible"
      >
        {STROKES.map((s) => (
          <path
            key={s.d}
            d={s.d}
            fill="none"
            stroke={color}
            strokeWidth={s.w}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1}
            style={{ animation: `afaDraw ${s.dur}s ${delay + s.off}s ${EASE} forwards` }}
          />
        ))}
      </svg>
    </span>
  );
}

/** Double gribouillis sous une petite mention. */
export function Scribble({ color = "#df8433", delay = 0.4 }: { color?: string; delay?: number }) {
  return (
    <svg width="120" height="14" viewBox="0 0 120 14" aria-hidden="true" className="block" style={{ color }}>
      <path
        d="M3 9 C30 3 70 4 116 6 M10 12 C40 8 70 9 96 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        style={{ animation: `afaDraw .8s ${delay}s ${EASE} forwards` }}
      />
    </svg>
  );
}
