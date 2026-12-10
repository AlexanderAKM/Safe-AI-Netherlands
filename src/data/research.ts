/**
 * Project Hub facts: what has been published, and who supervises.
 *
 * Shared by the landing page (the inverse "Already in the literature" band and
 * the supervisor list) and /research, so a new paper or a new supervisor is
 * added in exactly one place.
 *
 * Venue strings say "workshop" wherever the paper is a workshop paper. All five
 * formal-venue papers here are workshop papers, and a bare "NeurIPS 2025" reads
 * as main track to the exact reader this page is written for. Saying it plainly
 * is the credibility move, not a weakness.
 *
 * The Apart Research placements ("1st Place", "3rd Place", "4th Place") are
 * repo-only: design/briefs/research-evidence.md could not confirm any rank at
 * source. They are held as the soft "Apart Research hackathon" label until
 * someone reads the rank off each project page.
 *
 * "Playing with Perception" is the one entry behind a Google Drive link rather
 * than arXiv, OpenReview, or Apart Research, and the hero's publication count is
 * counted off this array, so a private file would break a counted claim. Checked
 * signed out on 13 September 2026: the file downloads anonymously, so the chip
 * stays. Re-check if the count or the link ever changes.
 *
 * Self-Ablating Transformers is a four-person paper (Ferrao, Mikaelson, Pepper,
 * Perez-Campanero Antolin), not Ferrao solo; the author list was corrected
 * against the published paper.
 */

export type Publication = {
  title: string;
  /** Short form used on the landing chips, where the full venue does not fit. */
  venueShort: string;
  venue: string;
  /** Short form used on the landing chips, where the full title does not fit. */
  chipTitle: string;
  authors: string;
  /** Where the paper lives: arXiv, OpenReview, Apart Research, ... */
  link: string;
  /** The paper has its own page at /research/papers/<slug> instead of linking
      out. With a `pdf` (hosted in public/papers) the page shows it in SAIN's
      reader; without one, the page sends the reader on to `link`. `license`
      is set only when the source states one; the reader page says so. */
  reader?: {
    slug: string;
    pdf?: string;
    license?: string;
  };
  /** Selected landing-page evidence; summaries are grounded in the linked papers. */
  featured?: {
    illustration: "alignment" | "ablation" | "eu-agents";
    venueLabel: string;
    summary: string;
  };
};

