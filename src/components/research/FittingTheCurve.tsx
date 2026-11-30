import { useTranslations } from "next-intl";

/**
 * The research hero drawing: fitting the curve.
 *
 * The landing hero draws learning-to-steering. This one draws what the Research
 * Hub actually does to a question. On the left, a scatter of observations and
 * two open question marks: the raw state of a research problem, where the
 * reader arrives. In the middle of the plot a single line is fitted through the
 * scatter, and it is fitted by three people: one seated and working, one
 * standing beside them with a hand up at the plot, and one with a badge and a
 * clipboard. The second is the supervisor and the third is SAIN's projects
 * team, which is the page's whole argument in one picture: the line is not
 * drawn by the beginner alone.
 *
 * The fitted line turns orange where it rises clear of the scatter and runs off
 * the plot onto two pinned pages: a paper whose one figure carries the same
 * line in miniature, and a brief behind it, since not every finding is a
 * paper. A finding becomes a page somebody else can read. Orange is spent on
 * exactly that: the part of the trajectory the work is responsible for, and
 * its echo in print.
 *
 * It plays once on arrival (see the fit-* rules in globals.css): the dots
 * land, the line is fitted, the pages are pinned, and the question marks fade.
 *
 * Navy linework on white, in the house stroke. No robots, no brains, no
 * network of dots.
 */
/* The observations, in the order they land. */
const dots: [number, number][] = [
  [105, 358], [120, 378], [141, 333], [153, 353], [173, 339], [187, 310],
  [201, 319], [215, 287], [229, 302], [247, 293], [259, 267], [273, 281],
  [291, 247], [303, 263], [319, 229], [333, 245], [351, 214], [365, 228],
];

