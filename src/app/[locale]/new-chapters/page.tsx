import { use } from "react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import NewTeamsNotice from "@/components/NewTeamsNotice";
import { localeAlternates } from "@/i18n/metadata";
import { localizePath, type Locale } from "@/i18n/routing";

/* /new-chapters is an old address: the starting-team call, closed in December
 * 2026. Links to it were shared, so it forwards to /community in the reader's
 * language, the same way /team does (see team/page.tsx for why it is a meta
 * refresh). The notice carries the link for anyone it does not move. */
const TARGET = "/community";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common.newTeams" });
  return {
    title: t("title"),
    robots: { index: false, follow: true },
    alternates: localeAlternates({ locale, path: "/new-chapters", canonicalPath: TARGET }),
  };
}

export default function NewChaptersPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("common.newTeams");
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${localizePath(TARGET, locale)}`} />
      <section aria-labelledby="new-chapters-heading" className="bg-white">
        <div className="shell band-hero flex flex-col">
          <h1
            id="new-chapters-heading"
            className="max-w-[620px] font-serif text-heading text-navy"
          >
            {t("title")}
          </h1>
          <NewTeamsNotice className="mt-5 max-w-[620px] font-sans text-body text-navy/72" />
        </div>
      </section>
    </>
  );
}
