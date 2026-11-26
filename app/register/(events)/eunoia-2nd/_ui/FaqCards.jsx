"use client";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { FAQ } from "./content";

const TONES = ["#f6bbd6", "#9fdfeb", "#fff1a8", "#c9d5ff", "#f6bbd6", "#9fdfeb"];

/** FAQ as a stack of index cards; the open card unfolds its lined answer. */
export default function FaqCards() {
  const [open, setOpen] = useState(0);
  const root = useRef(null);

  useGSAP(
    () => {
      root.current.querySelectorAll("[data-answer]").forEach((el, i) => {
        gsap.to(el, { height: i === open ? "auto" : 0, duration: 0.55, ease: "power3.inOut" });
      });
    },
    { scope: root, dependencies: [open] },
  );

  return (
    <div className="eun-cards" ref={root}>
      {FAQ.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={`eun-card${isOpen ? " is-open" : ""}`} style={{ "--c": TONES[i % TONES.length], rotate: `${[-0.6, 0.5, -0.4, 0.7, -0.5, 0.4][i % 6]}deg` }} data-card>
            <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span className="eun-card__n">{String(i + 1).padStart(2, "0")}</span>
              <span className="eun-card__q">{f.q}</span>
              <span className="eun-card__x" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
              </span>
            </button>
            <div className="eun-card__a" id={`faq-${i}`} data-answer role="region" style={{ height: i === 0 ? "auto" : 0 }}>
              <div>{f.a}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