export default function FittingTheCurve() {
  const t = useTranslations("projectHub.hero");
  return (
    <svg
      viewBox="0 0 720 500"
      fill="none"
      role="img"
      aria-label={t("illustration")}
      className="h-auto w-full max-w-[560px]"
    >
      {/* Axes and ticks. Faint: the plot is the ground the work happens on. */}
      <g stroke="#021C4D" strokeLinecap="round" strokeLinejoin="round">
        <path d="M76 58 L76 400 L404 400" strokeWidth="1.6" opacity=".38" />
        <path d="M70 68 L76 58 L82 68 M394 394 L404 400 L394 406" strokeWidth="1.6" opacity=".38" />
        <path
          d="M150 400 L150 405 M224 400 L224 405 M298 400 L298 405 M372 400 L372 405 M71 130 L76 130 M71 205 L76 205 M71 280 L76 280"
          strokeWidth="1.2"
          opacity=".28"
        />
      </g>

      {/* The raw question: two open question marks over the empty half of the
          plot. They fade once the line is fitted. */}
      <g className="fit-questions">
        <g stroke="#021C4D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".3">
          <path d="M116 106 Q116 88 133 89 Q149 90 148 103 Q147 115 134 121 L134 131" />
          <path d="M196 84 Q196 71 208 71 Q220 72 219 81 Q218 90 208 94 L208 101" />
        </g>
        <g fill="#021C4D" opacity=".3">
          <circle cx="134" cy="140" r="2.6" />
          <circle cx="208" cy="109" r="2.1" />
        </g>
      </g>

      {/* The observations. */}
      <g fill="#021C4D" opacity=".55">
        {dots.map(([cx, cy], i) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="3.2"
            className="fit-dot"
            style={{ animationDelay: `${(0.15 + i * 0.045).toFixed(3)}s` }}
          />
        ))}
      </g>

      {/* The fit. Navy while it is still inside the scatter. */}
      <path
        d="M100 366 C 158 342, 232 302, 302 258"
        pathLength={1}
        className="fit-line fit-line-navy"
        stroke="#021C4D"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Orange from the point it rises clear of the scatter, off the plot and
          onto the page. */}
      <path
        d="M302 258 C 350 228, 388 196, 412 158 C 442 112, 486 100, 528 108"
        pathLength={1}
        className="fit-line fit-line-orange"
        stroke="#FF6025"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* The brief, pinned behind the paper: a title rule and a short list. */}
      <g className="fit-page fit-page-brief">
        <g transform="rotate(6 648 96)">
          <rect x="598" y="26" width="112" height="140" fill="#FFFFFF" stroke="#021C4D" strokeWidth="2.2" />
          <g stroke="#021C4D" strokeWidth="2.2" strokeLinecap="round" opacity=".35">
            <path d="M612 46 L668 46 M676 62 L696 62 M676 74 L696 74 M676 86 L692 86" />
          </g>
          <circle cx="654" cy="26" r="5" fill="#021C4D" />
        </g>
      </g>

      {/* The printed paper, pinned in front. */}
      <g className="fit-page fit-page-paper">
        <g transform="rotate(-3 612 128)">
          <rect x="534" y="48" width="156" height="162" fill="#FFFFFF" stroke="#021C4D" strokeWidth="2.2" />
          <g stroke="#021C4D" strokeWidth="2.2" strokeLinecap="round" opacity=".35">
            <path d="M552 74 L666 74 M552 86 L628 86 M552 188 L648 188 M552 197 L604 197" />
          </g>
          <rect x="552" y="102" width="116" height="66" fill="#021C4D" fillOpacity=".05" stroke="#021C4D" strokeWidth="1.4" opacity=".55" />
          <path
            d="M560 158 C 582 152, 600 138, 616 124 C 630 112, 646 110, 660 108"
            pathLength={1}
            className="fit-line fit-line-mini"
            stroke="#FF6025"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <g fill="#021C4D" opacity=".45">
            <circle cx="572" cy="152" r="1.8" />
            <circle cx="594" cy="141" r="1.8" />
            <circle cx="622" cy="123" r="1.8" />
            <circle cx="644" cy="112" r="1.8" />
          </g>
          <circle cx="612" cy="48" r="5" fill="#021C4D" />
        </g>
      </g>

      {/* Where the line leaves the plot and arrives on the page. */}
      <circle cx="528" cy="108" r="4.5" fill="#FF6025" className="fit-arrive" />

      {/* The three people fitting it. The seated one is working; the standing
          one has a hand up at the plot; the third holds a clipboard. */}
      <g stroke="#021C4D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Desk and notebook. */}
        <path d="M486 390 L600 390 M496 390 L494 452 M588 390 L592 452" />
        <path d="M506 384 L536 379 L543 387 L513 392 Z" fill="#FFFFFF" />
        <path d="M513 384 L534 381" strokeWidth="1.6" opacity=".45" />

        {/* The chair, drawn in the house stroke so the figure has something to
            sit on: a seat under the hips, a back behind them, legs to the
            floor. One colour and weight throughout, legs included. */}
        <path d="M444 396 L488 396 M447 396 L449 350 M448 396 L444 452 M484 396 L488 452 M446 426 L486 427" />
        {/* Seated figure: hips on the seat, one thigh forward to a shin that
            reaches the floor, the near arm on the desk. One eye over the smile,
            as on the landing hero. */}
        <path d="M456 396 L460 356 Q469 347 478 356 L483 396 Z" fill="#FFFFFF" />
        <path d="M479 364 Q501 368 512 384" />
        <path d="M459 366 Q448 376 453 389" />
        <path d="M483 396 L506 399 L508 452 L522 452" />
        <ellipse cx="469" cy="328" rx="15" ry="17" fill="#FFFFFF" />
        <path d="M454 325 Q452 304 470 304 Q488 305 485 327 L478 316 Q468 324 454 325 Z" fill="#021C4D" />
        <path d="M470 331 L471 332 M465 340 Q470 343 475 339" strokeWidth="2" />

        {/* Standing figure, hand up at the plot. */}
        <path d="M612 394 L615 332 Q624 324 633 332 L638 394 Z" fill="#FFFFFF" />
        <path d="M616 394 L613 452 M635 394 L639 452 M613 452 L601 454 M639 452 L651 454" />
        <path d="M634 340 Q647 360 642 382" />
        <path d="M615 338 Q590 324 564 288" />
        <path d="M564 288 L557 280 M564 288 L556 291" strokeWidth="2.2" />
        <ellipse cx="624" cy="302" rx="15" ry="17" fill="#FFFFFF" />
        <path d="M609 300 Q606 279 625 279 Q643 280 640 301 L632 291 Q622 299 609 300 Z" fill="#021C4D" />
        <path d="M625 305 L626 306 M620 314 Q625 317 630 313" strokeWidth="2" />

        {/* The projects team: a lanyard and badge, a clipboard held at the
            side, keeping the project on track. */}
        <path d="M671 394 L674 334 Q684 326 694 334 L699 394 Z" fill="#FFFFFF" />
        <path d="M676 394 L673 452 M695 394 L699 452 M673 452 L661 454 M699 452 L711 454" />
        <path d="M679 334 L685 354 L690 334" strokeWidth="1.6" opacity=".6" />
        <rect x="680" y="354" width="10" height="12" fill="#FFFFFF" strokeWidth="1.6" />
        <path d="M695 342 Q706 360 700 380" />
        <path d="M675 342 Q664 356 668 372" />
        <path d="M655 362 L673 358 L678 384 L660 388 Z" fill="#FFFFFF" />
        <path d="M662 369 L671 367 M663 376 L672 374" strokeWidth="1.6" opacity=".45" />
        <ellipse cx="684" cy="304" rx="15" ry="17" fill="#FFFFFF" />
        <path d="M669 318 Q664 281 685 281 Q706 282 700 318 L696 296 Q684 303 672 298 Z" fill="#021C4D" />
        <path d="M685 307 L686 308 M680 316 Q685 319 690 315" strokeWidth="2" />
      </g>

      {/* The gesture's target, drawn faintly so the pointing lands somewhere. */}
      <path
        d="M552 276 L436 160"
        className="fit-pointer"
        stroke="#021C4D"
        strokeWidth="1.4"
        strokeDasharray="5 7"
        strokeLinecap="round"
        opacity=".25"
      />
    </svg>
  );
}
