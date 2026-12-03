"use client";

import { useEffect } from "react";

/* Links can point into a closed <details>: outreach messages to a role
   (/new-chapters#director), the landing and the handbook to the full list of
   publications (/research#publications). A closed one would land the reader
   on a one-line summary, so open the <details> the hash names, and any it
   sits in, on arrival and whenever the hash changes. Renders nothing.

   Chrome already opens a closed <details> when a fragment link lands inside
   it, and scrolls there itself; a second scroll on top of that one stalls
   halfway. So it only scrolls when it had to open the fold itself: in other
   browsers, and after Next's client-side navigation. */
export default function OpenOnHash() {
  useEffect(() => {
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      let opened = false;
      for (
        let details = target?.closest("details");
        details;
        details = details.parentElement?.closest("details")
      ) {
        if (!details.open) {
          details.open = true;
          opened = true;
        }
      }
      if (target && opened) {
        requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  return null;
}
