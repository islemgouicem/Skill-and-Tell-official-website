"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { IMG } from "./assets";

/**
 * The crew invitation: a letter tucked in an open envelope. Hover (or tap on
 * phones) and it slides out, then lands on top of the envelope so the whole
 * letter can be read. Leave and it goes back in.
 */
export default function CrewLetter() {
  const root = useRef(null);
  const tl = useRef(null);
  const [open, setOpen] = useState(false);

  useGSAP(
    () => {
      const letter = root.current.querySelector("[data-letter]");
      const lines = letter.children;
      const reduced = prefersReducedMotion();
      // pulled straight up out of the pocket; the words appear as it comes out
      tl.current = gsap
        .timeline({ paused: true })
        .to(letter, { yPercent: -50, duration: reduced ? 0.01 : 0.7, ease: "power3.inOut" })
        .to(lines, { opacity: 1, duration: reduced ? 0.01 : 0.35, stagger: 0.06, ease: "power1.out" }, reduced ? 0 : 0.3);

      if (!reduced) {
        gsap.from(root.current.querySelector("[data-seal]"), {
          scale: 2.4, opacity: 0, rotation: -60, duration: 0.45, ease: "power4.in",
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      }
    },
    { scope: root },
  );

  const show = (v) => {
    setOpen(v);
    if (v) tl.current?.play();
    else tl.current?.reverse();
  };

  return (
    <div
      className={`eun-env${open ? " is-open" : ""}`}
      ref={root}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      aria-label="Open the letter from the EUNOIA crew"
      onMouseEnter={(e) => e.nativeEvent.pointerType !== "touch" && show(true)}
      onMouseLeave={() => show(false)}
      onClick={() => show(!open)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), show(!open))}
    >
      <div className="eun-env__back eun-shadow">
        <Image src={IMG.envBack} alt="" aria-hidden="true" sizes="480px" />
      </div>
      <div className="eun-env__letter eun-lined" data-letter>
        <h4>DEAR FUTURE ORGANISER,</h4>
        <p>We saved you a walkie-talkie, a backstage pass and the best view of the day.</p>
        <p>All we need is your energy and a few hours of your time.</p>
        <p className="eun-env__sign">The EUNOIA crew ♡</p>
      </div>
      <div className="eun-env__front">
        <Image src={IMG.envFront} alt="" aria-hidden="true" sizes="480px" />
      </div>
      <div className="eun-env__seal" data-seal>
        <Image src={IMG.waxSeal} alt="" aria-hidden="true" sizes="110px" />
      </div>
      <span className="eun-env__hint">{open ? "TAP TO CLOSE" : "HOVER OR TAP TO OPEN"}</span>
    </div>
  );
}