export const publications: Publication[] = [
  {
    title:
      "The Anatomy of Alignment: Decomposing Preference Optimization by Steering Sparse Features",
    venueShort: "NeurIPS 2025 workshop · Spotlight",
    venue: "NeurIPS 2025 Mechanistic Interpretability Workshop · Spotlight",
    authors: "Jeremias Ferrao, Matthijs van der Lende, Ilija Lichkovski",
    link: "https://arxiv.org/abs/2509.12934",
    reader: {
      slug: "anatomy-of-alignment",
      pdf: "/papers/anatomy-of-alignment.pdf",
      license: "CC BY 4.0",
    },
    chipTitle: "The Anatomy of Alignment",
    featured: {
      illustration: "alignment",
      venueLabel: "NeurIPS 2025 workshop · Spotlight",
      summary: "A transparent view of preference optimisation reveals how models can learn to favour style and formatting over honesty.",
    },
  },
  {
    title: "Self-Ablating Transformers: More Interpretability, Less Sparsity",
    venueShort: "ICLR 2025 workshop",
    venue: "ICLR 2025 Building Trust Workshop",
    authors:
      "Jeremias Ferrao, Luhan Mikaelson, Keenan Pepper, Natalia Perez-Campanero Antolin",
    link: "https://openreview.net/pdf?id=QcmEb490bK",
    /* The hosted PDF is the arXiv copy (2505.00509): OpenReview does not
       serve its PDF to scripts, and arXiv carries the licence. */
    reader: {
      slug: "self-ablating-transformers",
      pdf: "/papers/self-ablating-transformers.pdf",
      license: "CC BY 4.0",
    },
    chipTitle: "Self-Ablating Transformers",
    featured: {
      illustration: "ablation",
      venueLabel: "ICLR 2025 · Building Trust Workshop",
      summary: "Training small language models to select their active components produces more specialised, interpretable circuits without sacrificing language modelling performance.",
    },
  },
  {
    title: "EU-Agent-Bench: Measuring Illegal Behavior of LLM Agents Under EU Law",
    venueShort: "NeurIPS 2025 workshop",
    venue: "NeurIPS 2025 Regulatable ML Workshop",
    authors: "Ilija Lichkovski, Alexander Müller, Mariam Ibrahim, Tiwai Mhundwa",
    link: "https://arxiv.org/abs/2510.21524",
    reader: {
      slug: "eu-agent-bench",
      pdf: "/papers/eu-agent-bench.pdf",
      license: "CC BY 4.0",
    },
    chipTitle: "EU-Agent-Bench",
    featured: {
      illustration: "eu-agents",
      venueLabel: "NeurIPS 2025 · Regulatable ML Workshop",
      summary: "A benchmark tests whether AI agents take unlawful actions under EU law, even when the user’s request is benign.",
    },
  },
  {
    title:
      "Contextual Sparsity as a Tool for Mechanistic Understanding of Retrieval in Hybrid Foundation Models",
    venueShort: "ICLR 2025 workshop",
    venue: "ICLR 2025 SLLM Workshop",
    authors: "Davide Zani, Felix Michalak, Steven Abreu",
    link: "https://openreview.net/pdf?id=TGWzg86kYv",
    /* A page without the PDF: the paper is only on OpenReview and states no
       licence, so it is not shared here. The page's main action opens it on
       OpenReview. */
    reader: {
      slug: "contextual-sparsity-hybrid-models",
    },
    chipTitle: "Contextual Sparsity",
  },
  {
    title: "Steering Large Language Models using Conceptors",
    venueShort: "NeurIPS 2024 workshop",
    venue: "NeurIPS 2024 Workshop on Foundation Model Interventions",
    authors: "Joris Postmus, Steven Abreu",
    link: "https://jorispos.github.io/conceptor_steering/",
    /* The hosted PDF is the arXiv version (2410.16314), which carries the
       licence; its full title adds "Improving Addition-Based Activation
       Engineering". */
    reader: {
      slug: "steering-conceptors",
      pdf: "/papers/steering-conceptors.pdf",
      license: "CC BY 4.0",
    },
    chipTitle: "Steering LLMs using Conceptors",
  },
  {
    title: "AutoSteer: Weight-Preserving Reinforcement Learning for Interpretable Model Control",
    venueShort: "Apart Research hackathon",
    venue: "Apart Research hackathon",
    authors: "Jeremias Ferrao",
    link: "https://www.apartresearch.com/project/autosteer-weight-preserving-reinforcement-learning-for-interpretable-model-control",
    /* This and the Apart Research reports below, and the Drive report, state
       no licence, so their reader pages show none. */
    reader: {
      slug: "autosteer",
      pdf: "/papers/autosteer.pdf",
    },
    chipTitle: "AutoSteer",
  },
  {
    title: "Local Learning Coefficients Predict Developmental Milestones During GRPO",
    venueShort: "Apart Research hackathon",
    venue: "Apart Research hackathon",
    authors: "Jeremias Ferrao, Ilija Lichkovski",
    link: "https://apartresearch.com/project/local-learning-coefficients-predict-developmental-milestones-during-group-relative-policy-optimization-2te2",
    reader: {
      slug: "local-learning-coefficients-grpo",
      pdf: "/papers/local-learning-coefficients-grpo.pdf",
    },
    chipTitle: "Local Learning Coefficients",
  },
  {
    title: "Collective Deliberation for Safer CBRN Decisions: A Multi-Agent LLM Debate Pipeline",
    venueShort: "Apart Research hackathon",
    venue: "Apart Research hackathon",
    authors: "Alexander Müller, Arsenijs Golicins, Galina Lesnic",
    link: "https://apartresearch.com/project/collective-deliberation-for-safer-cbrn-decisions-a-multi-agent-llm-debate-pipeline-3w8q",
    reader: {
      slug: "cbrn-collective-deliberation",
      pdf: "/papers/cbrn-collective-deliberation.pdf",
    },
    chipTitle: "Collective Deliberation",
  },
  {
    title: "Sandbagging LLMs using Activation Steering",
    venueShort: "Apart Research",
    venue: "Apart Research",
    authors: "Jeremias Ferrao, Davide Zani",
    link: "https://www.apartresearch.com/project/sandbagging-llms-using-activation-steering",
    reader: {
      slug: "sandbagging-activation-steering",
      pdf: "/papers/sandbagging-activation-steering.pdf",
    },
    chipTitle: "Sandbagging LLMs using Activation Steering",
  },
  {
    title: "Cybersecurity Persistence Benchmark",
    venueShort: "Apart Research",
    venue: "Apart Research",
    authors: "Davide Zani, Felix Michalak, Jeremias Ferrao",
    link: "https://www.apartresearch.com/project/cybersecurity-persistence-benchmark",
    reader: {
      slug: "cybersecurity-persistence-benchmark",
      pdf: "/papers/cybersecurity-persistence-benchmark.pdf",
    },
    chipTitle: "Cybersecurity Persistence Benchmark",
  },
  {
    title: "Playing with Perception: Fooling Traffic Sign Classifiers via Copy-Paste Manipulation",
    venueShort: "SAIN project",
    venue: "SAIN Project Hub",
    authors: "Davide Zani, Alexandru Dimofte",
    link: "https://drive.google.com/file/d/1JvhstWaLIHB9QPI-cg5S-1ASexhmqLSN/view",
    reader: {
      slug: "playing-with-perception",
      pdf: "/papers/playing-with-perception.pdf",
    },
    chipTitle: "Playing with Perception",
  },
  {
    title: "AI Misinformation and Threats to Democratic Rights",
    venueShort: "Apart Research",
    venue: "Apart Research",
    authors: "Davide Zani, Mariam Ibrahim, Tiwai Mhundwa, Felix Michalak, Andrei Avram",
    link: "https://www.apartresearch.com/project/ai-misinformation-and-threats-to-democratic-rights",
    reader: {
      slug: "ai-misinformation-democratic-rights",
      pdf: "/papers/ai-misinformation-democratic-rights.pdf",
    },
    chipTitle: "AI Misinformation and Democratic Rights",
  },
];

