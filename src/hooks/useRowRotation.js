import { useEffect } from "react";

/* Every row drifts along to its next two cards on its own, so the hub keeps
   moving while someone is only looking at it. It waits its turn: a finger on
   the row — or any scroll of it — starts the twenty seconds again, so the row
   never moves out from under someone reading it, and a row that is off screen
   or already fully in view stays still. */
const STEP_MS = 20000;

export default function useRowRotation(trackRef, count, held) {
  useEffect(() => {
    const el = trackRef.current;
    if (!el || count < 3 || held) return undefined;

    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let timer = 0;
    let onScreen = false;

    const advance = () => {
      const cards = el.children;
      if (cards.length < 3) return;
      // Two cards plus the gaps between them, measured on the real layout.
      const step = cards[2].offsetLeft - cards[0].offsetLeft;
      const end = el.scrollWidth - el.clientWidth;
      if (step <= 0 || end < 8) return;
      const next = el.scrollLeft + step;
      el.scrollTo({ left: next > end - 8 ? 0 : next, behavior: calm ? "auto" : "smooth" });
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (!onScreen || document.hidden) return;
      timer = window.setTimeout(() => {
        advance();
        schedule();
      }, STEP_MS);
    };

    let observer = null;
    if (window.IntersectionObserver) {
      observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        schedule();
      }, { threshold: 0.25 });
      observer.observe(el);
    } else {
      onScreen = true;
      schedule();
    }

    const events = ["pointerdown", "touchstart", "wheel", "scroll"];
    events.forEach((type) => el.addEventListener(type, schedule, { passive: true }));
    document.addEventListener("visibilitychange", schedule);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      events.forEach((type) => el.removeEventListener(type, schedule));
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [trackRef, count, held]);
}