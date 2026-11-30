"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useTranslations } from "next-intl";

/* Where a project sits: the step between a course and a career.

   Three steps, each higher than the last. The course is paper, the project is
   the one orange block (the step this page is about), and what comes after is
   only outlined, because it is not on offer here, only within reach. A small
   navy square marks "you", standing on the project.

   It plays once when it scrolls into view: the steps rise one after another
   and the square walks up from the course onto the project (the
   project-path rules in globals.css). Like Reveal, it is armed only while it
   is still below the fold, so the prerendered figure is the finished one and
   nothing on screen is hidden and played back.

   Its words are projectHub.path; the page wraps it in <ClientMessages>. */
const steps = ["course", "project", "next"] as const;

const stepClass: Record<(typeof steps)[number], string> = {
  course: "h-[38%] border border-b-0 border-navy/14 bg-navy/[0.04] text-navy",
  project: "h-[64%] bg-orange text-navy",
  next: "h-[90%] border border-b-0 border-dashed border-navy/35 text-navy/72",
};

export default function ProjectPath() {
  const t = useTranslations("projectHub.path");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.88) return;

    el.dataset.state = "armed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.state = "in";
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={ref} className="project-path m-0 w-full max-w-[520px]">
      <figcaption className="sr-only">{t("label")}</figcaption>
      <div aria-hidden="true" className="relative grid h-[230px] grid-cols-3 items-end md:h-[280px]">
        <span className="project-path-you absolute z-10 size-3 -translate-x-1/2 bg-navy outline outline-2 outline-white" />
        {steps.map((step, i) => (
          <div
            key={step}
            style={{ "--i": i } as CSSProperties}
            className={`project-path-step px-3 pt-3 md:px-4 md:pt-4 ${stepClass[step]}`}
          >
            <p className="font-serif text-kicker-sm leading-5 md:text-title-sm md:leading-6">
              {t(`${step}.title`)}
            </p>
          </div>
        ))}
      </div>
      <ol role="list" className="grid grid-cols-3 border-t border-navy/30">
        {steps.map((step) => (
          <li key={step} className="px-3 pt-3 text-footnote leading-[19px] text-navy/72 md:px-4">
            <span className="sr-only">{t(`${step}.title`)}: </span>
            {t(`${step}.body`)}
          </li>
        ))}
      </ol>
    </figure>
  );
}
