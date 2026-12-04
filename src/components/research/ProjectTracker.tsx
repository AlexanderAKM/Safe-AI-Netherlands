"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CaretDownIcon,
  MagnifyingGlassIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
  CardCaret,
  CardDetails,
  CardToggle,
  DetailsLink,
  useCardDisclosure,
} from "@/components/research/CardDisclosure";
import CardApplyLabel from "@/components/research/CardApplyLabel";
import { Count, OWN_IDEA_MAILTO, chipClass } from "@/components/research/ProjectBrowser";
import { APPLY_PATH, PROJECTS_EMAIL, agendaOf, supervisorOf } from "@/data/research";
import {
  trackerStatuses,
  universityOrder,
  type Tracker,
  type TrackerProject,
  type TrackerStatus,
} from "@/data/tracker";
import { formatList } from "@/i18n/format";
import { Link } from "@/i18n/navigation";
import { intlLocale, type Locale } from "@/i18n/routing";

/* The Project Team's tracker, in the site's own language: a search, the
   filters, and the projects as a ruled list.

   The filters are all in sight from the start, topic first, since that is
   what most readers look for; then who can apply (a "VU Only" tag and the
   like) and thesis level, which come from the tags in Airtable; and the
   status last, whose counts are the tracker's numbers at a glance. A tag
   filter shows only once some project carries a tag for it, so an untagged
   tracker never shows filters that all say 0. As in the hand-kept browser,
   every answer shows how many projects it would leave.

   It opens on its first six, with a button for the rest. Each card opens in
   turn to more about its project (TrackerRow).

   Its words are projectHub.finder and projectHub.tracker, which the page
   hands it through <ClientMessages>. The projects themselves (titles,
   summaries, topics, details) are Airtable's, in English in every
   language. */

const PREVIEW_COUNT = 6;

/* When the tracker was last updated, fixed to Amsterdam time so the build and
   the browser write the same words. The message tracker.updated puts the
   date and the clock together, because each language writes the time its
   own way: "Updated 2 November 2026 at 14:24", "Bijgewerkt op 2 november
   2026 om 14.24 uur". */
function updatedOn(iso: string, locale: Locale) {
  const when = new Date(iso);
  const timeZone = "Europe/Amsterdam";
  const date = new Intl.DateTimeFormat(intlLocale[locale], {
    dateStyle: "long",
    timeZone,
  }).format(when);
  const clock = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(when);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    clock.find((piece) => piece.type === type)?.value ?? "";
  return { date, hour: part("hour"), minute: part("minute") };
}

/* A project with no "... Only" tag is open to everyone; one with no thesis
   tag is not a thesis. */
const EVERYONE = "everyone";
const NOT_A_THESIS = "not a thesis";
const whoOf = (project: TrackerProject) => (project.universities.length ? project.universities : [EVERYONE]);
const thesesOf = (project: TrackerProject) => (project.theses.length ? project.theses : [NOT_A_THESIS]);

/* The value of each filter's first answer, which clears the rest. */
const ALL = "all";

type Translate = (key: string, values?: Record<string, string>) => string;

/* The thesis tags the site can name in the reader's language, under
   tracker.theses. Any other tag shows as Airtable writes it. */
const THESIS_TAGS: Record<string, string> = {
  "master's thesis": "masters",
  "bachelor's thesis": "bachelors",
  "thesis (level open)": "levelOpen",
};

/* What the chips, the rows and the search call a status, a "who can apply"
   answer and a thesis tag, in the reader's language. `t` reads
   projectHub.tracker; `tFinder` projectHub.finder. */
const statusName = (status: TrackerStatus, t: Translate) =>
  t(`statuses.${trackerStatuses.find((item) => item.value === status)?.key ?? status}`);
const whoName = (who: string, tFinder: Translate) =>
  who === EVERYONE ? tFinder("who.everyone") : tFinder("who.studentsOnly", { universities: who });
function thesisName(thesis: string, t: Translate) {
  if (thesis === NOT_A_THESIS) return t("theses.none");
  const key = THESIS_TAGS[thesis.toLowerCase()];
  return key ? t(`theses.${key}`) : thesis;
}

type Labels = {
  status: (status: TrackerStatus) => string;
  who: (who: string) => string;
  thesis: (thesis: string) => string;
};

/* Universities by every name people search for: "UvA" finds a project whose
   description says "University of Amsterdam", and the other way round. */
const UNIVERSITY_NAMES: [RegExp, string][] = [
  [/vrije universiteit|\bvu\b/i, "VU Vrije Universiteit"],
  [/university of amsterdam|\buva\b/i, "UvA University of Amsterdam"],
  [/university of groningen|\brug\b/i, "RUG University of Groningen"],
  [/utrecht university|\buu\b/i, "UU Utrecht University"],
];