export type Supervisor = {
  name: string;
  position: string;
  /** Trimmed to fit the landing's 196px name column plus affiliation. */
  positionShort: string;
  /** The /research card, up to ~336 CSS wide. */
  image: string;
  /** The landing circle, 88-104 CSS. Written by `npm run images`. */
  imageSmall: string;
  /** Their research agenda or profile, which the portrait links to. Left out
      until they have one; the portrait is then not a link. */
  agenda?: string;
  /** How much room they have this round; "open" when left out. See
      `Availability`. A single project can override it (src/data/projects.ts). */
  availability?: Availability;
  /** For a limited supervisor, the key of the limit in a few words, shown
      after "Limited:". The words are text, so they live in
      messages/<locale>/projectHub.json under `availability.notes.<key>`:
      "faustoCarcassi" reads "1 place left across his projects". For a full
      supervisor, the key of the line shown instead of "Full for now": "away"
      reads "Not available for now", for someone who is not taking students
      because they are away rather than because their places are taken. */
  availabilityNote?: string;
};

/* How much room a supervisor (or one project) has this round.
   - open: taking students.
   - limited: a few places left; `availabilityNote` says how many.
   - full: not taking students now. Still listed, greyed out, and left out of
     the hero's open count.
   - unconfirmed: not yet confirmed as able to supervise this round. Listed
     after everyone else, portrait faded, "Availability to be confirmed". */
export type Availability = "open" | "limited" | "full" | "unconfirmed";

