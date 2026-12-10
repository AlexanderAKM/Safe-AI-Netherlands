"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

import { APPLY_PATH } from "@/data/research";
import { menuItems, startMail, type MenuItem } from "@/data/projectMenu";
import { Link } from "@/i18n/navigation";

/* "Leave it to the wheel": for anyone who would rather just give something a
   first go than choose. One slice for every way in on the menu, in menu
   order, coloured orange, white and navy in turn. No slice is set apart: if
   it lands on the highlighted way in (helping run the hub itself), the panel
   says "help wanted", as the list does.

   Spin turns the wheel five times and more, easing out over four seconds,
   and lands with the chosen slice under the pointer; the panel beside it
   then says what it landed on, what you end with, the first move, and the
   link to start. Under reduced motion it turns straight to its slice. It
   lands on the transition's end, or on a timer just after it, since a
   transition in a background tab may never report its end.

   Its words are projectHub.menu (wheel.*, items.*). It is not on the page
   itself: ProjectWheelDialog opens it over the page from a button in the
   menu, so it has no frame of its own. */

const ORANGE = "#FF6025";
const NAVY = "#021C4D";

const slots: MenuItem[] = menuItems;
const SLICE = 360 / slots.length;
const SPIN_MS = 4200;
const R = 96;

/* A point on the rim, `deg` clockwise from the top. */
const rim = (deg: number, r = R) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
};
const slicePath = (i: number) =>
  `M0 0 L${rim(i * SLICE)} A${R} ${R} 0 0 1 ${rim((i + 1) * SLICE)} Z`;
/* Orange, white, navy, and round again. With a count one over a multiple of
   three the last slice would be orange beside the first, so it takes white,
   which then sits between navy and orange. */
const FILLS = [ORANGE, "#FFFFFF", NAVY];
const sliceFill = (i: number) =>
  i === slots.length - 1 && slots.length % 3 === 1 ? FILLS[1] : FILLS[i % 3];

const linkClass =
  "inline-flex items-center gap-2 text-label text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy focus-visible:decoration-navy";

export default function ProjectWheel() {
  const t = useTranslations("projectHub.menu");
  const tActions = useTranslations("projectHub.actions");
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<MenuItem | null>(null);
  const target = useRef<MenuItem | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function land() {
    window.clearTimeout(timer.current);
    setSpinning(false);
    setResult(target.current);
  }

  function spin() {
    if (spinning) return;
    const index = Math.floor(Math.random() * slots.length);
    /* Somewhere inside the slice, not always its middle. */
    const at = (index + 0.5) * SLICE + (Math.random() - 0.5) * SLICE * 0.6;
    const settle = (((-at - turn) % 360) + 360) % 360;
    target.current = slots[index];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTurn(turn + settle);
      setResult(slots[index]);
      return;
    }
    setResult(null);
    setSpinning(true);
    setTurn(turn + 360 * 5 + settle);
    timer.current = window.setTimeout(land, SPIN_MS + 300);
  }

  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-12">
      <figure className="relative m-0 mx-auto w-full max-w-[280px] pt-2">
        <figcaption className="sr-only">{t("wheel.label")}</figcaption>
        {/* The pointer, fixed while the wheel turns under it. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 22 26"
          className="absolute left-1/2 top-0 z-10 h-[26px] w-[22px] -translate-x-1/2"
        >
          <path d="M11 25 L2 3 H20 Z" fill={NAVY} stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <div
          style={{ transform: `rotate(${turn}deg)`, transitionDuration: spinning ? `${SPIN_MS}ms` : undefined }}
          onTransitionEnd={(event) => {
            if (spinning && event.target === event.currentTarget) land();
          }}
          className={`will-change-transform ${
            spinning ? "transition-transform ease-[cubic-bezier(0.15,0.75,0.12,1)]" : ""
          }`}
        >
          <svg aria-hidden="true" viewBox="-100 -100 200 200" className="block h-auto w-full">
            <circle r="99" fill="#FFFFFF" stroke={NAVY} strokeWidth="2" />
            {slots.map((item, i) => (
              <path
                key={item.id}
                d={slicePath(i)}
                fill={sliceFill(i)}
                stroke={NAVY}
                strokeOpacity=".2"
                strokeWidth=".6"
              />
            ))}
            {/* The pegs between the slices: white with a navy edge, so they
                show against all three colours. */}
            <g fill="#FFFFFF" stroke={NAVY} strokeOpacity=".5" strokeWidth=".5">
              {slots.map((item, i) => {
                const [x, y] = rim(i * SLICE, 90).split(" ");
                return <circle key={item.id} cx={x} cy={y} r="1.5" />;
              })}
            </g>
            <circle r="99" fill="none" stroke={NAVY} strokeWidth="2" />
          </svg>
        </div>
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="absolute left-1/2 top-[calc(50%+4px)] z-10 grid size-[30%] -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-navy bg-white font-sans text-label text-navy shadow-[0_0_0_4px_rgba(255,255,255,0.9)] transition-colors duration-200 hover:bg-navy hover:text-white focus-visible:bg-navy focus-visible:text-white disabled:cursor-default disabled:hover:bg-white disabled:hover:text-navy"
        >
          {t("wheel.spin")}
        </button>
      </figure>

      <div aria-live="polite" className="min-w-0">
        {result ? (
          <div>
            <p className="font-serif text-kicker-sm italic text-navy/60">{t("wheel.landed")}</p>
            <p className="mt-1 font-serif text-title text-navy">
              {t(`items.${result.id}.name`)}
              {result.highlight ? (
                <span className="ml-2 align-middle font-sans text-footnote font-medium text-orange-ink">
                  {t("highlightLabel")}
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-footnote font-medium tabular-nums text-orange-ink">
              {t(`items.${result.id}.time`)}
            </p>
            <dl className="mt-4 flex max-w-[520px] flex-col gap-2.5 text-label leading-[22px] text-navy/74">
              <div>
                <dt className="font-serif text-kicker-sm italic text-navy/60">{t("result")}</dt>
                <dd className="m-0">{t(`items.${result.id}.result`)}</dd>
              </div>
              <div>
                <dt className="font-serif text-kicker-sm italic text-navy/60">{t("first")}</dt>
                <dd className="m-0">{t(`items.${result.id}.first`)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
              {result.matched ? (
                <Link href={APPLY_PATH} className={linkClass}>
                  {tActions("applyForProject")}
                  <ArrowRightIcon size={16} weight="regular" aria-hidden="true" />
                </Link>
              ) : (
                <a href={startMail(result.id)} className={linkClass}>
                  {t("tellUs")}
                  <ArrowRightIcon size={16} weight="regular" aria-hidden="true" />
                </a>
              )}
              <button type="button" onClick={spin} className="btn-outline-ink">
                {t("wheel.spinAgain")}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="font-serif text-title text-navy">{t("wheel.heading")}</h2>
            <p className="mt-2 max-w-[520px] font-sans text-body text-navy/74">{t("wheel.intro")}</p>
            <button type="button" onClick={spin} disabled={spinning} className="btn-accent mt-6">
              {spinning ? t("wheel.spinning") : t("wheel.spinButton")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
