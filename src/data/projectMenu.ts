/* The "Don't know where to start?" menu on /research: every way in, the time
   it takes, and what kind of work it is. The words for each id are under
   projectHub.menu.items in messages/<locale>/projectHub.json; ProjectMenu
   renders them. Kept apart from the component so the page (a Server
   Component) can count the items for the line above the menu. */

export const menuGroups = ["evening", "weekend", "weeks", "semester"] as const;
export const menuKinds = ["research", "policy", "community", "media"] as const;

export type MenuKind = (typeof menuKinds)[number];
export type MenuItem = {
  id: string;
  group: (typeof menuGroups)[number];
  kind: MenuKind;
  /** Needs a supervisor or advisor first, so it goes through the form. */
  matched?: boolean;
};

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
  { id: "thesis", group: "semester", kind: "research", matched: true },
  { id: "paper", group: "semester", kind: "research", matched: true },
  { id: "positionPaper", group: "semester", kind: "policy", matched: true },
  { id: "placement", group: "semester", kind: "research", matched: true },
  { id: "studentGroup", group: "semester", kind: "community" },
];
