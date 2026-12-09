"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr";

import { Count, chipClass } from "@/components/research/ProjectBrowser";
import type { FilterGroup } from "@/components/research/projectFilters";

/* The five filter groups under the search, as a ruled table: from md each
   group is a row, its name on the left and its answers as chips on the
   right, with a hairline between rows. On a phone each row folds to its
   name, with how many answers are chosen in it, so the filters take a few
   lines and the projects stay near the top; tapping a name opens its chips.
   The fold is a button with aria-expanded, not a <details>, because from md
   every group is open and has nothing to fold.

   Every chip shows how many projects it would leave. An answer that would
   leave none is not offered, unless it is chosen, so it can be cleared. */

export type FilterOption = {
  value: string;
  label: string;
  /* "en" for a label shown as Airtable writes it (a tag the site has no
     words for yet, a chapter's name). */
  lang?: string;
  n: number;
  on: boolean;
};

export type FilterGroupView = {
  group: FilterGroup;
  label: string;
  options: FilterOption[];
};

export default function ProjectFilterPanel({
  groups,
  onToggle,
}: {
  groups: FilterGroupView[];
  onToggle: (group: FilterGroup, value: string) => void;
}) {
  const t = useTranslations("projectHub.tracker.filters");
  const [open, setOpen] = useState<FilterGroup[]>([]);

  return (
    <div className="flex flex-col">
      {groups.map(({ group, label, options }) => {
        const shown = options.filter((option) => option.n > 0 || option.on);
        const chosen = options.filter((option) => option.on).length;
        const isOpen = open.includes(group);
        const id = `project-filter-${group}`;
        return (
          <div
            key={group}
            className="border-t border-navy/10 md:grid md:grid-cols-[136px_minmax(0,1fr)] md:gap-6 md:py-3.5"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setOpen(isOpen ? open.filter((g) => g !== group) : [...open, group])}
              className="flex min-h-[48px] w-full items-center justify-between gap-4 text-left text-label text-navy md:hidden"
            >
              {label}
              <span className="flex items-center gap-3">
                {chosen > 0 && <span className="text-caption text-orange-ink">{t("chosen", { count: chosen })}</span>}
                <CaretDownIcon
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className={`text-navy/60 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
              </span>
            </button>
            <p aria-hidden="true" className="hidden pt-2.5 font-sans text-footnote text-navy/60 md:block">
              {label}
            </p>
            <div
              id={id}
              role="group"
              aria-label={label}
              className={`${isOpen ? "flex" : "hidden"} flex-wrap gap-2 pb-4 md:flex md:pb-0`}
            >
              {shown.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={option.on}
                  onClick={() => onToggle(group, option.value)}
                  className={chipClass(option.on)}
                >
                  <span lang={option.lang}>{option.label}</span>
                  <Count n={option.n} active={option.on} />
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
