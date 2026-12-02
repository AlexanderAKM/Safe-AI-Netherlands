"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRightIcon, CaretDownIcon } from "@phosphor-icons/react/dist/ssr";

import { APPLY_PATH, PROJECTS_EMAIL } from "@/data/research";
import { menuGroups, menuItems, menuKinds, type MenuItem, type MenuKind } from "@/data/projectMenu";
import { Link } from "@/i18n/navigation";

/* "Don't know where to start?": every way into AI Safety work that SAIN can
   help with, sorted by the time it takes, from an evening to a semester.

   Set like a menu: a name, a dotted leader, the time. A row opens to what
   you end with and the first move, and closes again. Rows marked "with a
   supervisor" need a match first, so they go through the application form;
   everything else you can simply start, and the link tells the projects team
   you did (the subject names the item, so the inbox can sort it).

   The tabs filter by kind. "Pick one for me" runs a short highlight around
   the visible rows, slowing down like a wheel, and opens the one it lands on;
   under reduced motion it opens a random row straight away.

   The rows are folded under the tabs at first, so the page does not open on
   a list of 26: the house disclosure row (a hairline, a caret that turns)
   unfolds them, and so does choosing a tab or "Pick one for me", since both
   ask to see the list.

   Its words are projectHub.menu; the page wraps it in <ClientMessages>. */

const ease = "ease-[cubic-bezier(0.23,1,0.32,1)]";
const linkClass =
  "inline-flex items-center gap-2 text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy";

