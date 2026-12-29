"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { hasOpenPositions } from "@/data/openPositions";
import { NEW_TEAMS_CALLOUTS } from "@/data/newTeams";
import { ListIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Link, usePathname } from "@/i18n/navigation";

/* The authorship shell: a civic broadcast strip, then the header. The strip
   scrolls away once read; the header pins to the top for the rest of the page.
   Nav is a flat row of routes. No filled active pill, no desktop hamburger,
   no nav dropdowns: the /community page hands out the city doors, so
   Community is a plain link like the others. The one dropdown is the
   language choice (LanguageSwitcher), which moves into the burger menu below
   lg. */

type NavItem = {
  /** Its label, under common.nav.items. */
  key: string;
  href: string;
  isActive: (path: string) => boolean;
};

const navigation: NavItem[] = [
  {
    key: "courses",
    href: "/courses",
    isActive: (p) => p === "/courses" || p.startsWith("/courses/"),
  },
  {
    key: "community",
    href: "/community",
    /* The chapter pages live under the Community door, so they light it up. */
    isActive: (p) =>
      p === "/community" ||
      p.startsWith("/community/") ||
      p.startsWith("/chapters"),
  },
  {
    key: "projectHub",
    href: "/research",
    isActive: (p) => p.startsWith("/research"),
  },
  {
    key: "about",
    href: "/about",
    isActive: (p) => p === "/about" || p.startsWith("/about/"),
  },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  /* The path without its language prefix, so /nl/courses lights Courses. */
  const pathname = usePathname();
  const t = useTranslations("common.nav");
  const tHiring = useTranslations("common.hiringBar");
  const tNewTeams = useTranslations("common.newTeams");
  const communityLink = (chunks: ReactNode) => (
    <Link
      href="/community"
      className="underline decoration-white/45 underline-offset-4 transition-colors hover:decoration-white focus-visible:decoration-white"
    >
      {chunks}
    </Link>
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const announceStartingTeams =
    NEW_TEAMS_CALLOUTS && pathname !== "/community";

  return (
    <>
      {/* The broadcast is read once on arrival, then it scrolls away. Only the
          header pins, so the nav sits at the very top rather than 42px down
          behind a strip the reader has already taken in. */}
      {/* While the new teams are being assembled they lead the broadcast,
          with the open positions one link along. On /community, where the
          notice points, the bar falls back to the general positions, rather
          than pointing the reader at the page they are on. */}
      {announceStartingTeams ? (
        <div className="flex items-center justify-center gap-3 bg-orange px-6 py-[11px] md:px-12">
          <p className="text-center font-sans text-caption text-white">
            <span className="md:hidden">
              {tNewTeams.rich("short", { link: communityLink })}
            </span>
            <span className="hidden md:inline">
              {tNewTeams.rich("notice", { link: communityLink })}
            </span>
          </p>
          {hasOpenPositions && (
            <>
              <span
                className="hidden h-px w-[22px] shrink-0 bg-white/50 lg:block"
                aria-hidden="true"
              />
              <Link
                href="/open-positions"
                className="hidden shrink-0 font-sans text-caption text-white/85 underline decoration-white/35 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:decoration-white lg:inline"
              >
                {tHiring("allOpenPositions")}
              </Link>
            </>
          )}
        </div>
      ) : hasOpenPositions ? (
        <div className="flex items-center justify-center gap-3 bg-orange px-6 py-[11px] md:px-12">
          <p className="kicker text-kicker-sm text-white/85">
            {tHiring("weAreHiring")}
          </p>
          <span
            className="hidden h-px w-[22px] bg-white/50 sm:block"
            aria-hidden="true"
          />
          <Link
            href="/open-positions"
            className="font-sans text-caption text-white underline decoration-white/45 underline-offset-4 transition-colors hover:decoration-white focus-visible:decoration-white"
          >
            {tHiring("seeOpenPositions")}
          </Link>
        </div>
      ) : null}

      {/* The mobile panel lives inside the sticky box so it travels with the
          header instead of being left behind at its original offset. */}
      <div className="sticky top-0 z-50">
        <header className="border-b border-navy/10 bg-white/94 backdrop-blur-sm">
          <div className="shell flex min-h-[70px] items-center justify-between gap-6 py-2.5">
            <Link
              href="/"
              className="shrink-0"
              aria-label={t("homeLabel")}
            >
              <img
                src="/landing/logo-navy-140.png"
                srcSet="/landing/logo-navy-140.png 1x, /landing/logo-navy-280.png 2x, /landing/logo-navy-420.png 3x"
                alt="Safe AI Netherlands"
                /* The lockup is cropped tight to the symbol, which is the
                 tallest part; the wordmark stands about 85% of its height
                 (October 2026), so 37px of image is a 37px symbol beside a
                 32px wordmark. */
                className="h-[37px] w-auto"
                width={140}
                height={37}
              />
            </Link>

            <nav
              className="hidden items-center gap-[22px] lg:flex xl:gap-[30px]"
              aria-label={t("primaryLabel")}
            >
              {navigation.map((item) => {
                const active = item.isActive(pathname);
                const underline = active
                  ? "border-navy"
                  : "border-transparent hover:border-navy/40 focus-visible:border-navy/40";

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-2 whitespace-nowrap border-b py-0.5 font-sans text-sm leading-5 text-navy transition-colors ${underline}`}
                  >
                    {t(`items.${item.key}`)}
                  </Link>
                );
              })}
            </nav>

            <div className="ml-auto flex items-center gap-2.5 lg:ml-0">
              {/* Below lg the language choice is in the burger menu. */}
              <LanguageSwitcher className="mr-1 hidden lg:block" />
              <div className="hidden items-center gap-2.5 sm:flex">
                <Link href="/get-involved" className="btn-ghost min-h-[44px] whitespace-nowrap">
                  {t("volunteer")}
                </Link>
                <Link href="/courses" className="btn-ink min-h-[44px] whitespace-nowrap">
                  {t("joinCourse")}
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex size-11 items-center justify-center border border-navy/20 lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            >
              {mobileOpen ? (
                <XIcon size={18} weight="light" aria-hidden="true" />
              ) : (
                <ListIcon size={18} weight="light" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {mobileOpen && (
          <nav
            id="mobile-nav"
            className="border-b border-navy/10 bg-white lg:hidden"
            aria-label={t("mobileLabel")}
          >
            <div className="shell flex flex-col gap-1 py-4">
              {navigation.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={item.isActive(pathname) ? "page" : undefined}
                  className="flex min-h-[44px] items-center gap-2.5 font-sans text-sm leading-5 text-navy"
                >
                  {t(`items.${item.key}`)}
                </Link>
              ))}
              {/* Under the links, above the calls to action: "EN | NL". */}
              <LanguageSwitcher variant="inline" className="-ml-1" />
              {/* The header keeps both calls to action from sm up, so the sheet
                  only carries them on the narrowest screens -- otherwise the
                  same two buttons show twice between sm and lg. */}
              <Link
                href="/get-involved"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex min-h-[44px] items-center justify-center border border-navy/20 px-4 text-center font-sans text-caption text-navy sm:hidden"
              >
                {t("volunteer")}
              </Link>
              <Link
                href="/courses"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center bg-navy px-4 text-center font-sans text-caption text-white sm:hidden"
              >
                {t("joinCourse")}
              </Link>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
