/* "Start at the size that fits you" on /get-involved: every way into AI
   Safety work that needs no team to join, the time it takes, and what kind
   of work it is. The words for each id are under getInvolved.waysIn.items in
   messages/<locale>/getInvolved.json; WaysInMenu renders them. Kept apart
   from the component so the page (a Server Component) can count the items
   for the line above the menu.

   It began on the Project Hub page (/research), and the projects team still
   answers it: a way in marked `matched` goes through the hub's application
   form, and every other one writes to the projects team. */

import { PROJECTS_EMAIL } from "@/data/research";

export const menuGroups = ["evening", "weekend", "weeks", "semester"] as const;
export const menuKinds = ["research", "policy", "community", "media"] as const;

export type MenuKind = (typeof menuKinds)[number];
export type MenuItem = {
  id: string;
  group: (typeof menuGroups)[number];
  kind: MenuKind;
  /** Needs a supervisor or advisor first, so it goes through the form. */
  matched?: boolean;
  /** The Project Hub asking for help with itself: marked in the list and
      when the wheel lands on it, and given its own band on /research. */
  highlight?: boolean;
};

/** The highlighted way in: helping run the Project Hub itself. */
export const HIGHLIGHT_ID = "runTheHub";

export const menuItems: MenuItem[] = [
  { id: "representative", group: "evening", kind: "policy" },
  { id: "discussion", group: "evening", kind: "community" },
  { id: "shareVideo", group: "evening", kind: "media" },
  { id: "askPolicy", group: "evening", kind: "policy" },
  { id: "bringSomeone", group: "evening", kind: "community" },
  { id: "substack", group: "weekend", kind: "media" },
  { id: "explainerVideo", group: "weekend", kind: "media" },
  { id: "translate", group: "weekend", kind: "media" },
  { id: "consultation", group: "weekend", kind: "policy" },
  { id: "opinionPiece", group: "weekend", kind: "media" },
  { id: "redTeam", group: "weekend", kind: "research" },
  { id: "lunchTalk", group: "weekend", kind: "community" },
  { id: "readingClub", group: "weeks", kind: "community" },
  { id: "policyPaper", group: "weeks", kind: "policy", matched: true },
  { id: "reproduce", group: "weeks", kind: "research", matched: true },
  { id: "sprint", group: "weeks", kind: "research" },
  { id: "event", group: "weeks", kind: "community" },
  { id: "demo", group: "weeks", kind: "research" },
  { id: "interview", group: "weeks", kind: "media" },
  { id: "schoolClass", group: "weeks", kind: "community" },
  { id: "sectorMap", group: "weeks", kind: "policy" },
  { id: HIGHLIGHT_ID, group: "semester", kind: "community", highlight: true },
  { id: "thesis", group: "semester", kind: "research", matched: true },
  { id: "paper", group: "semester", kind: "research", matched: true },
  { id: "positionPaper", group: "semester", kind: "policy", matched: true },
  { id: "placement", group: "semester", kind: "research", matched: true },
  { id: "studentGroup", group: "semester", kind: "community" },
];

/** The link for a way in you can simply start: an email to the projects
    team. The subject stays English in every language, because it is what
    the team's inbox sees, not page text, and it names the item so the inbox
    can sort it. */
export const startMail = (id: string) =>
  `mailto:${PROJECTS_EMAIL}?subject=${encodeURIComponent(`Project Hub: I am starting (${id})`)}`;