export const supervisors: Supervisor[] = [
  {
    name: "Steven Abreu",
    availability: "unconfirmed",
    position: "Research Scientist, MakerMaker",
    positionShort: "Research Scientist, MakerMaker",
    image: "/photos/supervisors/steven-800.webp",
    imageSmall: "/photos/supervisors/steven-312.webp",
    agenda:
      "https://docs.google.com/document/d/1UIGpTGYUk9nGvH1H5l5oHclRfNT4pCJ7ArQoIIdDNT4/edit?usp=sharing",
  },
  {
    name: "Fatih Turkmen",
    position: "Associate Professor of Computer Science, University of Groningen",
    positionShort: "Associate Professor, University of Groningen",
    image: "/photos/supervisors/Fatih_3.png",
    imageSmall: "/photos/supervisors/Fatih_3-312.png",
    agenda:
      "https://docs.google.com/document/d/15UNTtMQYEfO0WQjNKC3QyXHdYW1S2TtITbU94ZltZOc/edit?usp=sharing",
  },
  {
    name: "Jobst Heitzig",
    availability: "unconfirmed",
    position:
      "Working Group Leader, Senior Scientist, Potsdam Institute for Climate Impact Research",
    positionShort: "Senior Scientist, Potsdam Institute",
    image: "/photos/supervisors/Jobst.png",
    imageSmall: "/photos/supervisors/Jobst-312.png",
    agenda:
      "https://docs.google.com/document/d/1jGBETx0wVUSAZhk4RK6Rett4FVRwTgdUna7Wi2aMg_k/edit?usp=sharing",
  },
  {
    name: "Guillaume Pourcel",
    availability: "unconfirmed",
    position: "PhD AI Candidate, University of Groningen",
    positionShort: "PhD AI Candidate, University of Groningen",
    image: "/photos/supervisors/Guillame.jpg",
    imageSmall: "/photos/supervisors/Guillame-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1kr-lo1Qr_k7Yq3C1eoPg9gwFKlJ9PflTWqGrexA8Nxc/edit?usp=sharing",
  },
  {
    name: "Ana Lucic",
    availability: "full",
    position: "Assistant Professor, University of Amsterdam",
    positionShort: "Assistant Professor, University of Amsterdam",
    image: "/photos/supervisors/Ana_Lucic-800.png",
    imageSmall: "/photos/supervisors/Ana_Lucic-312.png",
    agenda:
      "https://docs.google.com/document/d/1IhPnQWQEN6ykshxW9B6xWehtfPwSl0B4T5HzrKyMnn8/edit?usp=sharing",
  },
  /* Away from December 2026 (in the US), so not taking students for now. */
  {
    name: "Leon Eshuijs",
    availability: "full",
    availabilityNote: "away",
    position: "PhD student, Vrije Universiteit Amsterdam",
    positionShort: "PhD student, VU Amsterdam",
    /* The source is 640px square, so there is no 800 rung; the card uses the
       original. */
    image: "/photos/supervisors/Leon_Eshuijs.png",
    imageSmall: "/photos/supervisors/Leon_Eshuijs-312.png",
    agenda:
      "https://docs.google.com/document/d/122Bvbp-Om_6-KKq8f_DorvbDnEXYEzcNrsvVPbmpa2o/edit?usp=drivesdk",
  },
  /* The four Amsterdam supervisors confirmed in October 2026. Positions are
     taken from the agendas they wrote for SAIN; the agendas are shared with
     anyone who has the link. */
  {
    name: "Filip Ilievski",
    position: "Assistant Professor of Commonsense AI, Vrije Universiteit Amsterdam",
    positionShort: "Assistant Professor, VU Amsterdam",
    /* The source is 483px wide, so there is no 800 rung. */
    image: "/photos/supervisors/Filip_Ilievski.jpg",
    imageSmall: "/photos/supervisors/Filip_Ilievski-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1FvdDTbzwoOI6eXJfvzdq4yvBqrBgwOe7FGBJFDLEuP8/edit?usp=sharing",
  },
  {
    name: "Satchit Chatterji",
    position: "PhD candidate, University of Amsterdam",
    positionShort: "PhD candidate, University of Amsterdam",
    /* The source is 576px square, so there is no 800 rung. */
    image: "/photos/supervisors/Satchit_Chatterji.jpg",
    imageSmall: "/photos/supervisors/Satchit_Chatterji-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1iumFQp6NNNAhzwaFMY8t6-iE-jpSepjAhjNRsBMiW3k/edit?usp=sharing",
  },
  /* Away from December 2026 and not reachable by email; he will be back. */
  {
    name: "Sandro Pezzelle",
    availability: "full",
    availabilityNote: "away",
    position: "Assistant Professor in Responsible AI, ILLC, University of Amsterdam",
    positionShort: "Assistant Professor, University of Amsterdam",
    image: "/photos/supervisors/Sandro_Pezzelle-800.jpg",
    imageSmall: "/photos/supervisors/Sandro_Pezzelle-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1GIFYPzEXVrRLYNT27PNV5L9TPAGcYl7gLMJoXEy1agY/edit?usp=sharing",
  },
  {
    name: "Fausto Carcassi",
    availability: "limited",
    // "1 place left across his projects"
    availabilityNote: "faustoCarcassi",
    position: "Assistant Professor, ILLC, University of Amsterdam",
    positionShort: "Assistant Professor, University of Amsterdam",
    image: "/photos/supervisors/Fausto_Carcassi-800.jpg",
    imageSmall: "/photos/supervisors/Fausto_Carcassi-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1JDNKwhsbOJD3kSR2SDvOnIV_xlM1ozEOpYvySRanREQ/edit?usp=sharing",
  },
  /* Joined December 2026. Position from the bio he gave SAIN. He has no SAIN
     agenda yet, so his portrait links nowhere; his topic is a project in the
     Airtable tracker. The source is his photo less a black strip along its
     top, 634px square, so there is no 800 rung. */
  {
    name: "Erman Acar",
    position: "Assistant Professor of Safe and Explainable AI in Finance, University of Amsterdam",
    positionShort: "Assistant Professor, University of Amsterdam",
    image: "/photos/supervisors/Erman_Acar.webp",
    imageSmall: "/photos/supervisors/Erman_Acar-312.webp",
  },
  /* Joined October 2026. Position from his SAIN agenda, which describes him
     as an assistant professor at the VU working on neurosymbolic machine
     learning. */
  {
    name: "Emile van Krieken",
    position: "Assistant Professor, Vrije Universiteit Amsterdam",
    positionShort: "Assistant Professor, VU Amsterdam",
    image: "/photos/supervisors/Emile_van_Krieken-800.jpg",
    imageSmall: "/photos/supervisors/Emile_van_Krieken-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1idEzHtH4QzusQ3wpwGyBkEeCLNZsc5DD_jcw-U8CNHA/edit?usp=sharing",
  },
  {
    name: "Peter Bloem",
    position: "Assistant Professor, Vrije Universiteit Amsterdam",
    positionShort: "Assistant Professor, VU Amsterdam",
    /* The source is 469px square, so there is no 800 rung. */
    image: "/photos/supervisors/Peter_Bloem.jpg",
    imageSmall: "/photos/supervisors/Peter_Bloem-312.jpg",
    agenda:
      "https://docs.google.com/document/d/1FemtRz4vx2-i7MTamkOqngWjcDfHzXuHUtqBF1_wHzA/edit?usp=sharing",
  },
  /* Confirmed by email in November 2026, based in The Hague. His profile
     document is still to come, so his portrait links nowhere yet; his topics
     are projects in the Airtable tracker. The photo is his own, cropped square
     as he invited. */
  {
    name: "William Lippert",
    position: "Senior Non-Resident Fellow, Global Governance Institute (GGI); based in The Hague",
    positionShort: "Senior Non-Resident Fellow, GGI",
    image: "/photos/supervisors/William_Lippert-800.jpg",
    imageSmall: "/photos/supervisors/William_Lippert-312.jpg",
  },
  /* Joined December 2026. She co-supervises Filip's project on AI
     narratives and is open to proposals of her own; position from her SAIN
     agenda, which anyone with the link can read. */
  {
    name: "Gabriella Bollici",
    position: "PhD candidate, Vrije Universiteit Amsterdam",
    positionShort: "PhD candidate, VU Amsterdam",
    image: "/photos/supervisors/Gabriella_Bollici-800.jpg",
    imageSmall: "/photos/supervisors/Gabriella_Bollici-312.jpg",
    agenda: "https://docs.google.com/document/d/1pRHCbX31F2Qwf4B6myZ_Wu2Wna3LVc1K6bb_-tXM-Cw/edit",
  },
  /* Joined December 2026. He is not a research supervisor: he leads the
     tracker's project to start an AI safety community in Ghent, and is here
     so that card shows his face. Position from his own website; the photo
     is the one he sent. No agenda, so his portrait is not a link. */
  {
    name: "Michiel Rollier",
    position: "Physicist (PhD); starting an AI safety community in Ghent",
    positionShort: "Physicist, Ghent",
    image: "/photos/supervisors/Michiel_Rollier-800.jpg",
    imageSmall: "/photos/supervisors/Michiel_Rollier-312.jpg",
  },
];

