/* SAIN's governing documents, at /about/<slug>. The markdown is
   docs/<fileName>, and its translations docs/<locale>/<fileName>
   (src/i18n/documents.ts). Each one's eyebrow, title and description are
   text, so `key` names them under documents.items in
   messages/<locale>/about.json. */
export const sainDocuments = [
  {
    slug: "vision",
    key: "vision",
    fileName: "vision.md",
  },
  {
    slug: "theory-of-change",
    key: "theoryOfChange",
    fileName: "theory_of_change.md",
  },
  {
    slug: "code-of-conduct",
    key: "codeOfConduct",
    fileName: "code_of_conduct.md",
  },
] as const;

export type SainDocument = (typeof sainDocuments)[number];

/* The privacy policy is a SAIN document too, but not one of the governing
   documents the About page introduces, and it lives at the short address
   /privacy so it is easy to give out. Its text is under
   documents.items.privacyPolicy in messages/<locale>/about.json, like the
   others. */
export const privacyPolicy = {
  key: "privacyPolicy",
  fileName: "privacy_policy.md",
  href: "/privacy",
} as const;

/** One document as a page renders it: its message key, its markdown file and
 *  its address. */
export type PublishedDocument = {
  key: string;
  fileName: string;
  href: string;
};

/** Every document page on the site, governing documents first. */
export const publishedDocuments: PublishedDocument[] = [
  ...sainDocuments.map((document) => ({
    key: document.key,
    fileName: document.fileName,
    href: `/about/${document.slug}`,
  })),
  privacyPolicy,
];

export function getSainDocument(slug: string) {
  return sainDocuments.find((document) => document.slug === slug);
}
