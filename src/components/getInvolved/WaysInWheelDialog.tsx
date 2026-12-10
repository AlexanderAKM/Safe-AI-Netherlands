"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { XIcon } from "@phosphor-icons/react/dist/ssr";

import WaysInWheel from "./WaysInWheel";

/* The way to the wheel: one quiet button in the menu, beside "Pick one for
   me". The wheel itself is not on the page. Pressing the button opens it
   over the page, on a white square sheet above a navy scrim, as the course
   announcement does (CoursePopup); Escape, the cross or a click on the scrim
   closes it and hands the focus back to the button.

   It is a native <dialog> opened with showModal(), so the browser keeps the
   focus inside it and the page behind it out of reach. The dialog fills the
   window and is itself see-through: the scrim and the sheet are drawn inside
   it, so they can ease in. The wheel is mounted only while it is open, so
   every opening starts with a still wheel, and closing it mid-spin simply
   ends the spin.

   Its words are getInvolved.waysIn (wheel.*); WaysInMenu renders it. */

const NAVY = "#021C4D";
const ORANGE = "#FF6025";
const MARK_FILLS = [ORANGE, "#FFFFFF", NAVY, ORANGE, "#FFFFFF", NAVY];

/* A small wheel for the button, in the wheel's three colours. Its rim takes
   the button's text colour, so it stays drawn when the button fills navy. */
function WheelMark() {
  const slice = (i: number) => {
    const point = (deg: number) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return `${(7 * Math.cos(a)).toFixed(2)} ${(7 * Math.sin(a)).toFixed(2)}`;
    };
    return `M0 0 L${point(i * 60)} A7 7 0 0 1 ${point((i + 1) * 60)} Z`;
  };
  return (
    <svg aria-hidden="true" viewBox="-8 -8 16 16" className="size-4 shrink-0">
      {MARK_FILLS.map((fill, i) => (
        <path key={i} d={slice(i)} fill={fill} />
      ))}
      <circle r="7" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export default function WaysInWheelDialog() {
  const t = useTranslations("getInvolved.waysIn");
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  /* Before the first paint, so the sheet eases in from its first frame. */
  useLayoutEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  /* The page behind stays where it is while the wheel is open. */
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="btn-outline-ink gap-2.5"
      >
        <WheelMark />
        {t("wheel.heading")}
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            aria-label={t("wheel.heading")}
            onClose={() => setOpen(false)}
            className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-end justify-center overflow-hidden border-0 bg-transparent p-4 backdrop:bg-transparent open:flex sm:items-center sm:p-6"
          >
            <motion.div
              aria-hidden="true"
              onClick={close}
              className="absolute inset-0 bg-navy/55"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            />
            <motion.div
              className="relative max-h-full w-full max-w-[820px] overflow-y-auto bg-white px-6 pb-8 pt-14 shadow-[0_18px_60px_#021C4D40] sm:px-10 sm:pb-10 sm:pt-12"
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <WaysInWheel />
              <button
                type="button"
                onClick={close}
                aria-label={t("wheel.close")}
                className="absolute right-2 top-2 inline-flex size-11 cursor-pointer items-center justify-center text-navy/55 transition-colors hover:text-navy focus-visible:text-navy"
              >
                <XIcon size={18} weight="light" aria-hidden="true" />
              </button>
            </motion.div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
