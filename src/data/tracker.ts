import snapshot from "./airtableProjects.json";

/* The Project Team's tracker, from Airtable: the "Open Projects (Website)"
   view of the Project Hub table in the SAIN Pipeline base.

   A scheduled workflow (.github/workflows/refresh-project-tracker.yml) reads it
   with scripts/fetch-airtable-projects.mjs and, when a project changed,
   commits the result to the `tracker-data` branch. The page loads that file
   in the reader's browser (TRACKER_DATA_URL), so a change shows without a
   rebuild. The copy in this folder is what the page is built with: what a
   reader sees first, and all they see if GitHub cannot be reached. Both hold
   only public fields: never a supervisor's email, never Notes.

   The view's Name reads "Supervisor: Project title", so the supervisor's name
   comes from there; a project with more than one reads "Supervisor & Second
   supervisor: Project title". The names are the team's to write: the
   Supervisor link (which shows emails) never leaves Airtable.

   Status is the team's own: an accepted project is one open to students,
   and a full one is still offered but not taking anyone new for now. A
   record with any other status, or none, is left out rather than guessed
   at.

   Size, Chapter and the supervisor's open places and capacity note are
   newer fields, and a copy written before them has none of them: each is
   left out of a project when empty, and the page shows nothing for it.
   An accepted project whose supervisors have 0 open places between them is
   read as full, so it takes no applications until one of them has room,
   without anyone having to change its status.

   A local test build can point the page at another copy with
   NEXT_PUBLIC_TRACKER_DATA_URL; the live site leaves it unset. */

export const TRACKER_DATA_URL =
  process.env.NEXT_PUBLIC_TRACKER_DATA_URL ||
  "https://raw.githubusercontent.com/AlexanderAKM/Safe-AI-Netherlands/tracker-data/airtableProjects.json";

export type TrackerStatus = "open" | "in-progress" | "completed" | "full";

/* Airtable's Size: small is 2 to 4 weeks with a chapter team member, medium
   1 to 3 months with an advisor, supervised a thesis or paper with a
   supervisor. */
export type TrackerSize = "small" | "medium" | "supervised";
export const trackerSizes: TrackerSize[] = ["small", "medium", "supervised"];

export type TrackerProject = {
  id: string;
  title: string;
  /* In the order the Name gives them, the lead first; empty when the Name
     has no "Supervisor: " in front. */
  supervisors: string[];
  /* The lead supervisor's website, from Airtable. */
  website?: string;
  status: TrackerStatus;
  summary: string;
  /* More about the project, shown when its card is opened: Airtable's
     Details field, one point per line. Left out when the field is empty. */
  details?: string[];
  /* What it is about: keys of TOPIC_TAGS, or a tag the site does not know
     yet, as Airtable writes it. */
  topics: string[];
  /* Who can join it: keys of WHO_TAGS (the thesis levels, a university only,
     a team project), or an unknown tag of that kind as Airtable writes it. */
  who: string[];
  /* Whose students may apply ("VU", "UvA"), from the "... Only" tags; empty
     means everyone. */
  universities: string[];
  size?: TrackerSize;
  /* The chapters that run it, by name ("Amsterdam"); empty when the hub runs
     it. */
  chapters: string[];
  /* How many more people its supervisor can take on: 0 is full. With two
     supervisors, the larger number, since either can take someone on.
     Left out when nobody has said. */
  places?: number;
  /* The supervisor's one line on availability ("VU master's only"), in
     English as the team writes it. */
  capacityNote?: string;
};

export type Tracker = {
  /* When a project last changed, as an ISO date. */
  updatedAt: string;
  projects: TrackerProject[];
};

const STATUSES: Record<string, TrackerStatus> = {
  "Project Accepted": "open",
  "Project In-Progress": "in-progress",
  "Project Completed": "completed",
  "Project Full": "full",
};

/* In the order the tracker lists them: what a student can still join first,
   and full projects last, as on the hand-kept cards. `key` names the
   status's label in messages/<locale>/projectHub.json, under
   tracker.statuses ("In progress"). */
export const trackerStatuses: { value: TrackerStatus; key: string }[] = [
  { value: "open", key: "open" },
  { value: "in-progress", key: "inProgress" },
  { value: "completed", key: "completed" },
  { value: "full", key: "full" },
];

const statusRank = (status: TrackerStatus) => trackerStatuses.findIndex((item) => item.value === status);

const SIZES: Record<string, TrackerSize> = { small: "small", medium: "medium", supervised: "supervised" };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/* Airtable's tags are in title case ("Formal Methods"); the site writes
   sentence case ("Formal methods") and keeps acronyms ("Alignment and RL"). */
const sentenceCase = (tag: string) =>
  tag
    .split(" ")
    .map((word, i) => (i === 0 || /^[A-Z]{2,}$/.test(word) ? word : word.toLowerCase()))
    .join(" ");

