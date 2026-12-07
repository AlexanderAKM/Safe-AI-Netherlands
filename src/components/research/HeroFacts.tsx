"use client";

import { useTranslations } from "next-intl";
import { useLiveTracker } from "@/components/research/useLiveTracker";
import { publications, supervisors } from "@/data/research";
import { projectHubStats } from "@/data/projects";

/* Counted rather than typed. The old hero carried "6+ Active Projects  ·  20+
   Researchers  ·  12+ Publications", and two of the three traced to nothing
   while the third contradicted the exact twelve papers this page lists. A
   number on this page has to be checkable by the reader, because the reader
   is the sort who checks.

   So each number counts the section it links down to. Open projects come
   from the same list the projects section shows: the Project Team's tracker,
   or the hand-kept list when the tracker cannot be loaded. Supervisors are
   the people in the supervisor list (src/data/research.ts), all of them,
   so the number is the count of faces the reader finds under it. It used to
   count the names in front of open projects in the tracker instead, which
   left out supervisors without an open project and could disagree with the
   list it links to (9 above a list of 13).

   The quiet version of a stat row: checkable facts on a hairline. The
   separators are drawn rather than typed, so a screen reader reads the facts
   and not the middots.

   Its words are projectHub.facts; the page wraps it in <ClientMessages>. */
export default function HeroFacts() {
  const t = useTranslations("projectHub.facts");
  const { tracker, source } = useLiveTracker();
  const open = tracker.projects.filter((project) => project.status === "open");
  const stats =
    source === "unavailable"
      ? projectHubStats()
      : {
          openProjects: open.length,
          supervisors: supervisors.length,
          publications: publications.length,
        };
  const facts = [
    { text: t("openProjects", { count: stats.openProjects }), href: "#projects" },
    { text: t("supervisors", { count: stats.supervisors }), href: "#supervisors" },
    { text: t("publications", { count: stats.publications }), href: "#publications" },
    { text: t("rolling") },
  ];

  return (
    <ul role="list" className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-navy/14 pt-4">
      {facts.map((fact, i) => (
        <li key={fact.href ?? fact.text} className="flex items-center gap-3">
          {i > 0 ? <span aria-hidden="true" className="text-navy/25">·</span> : null}
          {fact.href ? (
            <a
              href={fact.href}
              className="font-sans text-footnote text-navy/65 underline decoration-navy/15 underline-offset-4 hover:text-navy hover:decoration-navy focus-visible:decoration-navy"
            >
              {fact.text}
            </a>
          ) : (
            <span className="font-sans text-footnote text-navy/65">{fact.text}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
