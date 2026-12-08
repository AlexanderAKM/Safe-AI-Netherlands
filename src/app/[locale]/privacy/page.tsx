import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import DocumentView from "@/components/DocumentView";
import { privacyPolicy } from "@/data/sainDocuments";
import { hasDocumentIn } from "@/i18n/documents";
import { localeAlternates } from "@/i18n/metadata";
import type { Locale } from "@/i18n/routing";

/* The privacy policy, at the short address /privacy (docs/privacy_policy.md).
   Laid out like the governing documents under /about. */

type PrivacyPageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({
  params,
}: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: `about.documents.items.${privacyPolicy.key}`,
  });

  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates({
      locale,
      path: privacyPolicy.href,
      englishOnly: !hasDocumentIn(privacyPolicy.fileName, "nl"),
    }),
  };
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  // First read before anything is awaited: see about/[document]/page.tsx.
  await getTranslations("about");

  return <DocumentView locale={locale} document={privacyPolicy} />;
}
