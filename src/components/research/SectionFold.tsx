import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";

/* The Project Hub page's fold. The page is open: it folds only a long list
   whose best part is already shown, which today is the full record of
   publications under the hall of fame's featured papers. It is the house
   disclosure row from the careers pages (a hairline, a caret that turns),
   full width, with a label that says what is inside. Nothing inside folds
   again.

   A named group (group/fold), because what it folds can have groups of its
   own, and an unnamed group would light up all their hover states at once.
   Links into a fold are opened by <OpenOnHash>. */
export default function SectionFold({
  id,
  label,
  tone = "paper",
  className = "",
  children,
}: {
  id?: string;
  label: string;
  tone?: "paper" | "navy";
  className?: string;
  children: ReactNode;
}) {
  const navy = tone === "navy";
  return (
    <details id={id} className={`group/fold scroll-mt-36 ${className}`}>
      <summary
        className={`flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 border-y py-4 [&::-webkit-details-marker]:hidden [&:hover>span]:decoration-current ${
          navy ? "border-white/15" : "border-navy/14"
        }`}
      >
        <span
          className={`font-sans text-label underline decoration-transparent underline-offset-4 transition-colors duration-200 ${
            navy ? "text-white" : "text-navy"
          }`}
        >
          {label}
        </span>
        <CaretDown
          size={14}
          weight="bold"
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-300 group-open/fold:rotate-180 ${
            navy ? "text-white/60" : "text-navy/50"
          }`}
        />
      </summary>
      <div className="pt-10 md:pt-12">{children}</div>
    </details>
  );
}
