#!/usr/bin/env node
/**
 * Fetch the Project Team's tracker from Airtable and write its public fields
 * to a JSON file: by default src/data/airtableProjects.json (the copy the site
 * is built with), or the path given as the first argument. The scheduled
 * workflow .github/workflows/refresh-project-tracker.yml uses the argument to
 * write to the `tracker-data` branch, which the page loads in the browser.
 *
 * Source: the "Open Projects (Website)" view of the Project Hub table in the
 * SAIN Pipeline base. Only the fields in FIELDS are requested, so Notes, the
 * attachments and the Supervisor link (it shows the supervisor's email) never
 * leave Airtable. Nor do the team's own fields: SAIN lead, Participants, Last
 * update, Next check-in, Stage and Supervisor SAIN contact are internal and
 * stay out of FIELDS. Fields are asked for by ID, so renaming one in Airtable
 * does not break this.
 *
 * Chapter links to the Chapters table, so Airtable gives record IDs; a second
 * request reads only those records' Chapter Name to write the names instead.
 * The supervisor's open places and capacity note are lookups through the
 * Supervisor link: one value for each linked supervisor who has one filled in.
 *
 * The file is only rewritten when a project changed, so its `updatedAt` is
 * the time of the last change and an unchanged tracker makes no commit.
 *
 * Needs AIRTABLE_TOKEN: a personal access token with only the scope
 * data.records:read, on only the SAIN Pipeline base. It is a GitHub Actions
 * secret, or locally a line in .env.local, which git ignores. Without it this
 * does nothing; when Airtable fails it exits with an error and writes nothing.
 *
 * Usage: npm run fetch-airtable-projects [-- <output path>]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASE_ID = "appQC7SP1Qy95K03h"; // SAIN Pipeline
const TABLE_ID = "tblMKfy4QWixrEoZs"; // Project Hub
const VIEW_ID = "viw61X6DDJD7siV85"; // Open Projects (Website)
const FIELDS = {
  name: "fld40T2OwwaadBkMM", // Name, as "Supervisor: Project title"
  status: "fldEPACfemiZa5se1", // Status
  description: "fldlQMuhfKLPTbJzN", // Research + Work
  details: "fld4wjCXS09CKBGdy", // Details, one point per line (optional)
  tags: "fld4FTLOCZBzvLyvU", // Project Tags
  website: "fld6heod6zUDn6mND", // LinkedIn or personal website (from Supervisor)
  size: "fldQP1X07H9i3IlDT", // Size: Small, Medium or Supervised
  chapter: "fldjet14KCmTeRlk0", // Chapter, a link to Chapters (empty: run by the hub)
  openPlaces: "flds4sD9Zj7bkYikH", // Supervisor open places (People > Open places)
  capacityNote: "fldtl0V6DZWfnaw8b", // Supervisor capacity note (People > Capacity note)
};
const CHAPTERS_TABLE_ID = "tblqwn2EQw0Es10Ji"; // Chapters
const CHAPTER_NAME = "fldFDEqk0fnSzdwKV"; // Chapter Name, the only field read there

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_PATH = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, "src", "data", "airtableProjects.json");

try {
  process.loadEnvFile(join(ROOT, ".env.local"));
} catch {
  // No .env.local: the token comes from the environment, or not at all.
}

const token = process.env.AIRTABLE_TOKEN;
if (!token) {
  console.log("AIRTABLE_TOKEN not set; nothing fetched.");
  process.exit(0);
}

async function fetchRecords(tableId, fieldIds, view) {
  const records = [];
  let offset;
  do {
    const params = new URLSearchParams({ returnFieldsByFieldId: "true", pageSize: "100" });
    if (view) params.set("view", view);
    for (const id of fieldIds) params.append("fields[]", id);
    if (offset) params.set("offset", offset);
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${tableId}?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const reason = typeof body.error === "string" ? body.error : body.error?.type;
      throw new Error(`Airtable returned ${res.status} ${reason ?? res.statusText}`);
    }
    const page = await res.json();
    records.push(...page.records);
    offset = page.offset;
  } while (offset);
  return records;
}

const text = (value) => (typeof value === "string" ? value.trim() : "");
const list = (value) => (Array.isArray(value) ? value : []);
/* An empty list is left out of the file, as an empty text field is. */
const orNothing = (values) => (values.length > 0 ? values : undefined);

/* Chapter record IDs to their names. "N/A" is a placeholder chapter, not a
   place, so a project linked to it counts as having no chapter. */
async function fetchChapterNames() {
  const names = new Map();
  for (const { id, fields } of await fetchRecords(CHAPTERS_TABLE_ID, [CHAPTER_NAME])) {
    const name = text(fields[CHAPTER_NAME]);
    if (name && name.toUpperCase() !== "N/A") names.set(id, name);
  }
  return names;
}

try {
  const [projects, chapterNames] = await Promise.all([
    fetchRecords(TABLE_ID, Object.values(FIELDS), VIEW_ID),
    fetchChapterNames(),
  ]);
  const records = projects
    .map(({ id, fields }) => ({
      id,
      name: text(fields[FIELDS.name]),
      status: text(fields[FIELDS.status]),
      description: text(fields[FIELDS.description]),
      details: text(fields[FIELDS.details]) || undefined,
      tags: (fields[FIELDS.tags] ?? []).map(text).filter(Boolean),
      website: text((fields[FIELDS.website] ?? [])[0]) || undefined,
      size: text(fields[FIELDS.size]) || undefined,
      chapters: orNothing(list(fields[FIELDS.chapter]).flatMap((link) => chapterNames.get(link) ?? [])),
      openPlaces: orNothing(list(fields[FIELDS.openPlaces]).filter((n) => Number.isInteger(n) && n >= 0)),
      capacityNotes: orNothing([...new Set(list(fields[FIELDS.capacityNote]).map(text).filter(Boolean))]),
    }))
    .filter((record) => record.name);

  // An empty view is far likelier a hiccup than every project gone at once.
  if (records.length === 0) throw new Error("the view came back empty");

  let previous;
  try {
    previous = JSON.parse(readFileSync(OUT_PATH, "utf8")).records;
  } catch {
    // No copy yet, or not one we can read: write a fresh one.
  }
  if (JSON.stringify(previous) === JSON.stringify(records)) {
    console.log(`No change in the ${records.length} projects; ${OUT_PATH} left as it is.`);
  } else {
    writeFileSync(OUT_PATH, JSON.stringify({ updatedAt: new Date().toISOString(), records }, null, 2) + "\n");
    console.log(`Wrote ${records.length} projects from Airtable to ${OUT_PATH}`);
  }
} catch (error) {
  console.error(`Could not fetch the project tracker from Airtable: ${error.message}`);
  process.exit(1);
}
