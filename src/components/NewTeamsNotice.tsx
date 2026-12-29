import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/* What stands where the starting-team applications used to be: applications
   are closed, the teams are being assembled, and the community is where the
   news lands. One sentence, one message (common.newTeams.notice). */
export default function NewTeamsNotice({
  tone = "default",
  nameCities = false,
  className = "",
}: {
  /** "inverse" on navy bands. */
  tone?: "default" | "inverse";
  /** Open with the three cities, where the page also speaks for the chapters
   *  that are still recruiting. */
  nameCities?: boolean;
  className?: string;
}) {
  const t = useTranslations("common.newTeams");
  return (
    <p className={className}>
      {nameCities && <>{t("cities")} </>}
      {t.rich("notice", {
        link: (chunks) => (
          <Link
            href="/community"
            className={`underline underline-offset-4 transition-colors ${
              tone === "inverse"
                ? "text-white decoration-white/45 hover:decoration-white focus-visible:decoration-white"
                : "text-navy decoration-navy/30 hover:decoration-navy focus-visible:decoration-navy"
            }`}
          >
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}
