"use client";
import { gsap } from "@/lib/motion/gsap";

/**
 * GSAP owns `transform` and resets the CSS `rotate` property when it animates
 * rotation, which would wipe the hand-placed tilts. Bake every inline
 * `rotate: Xdeg` into GSAP's own rotation first, so tweens land back on it.
 * The tilt is kept in data-tilt so re-running (React strict mode, route
 * changes) finds it again after a context revert.
 */
export function bakeTilts(root = document) {
  if (!root) return;
  root.querySelectorAll('[style*="rotate"], [data-tilt]').forEach((el) => {
    if (el.dataset.tilt === undefined) {
      const m = /rotate:\s*(-?[\d.]+)deg/.exec(el.getAttribute("style") || "");
      if (!m) return;
      el.dataset.tilt = m[1];
    }
    el.style.rotate = "";
    gsap.set(el, { rotation: parseFloat(el.dataset.tilt) });
  });
}