function matches(project: TrackerProject, query: string, labels: Labels) {
  if (!query) return true;
  const text = [
    project.title,
    ...project.supervisors,
    project.summary,
    ...(project.details ?? []),
    labels.status(project.status),
    project.universities.map(labels.who).join(" "),
    ...project.theses,
    /* The tags as the chips name them, so "scriptie" finds a thesis too. */
    ...project.theses.map(labels.thesis),
    ...project.topics,
  ].join(" ");
  const haystack = [text, ...UNIVERSITY_NAMES.filter(([pattern]) => pattern.test(text)).map(([, names]) => names)]
    .join(" ")
    .toLowerCase();
  const words = haystack.split(/[^a-z0-9]+/);
  /* Short terms ("VU", "RL", "LLM") match whole words, plural allowed, so
     "VU" finds the VU and not "vulnerability". Longer terms match anywhere,
     so "interp" still finds "interpretability". */
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) =>
      term.length <= 3 ? words.some((word) => word === term || word === `${term}s`) : haystack.includes(term),
    );
}

type Filters = {
  query: string;
  statuses: TrackerStatus[];
  who: string[];
  theses: string[];
  topics: string[];
};

const NO_FILTERS: Filters = { query: "", statuses: [], who: [], theses: [], topics: [] };

/* Within a filter one answer is enough ("VU or UvA"); across filters a
   project must match each. `skip` leaves one filter out, so that filter's own
   counts say what choosing an answer would leave. */
function passes(project: TrackerProject, filters: Filters, labels: Labels, skip?: keyof Filters) {
  const any = (values: string[], chosen: string[]) => chosen.length === 0 || values.some((v) => chosen.includes(v));
  return (
    (skip === "query" || matches(project, filters.query, labels)) &&
    (skip === "statuses" || any([project.status], filters.statuses)) &&
    (skip === "who" || any(whoOf(project), filters.who)) &&
    (skip === "theses" || any(thesesOf(project), filters.theses)) &&
    (skip === "topics" || any(project.topics, filters.topics))
  );
}

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/* A filter's answers as chips. The first chip is the filter's "all", which
   clears the rest; a chip that would leave nothing is faded, not hidden. They
   wrap from md; on a phone the row scrolls sideways instead, fading at its
   right edge to say "more this way", so the filters do not push the projects
   off the first screen. */
type Option = { value: string; label: string; n: number; on: boolean; onClick: () => void };

function ChipGroup({ label, options }: { label: string; options: Option[] }) {
  return (
    <div>
      <p className="mb-1.5 font-sans text-footnote text-navy/60">{label}</p>
      <div
        role="group"
        aria-label={label}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:[mask-image:none] [&::-webkit-scrollbar]:hidden"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.on}
            onClick={option.onClick}
            className={`${chipClass(option.on)} ${option.n === 0 && !option.on ? "opacity-45" : ""}`}
          >
            {option.label}
            <Count n={option.n} active={option.on} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* Web addresses in a summary or a detail line, made links. Airtable's text is
   plain, so an address the team types in ("Her research agenda: https://...")
   would otherwise be text a reader has to copy. The link names the site it
   goes to ("docs.google.com"), not the whole address, which would run across
   a phone screen; a full stop or bracket after it stays text. Links sit above
   the card's stretched toggle (z-10), as the supervisor's link does. */
const WEB_ADDRESS = /https?:\/\/[^\s<>"]*[^\s<>"().,;:!?']/g;

function LinkedText({ text }: { text: string }) {
  const tA11y = useTranslations("common.a11y");
  const parts: (string | { href: string; host: string })[] = [];
  let last = 0;
  for (const match of Array.from(text.matchAll(WEB_ADDRESS))) {
    let url: URL;
    try {
      url = new URL(match[0]);
    } catch {
      continue;
    }
    parts.push(text.slice(last, match.index), { href: url.href, host: url.hostname.replace(/^www\./, "") });
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          part
        ) : (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-flex items-baseline gap-0.5 font-medium text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
          >
            {part.host}
            <ArrowUpRightIcon size={12} aria-hidden="true" className="translate-y-[1px] self-center" />
            <span className="sr-only"> {tA11y("opensInNewTab")}</span>
          </a>
        ),
      )}
    </>
  );
}