/* Taking students first (open or limited), then those to be confirmed, then
   the full ones, each group in the order given. A supervisor moves on their
   own once their availability changes. */
const AVAILABILITY_RANK: Record<Availability, number> = {
  open: 0,
  limited: 0,
  unconfirmed: 1,
  full: 2,
};

export function availabilityRank(availability: Availability = "open") {
  return AVAILABILITY_RANK[availability];
}

export function byAvailability<T extends Pick<Supervisor, "availability">>(people: T[]) {
  return [...people].sort((a, b) => availabilityRank(a.availability) - availabilityRank(b.availability));
}

/* A name as it compares: case, accents and spacing set aside, so the
   tracker's "Fausto  carcassi" or "Filip Ilievski " still finds the person. */
const nameKey = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const byName = new Map(supervisors.map((person) => [nameKey(person.name), person] as const));

/** The supervisor by this name, if they are listed here. The tracker
    (src/data/tracker.ts) only knows a supervisor by the name in front of a
    project's title, so this is how its cards find their portrait and
    agenda. */
export function supervisorOf(name?: string) {
  return name ? byName.get(nameKey(name)) : undefined;
}

/** The research agenda of the supervisor by this name, if they are listed
    here and have one. */
export function agendaOf(name?: string) {
  return supervisorOf(name)?.agenda;
}

