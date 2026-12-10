import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ClientMessages from "@/i18n/ClientMessages";
import { localeAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { use } from "react";
import { ArrowRight, ArrowUpRight, BookOpen } from "@phosphor-icons/react/dist/ssr";

import Reveal from "@/components/landing/Reveal";
import FittingTheCurve from "@/components/research/FittingTheCurve";
import FeaturedPublications from "@/components/research/FeaturedPublications";
import SectionOrbits from "@/components/research/SectionOrbits";
import SupervisorRow from "@/components/research/SupervisorRow";
import HeroFacts from "@/components/research/HeroFacts";
import ProjectFinder from "@/components/research/ProjectFinder";
import ProjectPath from "@/components/research/ProjectPath";
import { HIGHLIGHT_ID, startMail } from "@/data/waysIn";
import {
  paperHref,
  publications,
  APPLY_PATH,
  PROJECTS_EMAIL,
  SUPERVISOR_INTEREST_FORM_URL,
} from "@/data/research";
import FormLanguageNote from "@/components/FormLanguageNote";
import OpenOnHash from "@/components/OpenOnHash";
import SectionFold from "@/components/research/SectionFold";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "projectHub.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates({ locale, path: "/research" }),
  };
}

/* The subject stays English in every language: it is what the projects
   team's inbox sees, not page text. */
const PROJECTS_MAILTO = `mailto:${PROJECTS_EMAIL}?subject=${encodeURIComponent(
  "Project Hub: question",
)}`;

/* The three steps every project takes, under process.steps. The page gives
   each a title and two sentences; the handbook has the rest. */
const processSteps = [
  { id: "choose", numeral: "01" },
  { id: "support", numeral: "02" },
  { id: "publish", numeral: "03" },
] as const;

/* Why people apply, under why.reasons. */
const whyReasons = ["show", "notAlone", "findOut", "fitsTime"] as const;

/* Who the hub is open to, under eligibility.groups. */
const eligibility = ["students", "researchers", "policy", "unaffiliated"] as const;

