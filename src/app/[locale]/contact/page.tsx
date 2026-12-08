import { Fragment, use } from "react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localeAlternates } from "@/i18n/metadata";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

import Reveal from "@/components/landing/Reveal";
import SectionOrbits from "@/components/landing/SectionOrbits";
import {
  chapterRoleEmails,
  leadershipContacts,
  nationalContacts,
  registeredAddress,
} from "@/data/siteContact";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates({ locale, path: "/contact" }),
  };
}

/* The two places SAIN publishes, both linked from the site's structured data
   already. Nothing else belongs on a contact page. What each one carries is
   under contact.elsewhere.online.<id>. */
const online = [
  {
    id: "substack",
    name: "Substack",
    href: "https://safeainetherlands.substack.com/",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/safe-ai-netherlands/",
  },
];

const emailLinkClass =
  "font-sans text-label text-navy underline decoration-navy/20 underline-offset-4 transition-[text-decoration-color] hover:decoration-navy focus-visible:decoration-navy [overflow-wrap:anywhere]";

export default function ContactPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("contact");
  const tCommon = useTranslations("common");
  return (
    <>
      {/* A directory, not a pitch: the hero says which question this page
          answers and then gets out of the way. No CTA, because the action the
          reader came for is on every row below. */}
      <section
        aria-labelledby="contact-heading"
        className="relative isolate overflow-hidden bg-white"
      >
        <SectionOrbits className="-left-24 top-0 h-[420px] w-[320px] md:-left-14" />
        <div className="shell band-hero flex flex-col gap-6">
          <h1
            id="contact-heading"
            className="max-w-[760px] font-serif text-display text-navy"
          >
            {t("hero.heading")}
          </h1>
          <p className="max-w-[var(--container-copy)] font-sans text-body text-navy/72">
            {t("hero.intro")}
          </p>
        </div>
      </section>

      {/* National role addresses. Five rows on hairlines, because five cards
          would give a list of inboxes the weight of a section. */}
      <section aria-labelledby="national-heading" className="bg-white">
        <div className="shell">
          <div className="border-t border-navy/14" />
        </div>
        <Reveal className="shell band-section flex flex-col gap-8">
          <div className="flex flex-col gap-2.5">
            <h2
              id="national-heading"
              className="font-serif text-heading text-navy"
            >
              {t("national.heading")}
            </h2>
            <p className="max-w-[var(--container-copy)] font-sans text-body text-navy/74">
              {t("national.intro")}
            </p>
          </div>

          <ul className="flex flex-col">
            {nationalContacts.map((contact) => (
              <li
                key={contact.email}
                className="grid items-baseline gap-x-8 gap-y-1.5 border-t border-navy/10 py-5 md:grid-cols-[minmax(0,210px)_minmax(0,1fr)_minmax(0,auto)]"
              >
                <h3 className="font-serif text-title-sm text-navy">
                  {t(`national.inboxes.${contact.id}.label`)}
                </h3>
                <p className="font-sans text-body text-navy/72">
                  {t(`national.inboxes.${contact.id}.detail`)}
                </p>
                <a href={`mailto:${contact.email}`} className={emailLinkClass}>
                  {contact.email}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* The cities. Same rows, three times, because the chapters are peers. */}
      <section
        aria-labelledby="chapters-heading"
        className="border-t border-navy/10 bg-cream"
      >
        <Reveal className="shell band-section flex flex-col gap-8">
          <div className="flex flex-col gap-2.5">
            <h2
              id="chapters-heading"
              className="font-serif text-heading-sm text-navy"
            >
              {t("chapters.heading")}
            </h2>
            <p className="max-w-[var(--container-copy)] font-sans text-body text-navy/74">
              {t("chapters.intro")}
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-3 lg:gap-8">
            {chapterRoleEmails.map((chapter) => (
              <article key={chapter.chapter} className="flex flex-col gap-4">
                <h3 className="font-serif text-title text-navy">
                  {chapter.chapter}
                </h3>
                <ul className="flex flex-col">
                  {chapter.roles.map((role) => (
                    <li
                      key={`${chapter.chapter}-${role.id}`}
                      className="flex flex-col gap-1 border-t border-navy/10 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <span className="font-sans text-caption text-navy/65">
                        {t(`chapters.roles.${role.id}`)}
                      </span>
                      <a
                        href={`mailto:${role.email}`}
                        className={`${emailLinkClass} sm:text-right`}
                      >
                        {role.email}
                      </a>
                    </li>
                  ))}
                </ul>
                <Link
                  href={chapter.href}
                  className="inline-flex w-fit items-center gap-1.5 font-sans text-label text-navy underline decoration-navy/20 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
                >
                  {t("chapters.view")}
                  <ArrowRight size={16} weight="regular" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          {/* The one ask a directory can earn, and the page's only orange:
              writing to a chapter and joining one are different doors, and
              this is the second. */}
          <div className="flex flex-col gap-4 border-t border-navy/14 pt-7">
            <p className="max-w-[var(--container-copy)] font-sans text-body text-navy/74">
              {t("chapters.join")}
            </p>
            {/* "Join the community" is reserved site-wide for the onboarding
                form; this is the community page, so it says so. */}
            <Link href="/community" className="btn-accent w-fit">
              {t("chapters.visitCommunity")}
            </Link>
          </div>
        </Reveal>
      </section>

      {/* The named leads. The shared inboxes were printed two bands ago, so
          this one prints only what is new: the person, and the address only
          they read. Cells on a left hairline rather than a fourth stack of
          label-and-email rows. */}
      <section
        aria-labelledby="leads-heading"
        className="border-t border-navy/10 bg-white"
      >
        <Reveal className="shell band-section flex flex-col gap-8">
          <div className="flex flex-col gap-2.5">
            <h2 id="leads-heading" className="font-serif text-heading-sm text-navy">
              {t("leads.heading")}
            </h2>
            <p className="max-w-[var(--container-copy)] font-sans text-body text-navy/74">
              {t("leads.intro")}
            </p>
          </div>

          <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {leadershipContacts.map((person) => (
              <li
                key={person.names}
                className="flex flex-col gap-3 border-l border-navy/14 py-1 pl-[18px]"
              >
                <div>
                  <h3 className="font-serif text-title-sm text-navy">
                    {person.names}
                  </h3>
                  <p className="mt-0.5 font-sans text-footnote text-navy/65">
                    {t(`leads.people.${person.id}.role`)}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <a
                    href={`mailto:${person.email}`}
                    className={emailLinkClass}
                  >
                    {person.email}
                  </a>
                  {person.alsoAnswers ? (
                    <p className="font-sans text-footnote text-navy/60">
                      {t(`leads.people.${person.id}.alsoAnswers`)}
                    </p>
                  ) : null}
                </div>
                {person.linkedin ? (
                  <a
                    href={person.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1.5 font-sans text-label text-navy/72 underline decoration-navy/20 underline-offset-4 hover:text-navy hover:decoration-navy focus-visible:text-navy"
                  >
                    {t("leads.profile")}
                    <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                    <span className="sr-only"> {tCommon("a11y.opensInNewTab")}</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* What is left of a contact page once the inboxes are done: where the
          foundation is registered, and where it publishes. */}
      <section
        aria-labelledby="elsewhere-heading"
        className="border-t border-navy/10 bg-cream"
      >
        <Reveal className="shell band-index flex flex-col gap-8">
          <h2
            id="elsewhere-heading"
            className="font-serif text-heading-sm text-navy"
          >
            {t("elsewhere.heading")}
          </h2>
          <div className="grid gap-8 border-t border-navy/14 pt-6 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col gap-2">
              {/* Column labels, not section names: the kicker is reserved for
                  the latter, and this band already has its heading. */}
              <p className="font-sans text-caption text-navy/65">
                {t("elsewhere.addressLabel")}
              </p>
              <address className="font-sans text-body not-italic text-navy/74">
                {registeredAddress.map((line) => (
                  <Fragment key={line}>
                    {line}
                    <br />
                  </Fragment>
                ))}
                {t("elsewhere.country")}
              </address>
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-sans text-caption text-navy/65">{t("elsewhere.onlineLabel")}</p>
              <ul className="flex flex-col gap-2">
                {online.map((channel) => (
                  <li key={channel.name} className="flex flex-wrap items-baseline gap-x-3">
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-sans text-body text-navy underline decoration-navy/20 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
                    >
                      {channel.name}
                      <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                      <span className="sr-only"> {tCommon("a11y.opensInNewTab")}</span>
                    </a>
                    <span className="font-sans text-caption text-navy/65">
                      {t(`elsewhere.online.${channel.id}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
