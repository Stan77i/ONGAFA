"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

/**
 * Liste repliable sur téléphone uniquement : les `keep` premiers éléments restent visibles, les
 * suivants se déplient à la demande. Sur ordinateur, tout reste affiché et le bouton n'existe pas.
 * Réservée aux listes longues (au moins 3 éléments cachés), pas aux listes courtes.
 */
export function FoldList({
  children,
  keep,
  className,
  as: Tag = "ul",
  dark = false,
}: {
  children: ReactNode;
  keep: number;
  className?: string;
  as?: "ul" | "ol";
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<{ className?: string }>[];
  const hidden = items.length - keep;
  const fold = hidden >= 3;

  return (
    <>
      <Tag id={id} className={className}>
        {items.map((c, i) =>
          fold && !open && i >= keep
            ? cloneElement(c, { className: `${c.props.className ?? ""} app:hidden` })
            : c,
        )}
      </Tag>
      {fold && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={`hidden min-h-11 cursor-pointer items-center gap-2 self-start rounded-full border-[1.5px] px-4 text-[15px] font-bold app:inline-flex ${
            dark ? "border-sand/60 text-sand" : "border-ink text-ink"
          }`}
        >
          {open ? "Réduire" : `Voir les ${hidden} autres`}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`transition-transform ${open ? "rotate-180" : ""}`}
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
      )}
    </>
  );
}
