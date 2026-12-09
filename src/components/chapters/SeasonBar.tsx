import type { ReactNode } from "react";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export type SeasonItem = {
  /** Dates as the chapter writes them: "6 Jul – 28 Aug", "From 11 January". */
  when?: string;
  title: string;
  detail?: string;
  link?: { href: string; label: string };
};

/**
 * The chapter's season on one bar: what ran, what is running, what is next.
 *
 * It opens the "Show up this week" band (ShowUpBand's `lead`): first the
 * season, then this week. Three columns sit on a single thin bar: grey for
 * the past, orange for what is running now, dashed for what is coming. The
 * bar is the columns' own edges, so it starts at the first column and stops
 * at the last. Its left end links to the record of past events; its dashed
 * right end links down to this week's calendar, so the future runs on into
 * the heading below. "Running now" gets the widest column and the largest
 * type.
 *
 * The source order is now, next, past, so a phone and a screen reader meet
 * what can be joined first; from md up the columns are put back in time
 * order. Which item counts as "now" is set by hand in the page, like the
 * course dates are.
 */
export default function SeasonBar({
  heading,
  past,
  now,
  next,
  nowLabel,
  nextLabel,
  previousHref,
  previousLabel,
  weekHref,
  weekLabel,
  newTabLabel,
}: {
  heading: string;
  past: SeasonItem[];
  now: SeasonItem[];
  next: SeasonItem[];
  nowLabel: string;
  nextLabel: string;
  previousHref: string;
  previousLabel: string;
  /** Where this week's calendar starts, just below the bar. */
  weekHref: string;
  weekLabel: string;
  newTabLabel: string;
}) {
  return (
    <section aria-labelledby="season-heading" className="text-navy">
      <h2
        id="season-heading"
        className="mb-10 font-serif text-heading text-navy md:mb-12"
      >
        {heading}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.4fr_1fr]">
        <Column order="md:order-2" label={nowLabel} tone="now">
          {now.map((item) => (
            <Entry key={item.title} item={item} size="lg" newTabLabel={newTabLabel} />
          ))}
        </Column>
        <Column order="md:order-3" label={nextLabel} tone="next">
          {next.map((item) => (
            <Entry key={item.title} item={item} size="md" newTabLabel={newTabLabel} />
          ))}
        </Column>
        <Column order="md:order-1" tone="past">
          {past.map((item) => (
            <Entry key={item.title} item={item} size="sm" newTabLabel={newTabLabel} />
          ))}
        </Column>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-4 font-sans text-footnote">
        <a href={previousHref} className={`${LINK} text-navy/72 hover:text-navy`}>
          {previousLabel}
        </a>
        <a
          href={weekHref}
          className={`${LINK} inline-flex items-center gap-1.5 text-navy`}
        >
          {weekLabel}
          <ArrowDown size={14} weight="regular" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

const LINK =
  "underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy";

/* Every segment is 3px tall so they share a centre line; the thinner dash is
   drawn through the middle of the "next" one. */
const SEGMENT = {
  past: "block h-[3px] bg-navy/18",
  now: "block h-[3px] bg-orange",
  next: "flex h-[3px] items-center before:block before:w-full before:border-t-[1.5px] before:border-dashed before:border-navy before:content-['']",
} as const;

const LABEL = {
  past: "text-navy/65",
  now: "text-orange-ink",
  next: "text-navy",
} as const;

/* Space between columns, on the side that faces a neighbour. */
const INSET = {
  past: "md:pr-6",
  now: "md:px-6",
  next: "md:pl-6",
} as const;

function Column({
  order,
  label,
  tone,
  children,
}: {
  order: string;
  label?: string;
  tone: keyof typeof SEGMENT;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col ${order} [&+&]:mt-10 md:[&+&]:mt-0`}>
      {/* The bar segment spans the whole column, so the three meet edge to
          edge: above the column on a phone, under it from md. */}
      <span aria-hidden="true" className={`${SEGMENT[tone]} md:order-last md:mt-6`} />
      <div className={`mt-4 flex flex-1 flex-col justify-end gap-5 md:mt-0 ${INSET[tone]}`}>
        {label && (
          <p className={`-mb-4 flex items-center gap-2 font-sans text-footnote ${LABEL[tone]}`}>
            {tone === "now" && <span aria-hidden="true" className="season-live-dot" />}
            {label}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

const TITLE = {
  lg: "text-heading-sm text-navy",
  md: "text-title text-navy",
  sm: "text-kicker text-navy/80",
} as const;

function Entry({
  item,
  size,
  newTabLabel,
}: {
  item: SeasonItem;
  size: keyof typeof TITLE;
  newTabLabel: string;
}) {
  const quiet = size === "sm";
  return (
    <div className="flex flex-col gap-1">
      {item.when && (
        <p className={`font-sans text-footnote ${quiet ? "text-navy/65" : "text-navy/74"}`}>
          {item.when}
        </p>
      )}
      <h3 className={`font-serif ${TITLE[size]}`}>{item.title}</h3>
      {item.detail && (
        <p
          className={`font-sans ${quiet ? "text-footnote text-navy/65" : "text-label text-navy/74"}`}
        >
          {item.detail}
        </p>
      )}
      {item.link && (
        <a
          href={item.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`${LINK} mt-1 inline-flex items-center gap-1.5 self-start font-sans text-label text-navy`}
        >
          {item.link.label}
          <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
          <span className="sr-only"> {newTabLabel}</span>
        </a>
      )}
    </div>
  );
}