/* Who supervises, each with their portrait when they are among the
   supervisors on this page (src/data/research.ts), so a project with two
   supervisors shows both faces and both names. The portraits are small
   squares in the same navy hairline as the supervisor row, never circles;
   they are decoration beside the name, so they have no alt text. The lead
   supervisor's name links to their website when Airtable has one; a name
   with no portrait yet still shows. */
function Supervisors({ project }: { project: TrackerProject }) {
  const tA11y = useTranslations("common.a11y");
  return (
    <ul role="list" className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
      {project.supervisors.map((name, i) => {
        const person = supervisorOf(name);
        const website = i === 0 ? project.website : undefined;
        return (
          <li key={name} className="flex items-center gap-2.5 text-caption leading-[18px]">
            {person && (
              <span className="block size-9 shrink-0 overflow-hidden border border-navy/20">
                <Image
                  src={person.imageSmall}
                  alt=""
                  width={312}
                  height={312}
                  sizes="36px"
                  className="size-full object-cover"
                />
              </span>
            )}
            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 inline-flex items-center gap-1 font-medium text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
              >
                {name}
                <ArrowUpRightIcon size={13} aria-hidden="true" />
                <span className="sr-only"> {tA11y("opensInNewTab")}</span>
              </a>
            ) : (
              <span className="font-medium text-navy">{name}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* Open is navy, in progress orange (taken, for now), completed and full
   eased back: completed with a hollow mark, full with a pale one. */
function StatusLabel({ status }: { status: TrackerStatus }) {
  const t = useTranslations("projectHub.tracker");
  const tone =
    status === "open"
      ? "text-navy [&>span]:bg-navy"
      : status === "in-progress"
        ? "text-orange-ink [&>span]:bg-orange"
        : status === "full"
          ? "text-navy/70 [&>span]:bg-navy/30"
          : "text-navy/60 [&>span]:border [&>span]:border-navy/45";
  return (
    <p className={`inline-flex shrink-0 items-center gap-2 text-caption font-medium leading-[18px] ${tone}`}>
      <span aria-hidden="true" className="size-2" />
      {status === "full" ? t("fullForNow") : statusName(status, t)}
    </p>
  );
}

/* A full project reads as set aside rather than switched off, as on the
   hand-kept cards: a cream-tinted white and its text eased back to 80%. Each
   card stands on its own, with the page showing between them.
   It is still there to read, and still opens. The top of the card is eased
   back as one block rather than line by line, which would lift each line
   above the title's stretched toggle; its details stay at full strength.

   The bottom right says what the reader can do, as on the opportunities
   board: an open project takes them straight on to the application form
   with it chosen (src/app/research/apply); any other shows its status
   instead, since it cannot take anyone now. Apply is a link of its own, not
   the whole card, since the top of the card opens it; hovering Apply draws
   the line in under it and nudges its arrow, as on the board.

   A card opens the way the hand-kept cards do (CardDisclosure), to the
   project's Details from Airtable as a list and a link to each supervisor's
   full research agenda, found by their name among the supervisors in
   src/data/research.ts (named, when there is more than one). The details
   open above the foot, so Apply stays at the bottom. A card with neither has
   nothing to open: its title is plain text and it has no caret. */
function TrackerRow({ project }: { project: TrackerProject }) {
  const t = useTranslations("projectHub.tracker");
  const tFinder = useTranslations("projectHub.finder");
  const locale = useLocale() as Locale;
  const disclosure = useCardDisclosure();
  const full = project.status === "full";
  const agendas = project.supervisors.flatMap((name) => {
    const href = agendaOf(name);
    return href ? [{ name, href }] : [];
  });
  const opens = Boolean(project.details || agendas.length > 0);
  return (
    <li
      className={`flex flex-col border border-navy/12 ${
        full ? "bg-[color-mix(in_srgb,var(--color-cream)_60%,white)]" : "bg-white"
      } ${opens ? "transition-colors duration-200 hover:border-navy/30" : ""}`}
    >
      <div className={`relative flex flex-col p-5 md:p-6 ${full ? "opacity-80" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <h3 lang="en" className="font-serif text-title-sm text-navy">
          {opens ? <CardToggle disclosure={disclosure}>{project.title}</CardToggle> : project.title}
        </h3>
        {opens && <CardCaret open={disclosure.open} />}
      </div>
      {project.theses.length + project.topics.length > 0 && (
        <ul role="list" className="mb-2 mt-1 flex flex-wrap gap-1.5">
          {project.theses.map((thesis) => (
            <li key={thesis} className="border border-orange/50 px-2 py-[3px] text-[12px] leading-4 text-orange-ink">
              {thesisName(thesis, t)}
            </li>
          ))}
          {project.topics.map((topic) => (
            <li key={topic} lang="en" className="bg-navy/[0.05] px-2 py-1 text-[12px] leading-4 text-navy/70">
              {topic}
            </li>
          ))}
        </ul>
      )}
      {project.supervisors.length > 0 && <Supervisors project={project} />}
      {project.summary && (
        <p lang="en" className="mt-3 max-w-[820px] text-[15px] leading-6 text-navy/78">
          <LinkedText text={project.summary} />
        </p>
      )}
      </div>
      {opens && (
        <CardDetails disclosure={disclosure}>
          {project.details && (
            <ul role="list" lang="en" className="flex max-w-[820px] flex-col gap-2">
              {project.details.map((line, i) => (
                <li
                  key={i}
                  className="relative pl-4 text-[14.5px] leading-[23px] text-navy/74 before:absolute before:left-0 before:top-[9px] before:size-1.5 before:bg-navy/30"
                >
                  <LinkedText text={line} />
                </li>
              ))}
            </ul>
          )}
          {agendas.map(({ name, href }) => (
            <p key={name}>
              <DetailsLink href={href}>
                {agendas.length > 1 ? t("fullAgendaOf", { name }) : t("fullAgenda")}
              </DetailsLink>
            </p>
          ))}
        </CardDetails>
      )}
      {/* Pinned to the card's foot, so the way in lines up across a row.
          Whose students may apply sits beside it, in orange as on the
          hand-kept cards: it is the line that decides whether a project is
          for the reader, so it is read with the way in. */}
      <div className={`mx-5 mt-auto pb-5 md:mx-6 md:pb-6 ${full ? "opacity-80" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-navy/10 pt-3.5">
          {project.universities.length > 0 ? (
            <p className="text-caption font-medium leading-[18px] text-orange-ink">
              {tFinder("who.studentsOnly", {
                universities: formatList(project.universities, locale, "disjunction"),
              })}
            </p>
          ) : (
            <span />
          )}
          {project.status === "open" ? (
            <Link
              href={`${APPLY_PATH}?project=${encodeURIComponent(project.id)}`}
              className="group inline-flex items-center gap-1.5 text-label font-medium text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
            >
              <CardApplyLabel>{t("apply")}</CardApplyLabel>
              <ArrowRightIcon
                size={15}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-focus-within:translate-x-0.5"
              />
              <span className="sr-only">: <span lang="en">{project.title}</span></span>
            </Link>
          ) : (
            <StatusLabel status={project.status} />
          )}
        </div>
      </div>
    </li>
  );
}

export default function ProjectTracker({ tracker }: { tracker: Tracker }) {
  const t = useTranslations("projectHub.tracker");
  const tFinder = useTranslations("projectHub.finder");
  const locale = useLocale() as Locale;
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const set = (patch: Partial<Filters>) => setFilters((current) => ({ ...current, ...patch }));
  const [expanded, setExpanded] = useState(false);

  const labels = useMemo<Labels>(
    () => ({
      status: (status) => statusName(status, t),
      who: (who) => whoName(who, tFinder),
      thesis: (thesis) => thesisName(thesis, t),
    }),
    [t, tFinder],
  );

  const projects = tracker.projects;
  const shown = useMemo(
    () => projects.filter((project) => passes(project, filters, labels)),
    [projects, filters, labels],
  );
  const visible = expanded ? shown : shown.slice(0, PREVIEW_COUNT);
  const countWithout = (skip: keyof Filters, test: (project: TrackerProject) => boolean) =>
    projects.filter((project) => passes(project, filters, labels, skip) && test(project)).length;

  /* The answers each filter offers: only what some project is tagged with. */
  const universities = useMemo(() => {
    const present = new Set(projects.flatMap((project) => project.universities));
    return [
      ...universityOrder.filter((name) => present.has(name)),
      ...Array.from(present).filter((name) => !universityOrder.includes(name)),
    ];
  }, [projects]);
  const theses = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.theses))).sort((a, b) => a.localeCompare(b)),
    [projects],
  );
  const topics = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.topics))).sort((a, b) => a.localeCompare(b)),
    [projects],
  );
  const active =
    filters.query !== "" ||
    filters.statuses.length > 0 ||
    filters.who.length > 0 ||
    filters.theses.length > 0 ||
    filters.topics.length > 0;

  const topicOptions: Option[] = [
    {
      value: ALL,
      label: tFinder("allTopics"),
      n: countWithout("topics", () => true),
      on: filters.topics.length === 0,
      onClick: () => set({ topics: [] }),
    },
    ...topics.map((topic) => ({
      value: topic,
      label: topic,
      n: countWithout("topics", (project) => project.topics.includes(topic)),
      on: filters.topics.includes(topic),
      onClick: () => set({ topics: toggle(filters.topics, topic) }),
    })),
  ];
  const whoOptions: Option[] = [
    {
      value: ALL,
      label: tFinder("who.all"),
      n: countWithout("who", () => true),
      on: filters.who.length === 0,
      onClick: () => set({ who: [] }),
    },
    ...[EVERYONE, ...universities].map((who) => ({
      value: who,
      label: labels.who(who),
      n: countWithout("who", (project) => whoOf(project).includes(who)),
      on: filters.who.includes(who),
      onClick: () => set({ who: toggle(filters.who, who) }),
    })),
  ];
  const thesisOptions: Option[] = [
    {
      value: ALL,
      label: t("anyThesis"),
      n: countWithout("theses", () => true),
      on: filters.theses.length === 0,
      onClick: () => set({ theses: [] }),
    },
    ...[...theses, NOT_A_THESIS].map((thesis) => ({
      value: thesis,
      label: labels.thesis(thesis),
      n: countWithout("theses", (project) => thesesOf(project).includes(thesis)),
      on: filters.theses.includes(thesis),
      onClick: () => set({ theses: toggle(filters.theses, thesis) }),
    })),
  ];
  const statusOptions: Option[] = [
    {
      value: ALL,
      label: t("allStatuses"),
      n: countWithout("statuses", () => true),
      on: filters.statuses.length === 0,
      onClick: () => set({ statuses: [] }),
    },
    ...trackerStatuses.map(({ value }) => ({
      value,
      label: labels.status(value),
      n: countWithout("statuses", (project) => project.status === value),
      on: filters.statuses.includes(value),
      onClick: () => set({ statuses: toggle(filters.statuses, value) as TrackerStatus[] }),
    })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 border border-navy/12 bg-white px-4 py-4 md:px-6 md:py-5">
        <div className="flex">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">{tFinder("searchLabel")}</span>
            <MagnifyingGlassIcon
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/50"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => set({ query: event.target.value })}
              placeholder={tFinder("searchPlaceholder")}
              className="h-12 w-full appearance-none border border-navy/18 bg-white pl-10 pr-11 text-[15px] text-navy placeholder:text-navy/45 focus:border-navy focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => set({ query: "" })}
                aria-label={tFinder("clearSearch")}
                className="absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center text-navy/45 hover:text-navy focus-visible:outline-offset-0"
              >
                <XIcon size={16} aria-hidden="true" />
              </button>
            )}
          </label>
        </div>

        {topics.length > 0 && <ChipGroup label={tFinder("topic")} options={topicOptions} />}
        {universities.length > 0 && <ChipGroup label={tFinder("who.label")} options={whoOptions} />}
        {theses.length > 0 && <ChipGroup label={tFinder("thesis")} options={thesisOptions} />}
        <ChipGroup label={t("status")} options={statusOptions} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-caption text-navy/65" aria-live="polite">
          {tFinder("count", { count: shown.length })}
          {filters.query ? ` ${tFinder("matching", { query: filters.query })}` : ""}
          <span className="text-navy/45"> · </span>
          {t("updated", updatedOn(tracker.updatedAt, locale))}
        </p>
        {active && (
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="inline-flex items-center gap-1.5 text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy"
          >
            <XIcon size={14} aria-hidden="true" />
            {tFinder("clearFilters")}
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <div className="flex flex-col items-center gap-6">
          <ul id="project-list" role="list" className="flex w-full flex-col gap-3">
            {visible.map((project) => (
              <TrackerRow key={project.id} project={project} />
            ))}
          </ul>
          {shown.length > PREVIEW_COUNT && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="project-list"
              onClick={() => setExpanded(!expanded)}
              className="btn-outline-ink gap-2"
            >
              {expanded ? tFinder("showFewer") : tFinder("showAll", { count: shown.length })}
              <CaretDownIcon
                size={14}
                weight="bold"
                aria-hidden="true"
                className={`transition-transform duration-[250ms] ${expanded ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 border border-dashed border-navy/20 bg-white px-6 py-10 text-center">
          <p className="text-body text-navy/74">{tFinder("noMatch")}</p>
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy"
          >
            {tFinder("clearFilters")}
          </button>
          <p className="text-caption text-navy/60">
            {tFinder.rich("ownIdea", {
              address: PROJECTS_EMAIL,
              email: (chunks) => (
                <a href={OWN_IDEA_MAILTO} className="underline decoration-navy/25 underline-offset-4 hover:decoration-navy">
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      )}
    </div>
  );
}
