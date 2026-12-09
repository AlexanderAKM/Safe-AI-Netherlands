"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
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
import { OWN_IDEA_MAILTO } from "@/components/research/ProjectBrowser";
import ProjectFilterPanel, { type FilterGroupView } from "@/components/research/ProjectFilterPanel";
import {
  AVAILABILITIES,
  FILTER_GROUPS,
  NO_CHAPTER,
  NO_FILTERS,
  filtersFromSearch,
  isFiltered,
  narrows,
  optionsOf,
  passes,
  searchWithFilters,
  valuesOf,
  type FilterGroup,
  type Filters,
} from "@/components/research/projectFilters";
import { APPLY_PATH, PROJECTS_EMAIL, agendaOf, supervisorOf } from "@/data/research";
import {
  knownTags,
  trackerSizes,
  trackerStatuses,
  type Tracker,
  type TrackerProject,
  type TrackerSize,
  type TrackerStatus,
} from "@/data/tracker";
import { formatList } from "@/i18n/format";
import { Link } from "@/i18n/navigation";
import { intlLocale, type Locale } from "@/i18n/routing";

/* The Project Team's tracker, in the site's own language: a search, five
   filter groups (size, topic, who can join, where, availability; see
   projectFilters.ts), and the projects as a ruled list.

   A group shows only once choosing in it could change the list, so a field
   the team has not filled in yet shows no filter that says 0 everywhere.
   Every answer shows how many projects it would leave. The filters live in
   the address (?topic=interpretability&who=masters), so a filtered list can
   be shared; the address is read once the page is in the browser, and
   rewritten in place as filters change, without adding to the history.

   It opens on its first six, with a button for the rest. Each card opens in
   turn to more about its project (TrackerRow).

   Its words are projectHub.finder and projectHub.tracker, which the page
   hands it through <ClientMessages>. The tags the site knows (topics, who
   can join) are named in the reader's language; the projects themselves
   (titles, summaries, details, a supervisor's capacity note) are Airtable's,
   in English in every language. */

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

type Translate = (key: string, values?: Record<string, string | number>) => string;

/* The "... Only" tags, which a card says in its foot ("VU students only")
   rather than as a tag beside the topics. */
const UNIVERSITY_TAGS = new Set(["vu", "uva", "rug", "uu"]);
const isUniversityTag = (value: string) => UNIVERSITY_TAGS.has(value) || / only$/i.test(value);

/* What the chips, the cards and the search call a status, a tag, a size, a
   chapter and an availability, in the reader's language. `t` reads
   projectHub.tracker. A tag the site has no words for yet shows as Airtable
   writes it. */
const statusName = (status: TrackerStatus, t: Translate) =>
  t(`statuses.${trackerStatuses.find((item) => item.value === status)?.key ?? status}`);
const tagName = (value: string, t: Translate) => (knownTags.has(value) ? t(`tags.${value}`) : value);

type Labels = {
  status: (status: TrackerStatus) => string;
  tag: (value: string) => string;
  /* A filter answer: "Small", "Interpretability", "No chapter", "Has places". */
  option: (group: FilterGroup, value: string) => string;
};

/* Labels the site writes are in the reader's language; a tag it does not
   know yet and a chapter's name are as Airtable writes them, in English. */
const optionLang = (group: FilterGroup, value: string) =>
  ((group === "topic" || group === "who") && !knownTags.has(value)) || (group === "where" && value !== NO_CHAPTER)
    ? "en"
    : undefined;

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
    ...project.universities,
    /* The tags as Airtable writes them and as the chips name them, so
       "scriptie" finds a thesis too. */
    ...project.topics,
    ...project.who,
    ...project.topics.map(labels.tag),
    ...project.who.map(labels.tag),
    project.size ? labels.option("size", project.size) : "",
    ...project.chapters,
    project.capacityNote ?? "",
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

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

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

/* What the supervisor has said about room for more people, read with the
   way in: "2 places" from their open places, then their own line ("VU
   master's only"), as the team writes it in English. Only a project open to
   students says how many places: a full one's foot already says it is full
   (one with 0 places is read as full, src/data/tracker.ts), so it shows
   only the note, and one already running or done shows neither. Nothing at
   all when nobody has said. */