export default function ResearchPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("projectHub");
  const tA11y = useTranslations("common.a11y");
  return (
    <>
      {/* Links from the landing, the handbook and the paper reader land
          inside folds (#publications), so this opens them. */}
      <OpenOnHash />

      {/* Hero. The claim on the left, the argument of the page drawn on the
          right: a scatter, three people fitting a line through it, and the line
          leaving the plot as two pinned pages. White fades into paper in the last
          5%, a seam rather than a sky. */}
      <section
        aria-labelledby="research-hero-heading"
        className="relative isolate overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(in oklab 180deg, white 0%, white 95%, #f7f5f2 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div
            className="absolute -left-8 -top-20 h-[400px] w-[200px] opacity-[0.07] md:-left-4 md:-top-12 md:h-[440px] md:w-[260px] md:opacity-[0.12]"
            style={{
              backgroundImage: "url('/illustrations/hero-orbits.svg')",
              backgroundSize: "260px 440px",
              backgroundRepeat: "no-repeat",
              maskImage: "linear-gradient(to right, black 15%, transparent 100%)",
            }}
          />
          <svg
            className="absolute -bottom-10 -right-10 h-[190px] w-[190px] -scale-x-100 text-navy opacity-[0.06] md:h-[230px] md:w-[230px] md:opacity-[0.09]"
            viewBox="0 0 230 230"
            fill="none"
          >
            <g stroke="currentColor" strokeWidth="1">
              <circle cx="0" cy="230" r="85" />
              <circle cx="0" cy="230" r="119" />
              <circle cx="0" cy="230" r="153" />
            </g>
            <path d="M167 80 Q168 87 174 88 Q168 89 167 96 Q166 89 160 88 Q166 87 167 80Z" fill="currentColor" />
          </svg>
        </div>

        <div className="shell band-hero grid min-h-[60dvh] items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] xl:grid-cols-[minmax(0,700px)_minmax(0,1fr)]">
          <Reveal hero className="flex min-w-0 flex-col gap-6">
            <h1 id="research-hero-heading" className="font-serif text-display text-navy">
              {t("hero.heading")}
            </h1>
            <p className="max-w-[620px] font-sans text-body text-navy/72">
              {t("hero.intro")}
            </p>
            {/* Three ways on, in order of weight: apply (the one orange
                button), read how the hub works (an outline button, so the
                handbook is findable from the first screen), and the plain
                link down to the projects. */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
              <Link href={APPLY_PATH} className="btn-accent gap-2">
                {t("actions.applyForProject")}
                <ArrowRight size={16} weight="regular" aria-hidden="true" />
              </Link>
              <Link href="/research/handbook" className="btn-outline-ink gap-2">
                <BookOpen size={18} weight="regular" aria-hidden="true" />
                {t("hero.readHandbook")}
              </Link>
              <Link
                href="#projects"
                className="inline-flex items-center gap-2 font-sans text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
              >
                {t("actions.browseProjects")}
                <ArrowRight size={16} weight="regular" aria-hidden="true" />
              </Link>
            </div>

            <ClientMessages namespaces={["projectHub.facts"]}>
              <HeroFacts />
            </ClientMessages>
          </Reveal>

          <Reveal hero delay={0.08} className="flex min-w-0 items-center justify-center lg:justify-end">
            <FittingTheCurve />
          </Reveal>
        </div>

        {/* Why a project, as the hero's second half and not a band of its
            own: the step between a course and a career, the four reasons
            people apply, and the path drawn beside them. All of it open,
            under one hairline. */}
        <div id="why" className="shell scroll-mt-28 pb-14 md:pb-20">
          <div className="grid gap-10 border-t border-navy/14 pt-10 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-16">
            <div className="min-w-0 max-w-[720px]">
              <h2 id="why-heading" className="font-serif text-heading-sm text-navy">
                {t("why.heading")}
              </h2>
              {/* The eligibility list's dashes, top-aligned here because
                  these items run to two lines. */}
              <ul role="list" className="mt-5 flex flex-col gap-2.5">
                {whyReasons.map((reason) => (
                  <li key={reason} className="flex gap-3 font-sans text-kicker-sm leading-[22px] text-navy">
                    <span className="mt-[11px] h-px w-4 shrink-0 bg-navy/30" aria-hidden="true" />
                    {t(`why.reasons.${reason}`)}
                  </li>
                ))}
              </ul>
            </div>

            <ClientMessages namespaces={["projectHub.path"]}>
              <ProjectPath />
            </ClientMessages>
          </div>
        </div>
      </section>

      {/* The people, before the projects: the reader meets who they would work
          with, then what they would work on. White ground, one orbit,
          portraits you can click through to the agenda each person actually
          wrote. */}
      <section
        id="supervisors"
        aria-labelledby="supervisors-heading"
        className="relative isolate scroll-mt-36 overflow-hidden border-t border-navy/10 bg-white"
      >
        <SectionOrbits className="-left-20 top-10 h-[400px] w-[300px] md:-left-12" />
        <div className="shell band-section">
          <Reveal className="flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <h2 id="supervisors-heading" className="max-w-[620px] font-serif text-heading-sm text-navy">
                {t("supervisors.heading")}
              </h2>
              <p className="max-w-[720px] font-sans text-body text-navy/74">
                {t("supervisors.intro")}
              </p>
            </div>

            <SupervisorRow />

            {/* The page's one supervisor moment, placed where the reader has
                just finished checking the other supervisors. One row under a
                hairline: the ask on the left, the button on the right. */}
            <div className="flex flex-col gap-6 border-t border-navy/14 pt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
              <div className="flex max-w-[720px] flex-col gap-2">
                <h3 className="font-serif text-title text-navy">{t("supervisors.supervise.heading")}</h3>
                <p className="font-sans text-body text-navy/74">
                  {t("supervisors.supervise.body")}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                <a
                  href={SUPERVISOR_INTEREST_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-ink gap-2"
                >
                  {t("actions.becomeSupervisor")}
                  <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                  <span className="sr-only"> {tA11y("opensInNewTab")}</span>
                </a>
                <FormLanguageNote />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* The projects themselves, right after the people who offer them.
          Every project goes through the same application form, so "Apply for
          a project" sits once beside the header instead of on each card. */}
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="scroll-mt-28 border-t border-navy/10 bg-cream"
      >
        <div className="shell band-section flex flex-col gap-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="flex max-w-[760px] flex-col gap-4">
              <h2 id="projects-heading" className="font-serif text-heading text-navy">
                {t("projects.heading")}
              </h2>
              <p className="font-sans text-body text-navy/74">
                {t("projects.intro")}
              </p>
            </div>
            <Link href={APPLY_PATH} className="btn-accent shrink-0 gap-2 self-start lg:self-center">
              {t("actions.applyForProject")}
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </div>
          {/* Both lists are here, as either can show: the tracker, or the
              hand-kept cards when it cannot be loaded. */}
          <ClientMessages
            namespaces={[
              "projectHub.finder",
              "projectHub.tracker",
              "projectHub.browser",
              "projectHub.availability",
              "common.a11y",
            ]}
          >
            <ProjectFinder />
          </ClientMessages>
        </div>
      </section>

      {/* The hall of fame: the page's proof, in its own band. The claim and
          the three featured papers are open; only the full record, as chips,
          folds beneath them. Navy, like the landing's research band, so a
          paper met there looks the same here. */}
      <section id="hall-of-fame" aria-labelledby="hall-of-fame-heading" className="scroll-mt-36 bg-navy text-white">
        <div className="shell band-section">
          <Reveal>
            <div className="max-w-[760px]">
              <h2 id="hall-of-fame-heading" className="font-serif text-heading">
                {t("hallOfFame.heading")}
              </h2>
              <p className="mt-4 text-body text-white/75">{t("hallOfFame.body")}</p>
            </div>

            <div id="papers" className="mt-10 scroll-mt-36 md:mt-12">
              <h3 className="font-serif text-kicker italic text-white/60">{t("hallOfFame.featured")}</h3>
              <FeaturedPublications />
            </div>

            <SectionFold
              tone="navy"
              label={t("hallOfFame.more", { count: publications.length })}
              className="mt-10 md:mt-12"
            >
              {/* The full record. The landing and the handbook both deep-link
                  to #publications, so the id belongs on the list itself, and
                  <OpenOnHash> opens the fold when they do. Venues and titles
                  are the papers' own, in English. */}
              <ul
                role="list"
                id="publications"
                aria-label={t("hallOfFame.allPublications")}
                className="research-publications grid scroll-mt-36 gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {publications.map((paper) => {
                  /* Hosted papers open in the reader on this site; any
                     paper without a PDF here still goes to its source. */
                  const chip = (
                    <>
                      <span lang="en" className="w-[118px] shrink-0 font-sans text-footnote font-medium text-orange md:w-[136px]">
                        {paper.venueShort}
                      </span>
                      <span className="min-w-0 font-serif text-kicker-sm text-white">
                        <span lang="en">{paper.chipTitle}</span>
                        {paper.reader ? (
                          <ArrowRight
                            size={14}
                            weight="regular"
                            aria-hidden="true"
                            className="ml-1 inline-block shrink-0 align-[-2px] text-white/70"
                          />
                        ) : (
                          <>
                            <ArrowUpRight
                              size={14}
                              weight="regular"
                              aria-hidden="true"
                              className="ml-1 inline-block shrink-0 align-[-2px] text-white/70"
                            />
                            <span className="sr-only"> {tA11y("opensInNewTab")}</span>
                          </>
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={paper.link} className="flex">
                      {paper.reader ? (
                        <Link href={paperHref(paper)} className="pub-chip w-full">
                          {chip}
                        </Link>
                      ) : (
                        <a
                          href={paper.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pub-chip w-full"
                        >
                          {chip}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </SectionFold>
          </Reveal>
        </div>
      </section>

      {/* How it works, and who it is for, in one band: the three steps every
          project takes, two sentences each with the handbook (linked from
          the intro) for the rest, then who can apply and what SAIN does and
          does not offer. All of it open. White after the navy hall of fame,
          so the close can be navy. */}
      <section id="process" aria-labelledby="process-heading" className="scroll-mt-36 bg-white">
        <div className="shell band-section">
          <div className="flex max-w-[760px] flex-col gap-4">
            <h2 id="process-heading" className="font-serif text-heading text-navy">
              {t("process.heading")}
            </h2>
            <p className="font-sans text-body text-navy/74">
              {t.rich("process.intro", {
                link: (chunks) => (
                  <Link
                    href="/research/handbook"
                    className="text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>

          <ol role="list" aria-label={t("process.stepsLabel")} className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-3">
            {processSteps.map(({ id, numeral }) => (
              <li key={id} id={id} className="scroll-mt-36 border-t border-navy/14 pt-5">
                <span aria-hidden="true" className="font-sans text-footnote tabular-nums text-orange-ink">
                  {numeral}
                </span>
                <h3 className="mt-2 font-serif text-title text-navy">{t(`process.steps.${id}.title`)}</h3>
                <p className="mt-2 font-sans text-body text-navy/74">{t(`process.steps.${id}.body`)}</p>
              </li>
            ))}
          </ol>

          <div
            id="eligibility"
            className="mt-12 grid scroll-mt-36 gap-10 border-t border-navy/14 pt-10 md:mt-14 lg:grid-cols-2 lg:gap-16"
          >
            <div className="min-w-0">
              <h3 className="font-serif text-title text-navy">{t("eligibility.heading")}</h3>
              <p className="mt-3 font-sans text-body text-navy/74">{t("eligibility.openTo")}</p>
              <ul role="list" className="mt-4 flex flex-col gap-2.5">
                {eligibility.map((group) => (
                  <li key={group} className="flex items-center gap-3 font-sans text-kicker-sm leading-[22px] text-navy">
                    <span className="h-px w-4 shrink-0 bg-navy/30" aria-hidden="true" />
                    {t(`eligibility.groups.${group}`)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-title text-navy">{t("eligibility.offerHeading")}</h3>
              <p className="mt-3 font-sans text-body text-navy/74">{t("eligibility.offer")}</p>
            </div>
          </div>

          {/* For anyone a project is too much for right now: the smaller
              ways in, which live on /get-involved. */}
          <div className="mt-10">
            <p className="font-sans text-label text-navy/74">
              {t.rich("process.startSmaller", {
                link: (chunks) => (
                  <Link
                    href="/get-involved#ways-in"
                    className="text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
        </div>
      </section>

      {/* Help wanted: the hub asking for help with itself, as a thin band on
          paper before the close. The heading on the left under its orange
          kicker, the ask and the way to answer it on the right. */}
      <section
        id="help"
        aria-labelledby="help-run-heading"
        className="scroll-mt-36 border-t border-navy/10 bg-cream"
      >
        <div className="shell band-index flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-16">
          <div className="lg:w-[360px] lg:shrink-0">
            <p className="font-sans text-footnote font-medium text-orange-ink">{t("helpRun.kicker")}</p>
            <h2 id="help-run-heading" className="mt-2 font-serif text-title text-navy">
              {t("helpRun.heading")}
            </h2>
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4">
            <p className="max-w-[720px] font-sans text-body text-navy/74">{t("helpRun.body")}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={startMail(HIGHLIGHT_ID)}
                className="inline-flex items-center gap-2 font-sans text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy"
              >
                {t("helpRun.action")}
                <ArrowRight size={16} weight="regular" aria-hidden="true" />
              </a>
              <span className="font-sans text-footnote text-navy/65">{t("helpRun.time")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* The close. The claim on the left, the two ways to act on the right,
          and the handbook as a quiet footnote rather than a third button. */}
      <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-36 bg-navy">
        <div className="shell band-close grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16">
          <div className="min-w-0">
            <h2 id="apply-heading" className="max-w-[620px] font-serif text-closing text-white">
              {t("close.heading")}
            </h2>
            <p className="mt-4 max-w-[560px] font-sans text-body text-white/78">
              {t("close.body")}
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:shrink-0">
            <div className="flex flex-wrap gap-3">
              <Link href={APPLY_PATH} className="btn-accent gap-2">
                {t("actions.applyForProject")}
                <ArrowRight size={16} weight="regular" aria-hidden="true" />
              </Link>
              <a href={PROJECTS_MAILTO} className="btn-ghost-inverse">
                {t("actions.emailProjectsTeam")}
              </a>
            </div>
            <p className="max-w-[420px] font-sans text-footnote leading-[19px] text-white/60">
              {t.rich("close.handbookNote", {
                link: (chunks) => (
                  <Link
                    href="/research/handbook"
                    className="text-white/80 underline decoration-white/35 underline-offset-4 hover:text-white focus-visible:text-white"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