/* Project Tags mixes two kinds of tag, sorted here by name: what a project
   is about, and who can join it. The values are the keys of their labels in
   messages/<locale>/projectHub.json, under tracker.tags, in the order the
   filters list them. Airtable's names are matched without regard to case or
   stray spaces ("Security and Privacy " has one). */
export const TOPIC_TAGS: Record<string, string> = {
  interpretability: "interpretability",
  "alignment and rl": "alignment",
  evaluations: "evaluations",
  "governance and policy": "governance",
  "societal impact": "societal",
  "multi-agent": "multiAgent",
  "formal methods": "formalMethods",
  "security and privacy": "security",
};
export const WHO_TAGS: Record<string, string> = {
  "bachelor's thesis": "bachelors",
  "master's thesis": "masters",
  "thesis (level open)": "thesisOpen",
  "vu only": "vu",
  "uva only": "uva",
  "rug only": "rug",
  "uu only": "uu",
  "team project": "team",
  "ellis honours project": "ellis",
};
export const topicOrder = Object.values(TOPIC_TAGS);
export const whoOrder = Object.values(WHO_TAGS);
export const knownTags = new Set([...topicOrder, ...whoOrder]);

/* The university abbreviations as students write them, for "VU students
   only" on a card and the application form. */
const UNIVERSITIES: Record<string, string> = { vu: "VU", uva: "UvA", rug: "RUG", uu: "UU" };

/* A tag the site does not know yet still lands somewhere sensible: "... Only"
   or anything with "thesis" in it is about who can join, the rest is a
   topic, written in sentence case as the site writes its own. */
function sortTags(tags: string[]) {
  const topics: string[] = [];
  const who: string[] = [];
  const universities: string[] = [];
  for (const tag of tags) {
    const name = tag.replace(/\s+/g, " ").trim();
    const key = name.toLowerCase();
    const only = name.match(/^(.+?) only$/i);
    if (TOPIC_TAGS[key]) topics.push(TOPIC_TAGS[key]);
    else if (WHO_TAGS[key]) who.push(WHO_TAGS[key]);
    else if (only || /thesis/i.test(name)) who.push(sentenceCase(name));
    else topics.push(sentenceCase(name));
    if (only) universities.push(UNIVERSITIES[only[1].toLowerCase()] ?? only[1]);
  }
  return { topics, who, universities };
}

const numbers = (value: unknown) =>
  Array.isArray(value) ? value.filter((n): n is number => Number.isInteger(n) && n >= 0) : [];
const texts = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);

/* The Details field as a list: one point per line, blank lines dropped, and
   any bullet typed in front of a line ("- ", "• ") left to the list's own
   marker. */
function detailLines(value: string) {
  const lines = value
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*·]\s+/, "").trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : undefined;
}

/* Web addresses only, given the https:// the field often leaves off; anything
   else (a mailto:, a javascript: link) is dropped. */
function webHref(value: string) {
  if (!value) return undefined;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/* The names in front of the title, "Filip Ilievski & Gabriella Bollici",
   one by one. */
const supervisorNames = (names: string) =>
  names
    .split(/\s*&\s*/)
    .map((name) => name.trim())
    .filter(Boolean);

/* Reads the file the fetch script writes. It also reads the copy loaded from
   GitHub, so nothing in it is taken on trust: a file that is not the tracker
   gives undefined, and the page keeps what it has. Sorted by status and
   otherwise kept in the view's own order, so the team can arrange it in
   Airtable. */
export function readTracker(data: unknown): Tracker | undefined {
  if (!data || typeof data !== "object") return undefined;
  const { updatedAt, records } = data as { updatedAt?: unknown; records?: unknown };
  if (typeof updatedAt !== "string" || Number.isNaN(Date.parse(updatedAt)) || !Array.isArray(records)) {
    return undefined;
  }
  const projects = records
    .flatMap((record): TrackerProject[] => {
      if (!record || typeof record !== "object") return [];
      const name = text(record.name);
      const status = STATUSES[text(record.status)];
      if (!name || !status) return [];
      const named = name.match(/^([^:]{2,60}):\s+(.+)$/);
      const places = numbers(record.openPlaces).length > 0 ? Math.max(...numbers(record.openPlaces)) : undefined;
      return [
        {
          id: text(record.id) || name,
          title: named ? named[2] : name,
          supervisors: named ? supervisorNames(named[1]) : [],
          website: webHref(text(record.website)),
          status: status === "open" && places === 0 ? "full" : status,
          summary: text(record.description),
          details: detailLines(text(record.details)),
          ...sortTags(texts(record.tags)),
          size: SIZES[text(record.size).toLowerCase()],
          chapters: texts(record.chapters),
          places,
          capacityNote: Array.from(new Set(texts(record.capacityNotes))).join("; ") || undefined,
        },
      ];
    })
    .sort((a, b) => statusRank(a.status) - statusRank(b.status));
  return projects.length > 0 ? { updatedAt, projects } : undefined;
}

const built = readTracker(snapshot);
if (!built) throw new Error("src/data/airtableProjects.json holds no projects the tracker can show");

/* The copy the page is built with. */
export const trackerSnapshot: Tracker = built;