/** Full or not yet confirmed: their portrait is greyed out. */
export function isGreyedOut(availability: Availability = "open") {
  return availability === "full" || availability === "unconfirmed";
}

/** A translator for the `projectHub.availability` messages:
    useTranslations("projectHub.availability") in a component. */
export type AvailabilityTranslator = (key: string, values?: Record<string, string>) => string;

/** The words that say a status, wherever a portrait or card shows it; none
    for open. `note` is an `availabilityNote` key: the limit of a limited
    supervisor, or the line a full one shows instead of "Full for now". */
export function availabilityLine(
  t: AvailabilityTranslator,
  availability: Availability = "open",
  note?: string,
) {
  if (availability === "limited") {
    return note ? t("limited", { note: t(`notes.${note}`) }) : t("limitedPlaces");
  }
  if (availability === "full") return note ? t(`notes.${note}`) : t("full");
  if (availability === "unconfirmed") return t("unconfirmed");
  return null;
}

/* Where a paper opens: SAIN's own reader when the PDF is hosted here,
   otherwise the paper's source. An internal href has to go through next/link. */
export function paperHref(paper: Publication) {
  return paper.reader ? `/research/papers/${paper.reader.slug}` : paper.link;
}

/* How the reader page names the paper's source: "View on arXiv". A paper on
   its own project page has no name to give, so the page passes the words for
   one in the reader's language ("the project page"). */
export function paperSourceName(paper: Publication, projectPage: string) {
  const host = new URL(paper.link).hostname;
  if (host.endsWith("arxiv.org")) return "arXiv";
  if (host.endsWith("openreview.net")) return "OpenReview";
  if (host.endsWith("apartresearch.com")) return "Apart Research";
  if (host.endsWith("drive.google.com")) return "Google Drive";
  if (host.endsWith("github.io")) return projectPage;
  return host.replace(/^www\./, "");
}

export const RESEARCH_EMAIL = "research@safeainetherlands.org";
/* The Project Hub's inbox, which the v3 handbook names as the primary
   contact for projects. */
export const PROJECTS_EMAIL = "projects@safeainetherlands.org";
/* Every "Apply for a project" button for the Project Hub goes here: SAIN's one
   Fillout sign-up form, which has its own paths for joining or proposing a
   project, supervising, and courses. The form calls itself an application, so
   the buttons do too. It is the same
   form as COMMUNITY_JOIN_URL (src/data/siteContact.ts). */
export const RESEARCH_INTEREST_FORM_URL = "https://sainonboard.fillout.com/new";
/* The page that holds that form on this site (src/app/research/apply). Every
   "Apply for a project" button goes here rather than off the site. */
export const APPLY_PATH = "/research/apply";
/* Every "Become a supervisor" link goes here (upstream #57), not to the inbox. */
export const SUPERVISOR_INTEREST_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScpE5jSBGAihD_8qJn7wRWdEFGieYQdLaPUZ8JiZyUVpn519g/viewform";