function AvailabilityLine({ project }: { project: TrackerProject }) {
  const t = useTranslations("projectHub.tracker");
  const places = project.status === "open" ? project.places : undefined;
  const note = project.status === "open" || project.status === "full" ? project.capacityNote : undefined;
  if (places === undefined && !note) return null;
  return (
    <p className="inline-flex flex-wrap items-center gap-x-2 text-caption leading-[18px]">
      {places !== undefined && (
        <span className={`inline-flex items-center gap-2 font-medium ${places > 0 ? "text-navy" : "text-navy/70"}`}>
          <span aria-hidden="true" className={`size-2 ${places > 0 ? "bg-navy" : "bg-navy/30"}`} />
          {t("places", { count: places })}
        </span>
      )}
      {places !== undefined && note && (
        <span aria-hidden="true" className="text-navy/40">
          ·
        </span>
      )}
      {note && (
        <span lang="en" className="text-navy/70">
          {note}
        </span>
      )}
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
   nothing to open: its title is plain text and it has no caret.

   Under the title, one quiet line says how big the project is and which
   chapter runs it, when Airtable says; the tags follow, the kinds of work it
   can be (a thesis, a team project) in orange and its topics in grey. */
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
  const meta = [
    ...(project.size ? [t(`sizes.${project.size}`)] : []),
    ...project.chapters.map((name) => t("chapter", { name })),
  ];
  const kinds = project.who.filter((value) => !isUniversityTag(value));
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
      {meta.length > 0 && (
        <p className="mt-1 text-caption leading-[18px] text-navy/60">
          {meta.map((item, i) => (
            <Fragment key={item}>
              {i > 0 && <span aria-hidden="true"> · </span>}
              {item}
            </Fragment>
          ))}
        </p>
      )}
      {kinds.length + project.topics.length > 0 && (
        <ul role="list" className={`mb-2 flex flex-wrap gap-1.5 ${meta.length > 0 ? "mt-2.5" : "mt-1"}`}>
          {kinds.map((value) => (
            <li
              key={value}
              lang={knownTags.has(value) ? undefined : "en"}
              className="border border-orange/50 px-2 py-[3px] text-[12px] leading-4 text-orange-ink"
            >
              {tagName(value, t)}
            </li>
          ))}
          {project.topics.map((value) => (
            <li
              key={value}
              lang={knownTags.has(value) ? undefined : "en"}
              className="bg-navy/[0.05] px-2 py-1 text-[12px] leading-4 text-navy/70"
            >
              {tagName(value, t)}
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
          The availability and whose students may apply sit beside it, the
          latter in orange as on the hand-kept cards: they are the lines that
          decide whether a project is for the reader, so they are read with
          the way in. */}
      <div className={`mx-5 mt-auto pb-5 md:mx-6 md:pb-6 ${full ? "opacity-80" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-navy/10 pt-3.5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <AvailabilityLine project={project} />
            {project.universities.length > 0 && (
              <p className="text-caption font-medium leading-[18px] text-orange-ink">
                {tFinder("who.studentsOnly", {
                  universities: formatList(project.universities, locale, "disjunction"),
                })}
              </p>
            )}
          </div>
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

  /* The page is built without an address, so the filters in it are read
     once the page is in the browser; only then are later changes written
     back, or the empty first render would wipe them. */
  const [addressRead, setAddressRead] = useState(false);
  useEffect(() => {
    setFilters(filtersFromSearch(window.location.search));
    setAddressRead(true);
  }, []);
  useEffect(() => {
    if (!addressRead) return;
    const { pathname, search, hash } = window.location;
    const next = searchWithFilters(search, filters);
    if (next !== search) window.history.replaceState(window.history.state, "", `${pathname}${next}${hash}`);
  }, [filters, addressRead]);

  const labels = useMemo<Labels>(
    () => ({
      status: (status) => statusName(status, t),
      tag: (value) => tagName(value, t),
      option: (group, value) => {
        if (group === "size") {
          return trackerSizes.includes(value as TrackerSize) ? t(`filters.sizes.${value}`) : value;
        }
        if (group === "topic" || group === "who") return tagName(value, t);
        if (group === "where") return value === NO_CHAPTER ? t("filters.noChapter") : value;
        return (AVAILABILITIES as string[]).includes(value) ? t(`filters.availability.${value}`) : value;
      },
    }),
    [t],
  );
  const search = useCallback(
    (project: TrackerProject, query: string) => matches(project, query, labels),
    [labels],
  );

  const projects = tracker.projects;
  const shown = useMemo(
    () => projects.filter((project) => passes(project, filters, search)),
    [projects, filters, search],
  );
  const visible = expanded ? shown : shown.slice(0, PREVIEW_COUNT);

  const groups: FilterGroupView[] = FILTER_GROUPS.filter(
    (group) => narrows(projects, group) || filters[group].length > 0,
  ).map((group) => ({
    group,
    label: t(`filters.groups.${group}`),
    options: optionsOf(projects, group, filters[group]).map((value) => ({
      value,
      label: labels.option(group, value),
      lang: optionLang(group, value),
      n: projects.filter((project) => passes(project, filters, search, group) && valuesOf(project, group).includes(value))
        .length,
      on: filters[group].includes(value),
    })),
  }));
  const active = isFiltered(filters);
  const clearAll = () => setFilters(NO_FILTERS);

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

        {groups.length > 0 && (
          <ProjectFilterPanel
            groups={groups}
            onToggle={(group, value) =>
              setFilters((current) => ({ ...current, [group]: toggle(current[group], value) }))
            }
          />
        )}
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
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy"
          >
            <XIcon size={14} aria-hidden="true" />
            {t("filters.clearAll")}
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
            onClick={clearAll}
            className="text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy"
          >
            {t("filters.clearAll")}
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
