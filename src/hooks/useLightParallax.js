import { useEffect, useRef } from "react";

/* One fixed light above a swipeable row. As the tiles glide under it, their
   cast shadows stay anchored to the light: they trail opposite the movement,
   then ease back to centre when the swipe stops. Three depth layers travel at
   different rates, so the shadow reads as real light rather than a filter. */

const MAX_TRAVEL = 14; // px the widest shadow layer can drift

export default function useLightParallax() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let target = 0;
    let value = 0;
    let raf = 0;
    let lastX = el.scrollLeft;
    let settle = 0;

    const write = () => {
      const diff = target - value;
      // Critically-damped glide: no overshoot, no visible stepping.
      value += diff * 0.18;
      if (Math.abs(target - value) < 0.05) value = target;

      el.style.setProperty("--sk-light-x-near", `${(value * 0.55).toFixed(2)}px`);
      el.style.setProperty("--sk-light-x", `${value.toFixed(2)}px`);
      el.style.setProperty("--sk-light-x-far", `${(value * 1.85).toFixed(2)}px`);

      raf = value !== target ? requestAnimationFrame(write) : 0;
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    const onScroll = () => {
      const x = el.scrollLeft;
      const delta = x - lastX;
      lastX = x;
      // Content moving right (delta negative) leaves its shadow behind on the left.
      target = Math.max(-MAX_TRAVEL, Math.min(MAX_TRAVEL, delta * 2.4));
      start();

      clearTimeout(settle);
      settle = setTimeout(() => {
        target = 0;
        start();
      }, 110);
    };

    // Always open on the first tile, never at a restored or snapped offset.
    el.scrollLeft = 0;
    lastX = 0;

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      clearTimeout(settle);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}