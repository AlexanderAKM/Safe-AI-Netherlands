import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasDocumentIn } from "@/i18n/documents";
import { localeAlternates } from "@/i18n/metadata";
import type { Locale } from "@/i18n/routing";

import DocumentView from "@/components/DocumentView";
import { getSainDocument, sainDocuments } from "@/data/sainDocuments";

type DocumentPageProps = {
  params: Promise<{
    locale: Locale;
    document: string;
  }>;
};

export function generateStaticParams() {
  return sainDocuments.map((document) => ({
    document: document.slug,
  }));
}

export async function generateMetadata({
  params,
}: DocumentPageProps): Promise<Metadata> {
  const { locale, document: slug } = await params;
  const document = getSainDocument(slug);

  if (!document) {
    return {};
  }

  const t = await getTranslations({
    locale,
    namespace: `about.documents.items.${document.key}`,
  });

  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates({
      locale,
      path: `/about/${document.slug}`,
      /* Until docs/nl/<file> exists, the Dutch page is the English text: it
         names the English page as canonical, and neither page claims a Dutch
         alternate. */
      englishOnly: !hasDocumentIn(document.fileName, "nl"),
    }),
  };
}

export default async function DocumentPage({ params }: DocumentPageProps) {
  const { locale, document: slug } = await params;
  setRequestLocale(locale);
  /* The first read without an explicit locale fixes the locale of the whole
     render, header and footer included. It happens here, before anything but
     the params is awaited, as the sync pages' useTranslations does it: the root not-found
     element, which every page renders, calls setRequestLocale("en"), and a
     later first read would put this page's shell and links in English. */
  await getTranslations("about");
  const document = getSainDocument(slug);

  if (!document) {
    notFound();
  }

  return (
    <DocumentView
      locale={locale}
      document={{
        key: document.key,
        fileName: document.fileName,
        href: `/about/${document.slug}`,
      }}
    />
  );
}
