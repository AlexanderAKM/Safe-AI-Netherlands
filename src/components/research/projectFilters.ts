import { topicOrder, trackerSizes, whoOrder, type TrackerProject } from "@/data/tracker";

/* The project list's filters, apart from how they look (ProjectFilterPanel)
   and the list itself (ProjectTracker): which groups there are, what each
   project answers to them, the counts, and the filters in the address.

   Five fixed groups, in this order: size, topic, who can join, where (the
   chapter), and availability. Within a group one answer is enough ("small
   or medium"); across groups a project must match each. Topic and who can
   join both come from Airtable's Project Tags, split by src/data/tracker.ts. */

export const FILTER_GROUPS = ["size", "topic", "who", "where", "availability"] as const;
export type FilterGroup = (typeof FILTER_GROUPS)[number];

export type Filters = { query: string } & Record<FilterGroup, string[]>;

export const NO_FILTERS: Filters = { query: "", size: [], topic: [], who: [], where: [], availability: [] };

/* "Where" for a project no chapter runs. */
export const NO_CHAPTER = "none";

export type Availability = "places" | "full";
export const AVAILABILITIES: Availability[] = ["places", "full"];

/* Whether a project can take someone now. Only a project open to students
   answers: one marked full in Airtable is full whatever its supervisor's
   places say, and one already running or done is neither. A project whose
   supervisor has not said answers nothing, so it shows under neither. */
export function availabilityOf(project: TrackerProject): Availability | undefined {
  if (project.status === "full") return "full";
  if (project.status !== "open" || project.places === undefined) return undefined;
  return project.places > 0 ? "places" : "full";
}

/* What a project answers to each group. */
export function valuesOf(project: TrackerProject, group: FilterGroup): string[] {
  switch (group) {
    case "size":
      return project.size ? [project.size] : [];
    case "topic":
      return project.topics;
    case "who":
      return project.who;
    case "where":
      return project.chapters.length > 0 ? project.chapters : [NO_CHAPTER];
    case "availability": {
      const availability = availabilityOf(project);
      return availability ? [availability] : [];
    }
  }
}

/* The answers each group offers, in a fixed order: the site's own first, in
   the order it lists them, then anything Airtable has that the site does not
   know yet, alphabetically. Chapters alphabetically, "no chapter" last. An
   answer chosen in the address stays on offer even when no project has it,
   so it can be seen and cleared. */
export function optionsOf(projects: TrackerProject[], group: FilterGroup, chosen: string[]): string[] {
  const present = new Set([...projects.flatMap((project) => valuesOf(project, group)), ...chosen]);
  const fixed: readonly string[] =
    group === "size"
      ? trackerSizes
      : group === "topic"
        ? topicOrder
        : group === "who"
          ? whoOrder
          : group === "availability"
            ? AVAILABILITIES
            : [NO_CHAPTER];
  const rest = Array.from(present)
    .filter((value) => !fixed.includes(value))
    .sort((a, b) => a.localeCompare(b));
  return group === "where"
    ? [...rest, ...(present.has(NO_CHAPTER) ? [NO_CHAPTER] : [])]
    : [...fixed.filter((value) => present.has(value)), ...rest];
}

/* Whether choosing in a group could change the list: some answer is held by
   some projects and not others. A group nobody has filled in yet (no project
   has a size) or that every project answers the same way (no project has a
   chapter) is not shown. */
export function narrows(projects: TrackerProject[], group: FilterGroup) {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const value of new Set(valuesOf(project, group))) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return Array.from(counts.values()).some((n) => n < projects.length);
}

/* `skip` leaves one group out, so that group's own counts say what choosing
   an answer would leave. `matches` is the search, which needs the reader's
   language and so comes from the list. */
export function passes(
  project: TrackerProject,
  filters: Filters,
  matches: (project: TrackerProject, query: string) => boolean,
  skip?: FilterGroup,
) {
  return (
    matches(project, filters.query) &&
    FILTER_GROUPS.every((group) => {
      const chosen = filters[group];
      return group === skip || chosen.length === 0 || valuesOf(project, group).some((v) => chosen.includes(v));
    })
  );
}

export const isFiltered = (filters: Filters) =>
  filters.query !== "" || FILTER_GROUPS.some((group) => filters[group].length > 0);

/* The filters in the address, so a filtered list can be shared or bookmarked:
   /research?topic=interpretability,evaluations&who=masters&q=agents. Each
   group is one parameter with its answers comma-separated; the search is q.
   Any other parameter in the address is left alone. */
const QUERY_KEY = "q";

export function filtersFromSearch(search: string): Filters {
  const params = new URLSearchParams(search);
  const filters: Filters = { ...NO_FILTERS, query: params.get(QUERY_KEY) ?? "" };
  for (const group of FILTER_GROUPS) {
    const values = (params.get(group) ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    filters[group] = Array.from(new Set(values));
  }
  return filters;
}

export function searchWithFilters(search: string, filters: Filters) {
  const params = new URLSearchParams(search);
  for (const group of FILTER_GROUPS) {
    if (filters[group].length > 0) params.set(group, filters[group].join(","));
    else params.delete(group);
  }
  if (filters.query) params.set(QUERY_KEY, filters.query);
  else params.delete(QUERY_KEY);
  const query = params.toString().replace(/%2C/gi, ",");
  return query ? `?${query}` : "";
}