export default function ProjectMenu() {
  const t = useTranslations("projectHub.menu");
  const tActions = useTranslations("projectHub.actions");
  const [kind, setKind] = useState<MenuKind | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [lit, setLit] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const spinning = useRef(false);
  const rows = useRef(new Map<string, HTMLButtonElement>());

  const visible = menuItems.filter((item) => !kind || item.kind === kind);

  function pickOne() {
    if (spinning.current || visible.length === 0) return;
    const target = Math.floor(Math.random() * visible.length);
    setListOpen(true);

    /* The row is focused a frame later, once an unfolded list has rendered:
       nothing inside a closed <details> can take focus. */
    const land = () => {
      spinning.current = false;
      const item = visible[target];
      setLit(null);
      setOpen(item.id);
      requestAnimationFrame(() => {
        const row = rows.current.get(item.id);
        row?.focus({ preventScroll: true });
        row?.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land();
      return;
    }

    /* Ten to fourteen steps around the list, ending on the target, each a
       little slower than the last. */
    spinning.current = true;
    setOpen(null);
    const steps = 10 + Math.floor(Math.random() * 5);
    let at = (((target - steps) % visible.length) + visible.length) % visible.length;
    let step = 0;
    const tick = () => {
      setLit(visible[at].id);
      if (step === steps) {
        window.setTimeout(land, 220);
        return;
      }
      step += 1;
      at = (at + 1) % visible.length;
      window.setTimeout(tick, 40 + (step / steps) ** 3 * 200);
    };
    tick();
  }

  const tab = (value: MenuKind | null, label: string) => {
    const pressed = kind === value;
    return (
      <button
        key={value ?? "all"}
        type="button"
        aria-pressed={pressed}
        onClick={() => {
          setKind(value);
          setOpen(null);
          setListOpen(true);
        }}
        className={`min-h-[44px] cursor-pointer border-b-[3px] px-1 pt-1 text-label transition-colors duration-200 ${ease} ${
          pressed
            ? "border-orange text-navy"
            : "border-transparent text-navy/65 hover:text-navy focus-visible:text-navy"
        }`}
      >
        {label}
      </button>
    );
  };

  const row = (item: MenuItem) => {
    const isOpen = open === item.id;
    const panelId = `menu-${item.id}`;
    /* The subject stays English in every language: it is what the projects
       team's inbox sees, not page text. */
    const startMail = `mailto:${PROJECTS_EMAIL}?subject=${encodeURIComponent(
      `Project Hub: I am starting (${item.id})`,
    )}`;
    return (
      <li key={item.id} className="border-t border-navy/10">
        <button
          type="button"
          ref={(el) => {
            if (el) rows.current.set(item.id, el);
            else rows.current.delete(item.id);
          }}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setOpen(isOpen ? null : item.id)}
          className={`group -mx-2 flex w-[calc(100%+16px)] cursor-pointer flex-wrap items-baseline gap-x-2.5 px-2 py-3 text-left transition-colors duration-200 ${ease} ${
            lit === item.id ? "bg-navy/[0.07]" : ""
          }`}
        >
          <span className="min-w-0 max-w-full text-ui text-navy">
            {t(`items.${item.id}.name`)}
            {item.matched ? (
              <span className="ml-2 font-serif text-kicker-sm italic text-navy/55">{t("matched")}</span>
            ) : null}
          </span>
          <span
            aria-hidden="true"
            className={`hidden min-w-6 flex-1 -translate-y-1 border-b border-dotted transition-colors duration-200 sm:block ${ease} ${
              isOpen
                ? "border-navy/60"
                : "border-navy/25 group-hover:border-navy/60 group-focus-visible:border-navy/60"
            }`}
          />
          <span className="ml-auto flex shrink-0 items-baseline gap-2 text-footnote font-medium tabular-nums text-orange-ink sm:ml-0">
            {t(`items.${item.id}.time`)}
            <CaretDownIcon
              size={11}
              weight="bold"
              aria-hidden="true"
              className={`self-center text-navy/45 transition-transform duration-[250ms] ${ease} ${isOpen ? "rotate-180" : ""}`}
            />
          </span>
        </button>
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ${ease} motion-reduce:transition-none ${
            isOpen ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <dl className="flex max-w-[520px] flex-col gap-2.5 pb-5 pt-1 text-label leading-[22px] text-navy/74">
              <div>
                <dt className="font-serif text-kicker-sm italic text-navy/60">{t("result")}</dt>
                <dd className="m-0">{t(`items.${item.id}.result`)}</dd>
              </div>
              <div>
                <dt className="font-serif text-kicker-sm italic text-navy/60">{t("first")}</dt>
                <dd className="m-0">{t(`items.${item.id}.first`)}</dd>
              </div>
              <dd className="m-0 pt-1">
                {item.matched ? (
                  <Link href={APPLY_PATH} className={linkClass}>
                    {tActions("applyForProject")}
                    <ArrowRightIcon size={16} weight="regular" aria-hidden="true" />
                  </Link>
                ) : (
                  <a href={startMail} className={linkClass}>
                    {t("tellUs")}
                    <ArrowRightIcon size={16} weight="regular" aria-hidden="true" />
                  </a>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </li>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-navy pb-3">
        <div role="group" aria-label={t("filterLabel")} className="-mb-3 flex flex-wrap gap-x-6">
          {tab(null, t("kinds.all"))}
          {menuKinds.map((value) => tab(value, t(`kinds.${value}`)))}
        </div>
        <button type="button" onClick={pickOne} className="btn-outline-ink">
          {t("pickOne")}
        </button>
      </div>

      <details
        open={listOpen}
        onToggle={(event) => setListOpen(event.currentTarget.open)}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 border-b border-navy/10 py-4 [&::-webkit-details-marker]:hidden">
          <span className="text-label text-navy">
            {listOpen ? t("hideList") : t("showList", { count: visible.length })}
          </span>
          <CaretDownIcon
            size={14}
            weight="bold"
            aria-hidden="true"
            className={`shrink-0 text-navy/50 transition-transform duration-300 ${listOpen ? "rotate-180" : ""}`}
          />
        </summary>

        <div className="gap-x-16 lg:columns-2">
          {menuGroups.map((group) => {
            const inGroup = visible.filter((item) => item.group === group);
            if (inGroup.length === 0) return null;
            return (
              <section key={group} aria-labelledby={`menu-group-${group}`} className="break-inside-avoid pt-9">
                <h4 id={`menu-group-${group}`} className="font-serif text-title text-navy">
                  {t(`groups.${group}.name`)}
                </h4>
                <p className="mt-1 font-serif text-kicker-sm italic text-navy/60">{t(`groups.${group}.line`)}</p>
                <ul role="list" className="mt-4 border-b border-navy/10">
                  {inGroup.map(row)}
                </ul>
              </section>
            );
          })}
        </div>

        <p className="mt-8 max-w-[720px] text-footnote leading-5 text-navy/65">{t("legend")}</p>
      </details>
    </div>
  );
}
