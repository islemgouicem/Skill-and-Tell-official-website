"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { IMG, PHOTOS } from "./assets";

/* centre of each photo along the string (x in %, string sag in px, tilt) */
const SPOTS = [
  { x: 14, y: 30, r: -5 },
  { x: 38, y: 49, r: 4 },
  { x: 62, y: 49, r: -3 },
  { x: 86, y: 30, r: 5 },
];
const CLIPS = [IMG.clipPink, IMG.clipNavy, IMG.clipSky, IMG.clipBlue];

/** Season-one photos hanging from a string with binder clips. They swing in, and swing when you touch them. */
export default function Polaroids() {
  const root = useRef(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray("[data-pola]", root.current);
      cards.forEach((c, i) => gsap.set(c, { rotation: SPOTS[i].r }));
      if (prefersReducedMotion()) return;
      const str = root.current.querySelector("[data-string]");
      if (str) {
        str.setAttribute("pathLength", "1");
        gsap.fromTo(str, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", scrollTrigger: { trigger: root.current, start: "top 75%" } });
      }
      gsap.from(cards, {
        y: -60,
        opacity: 0,
        rotation: (i) => SPOTS[i].r + (i % 2 ? 22 : -22),
        duration: 1.4,
        stagger: 0.12,
        delay: 0.5,
        ease: "elastic.out(1, 0.45)",
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
      const swing = (c, i) => () =>
        gsap.fromTo(c, { rotation: SPOTS[i].r + (i % 2 ? -9 : 9) }, { rotation: SPOTS[i].r, duration: 1.6, ease: "elastic.out(1.2, 0.3)", overwrite: "auto" });
      cards.forEach((c, i) => {
        c.addEventListener("mouseenter", swing(c, i));
        c.addEventListener("click", swing(c, i));
      });
    },
    { scope: root },
  );

  return (
    <div className="eun-line" ref={root}>
      <svg className="eun-line__string" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
        <path data-string d="M0 10 Q 500 90 1000 10" fill="none" stroke="#1e3a78" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {PHOTOS.map((p, i) => (
        <div key={p.caption} className="eun-pola" data-pola style={{ left: `${SPOTS[i].x}%`, top: SPOTS[i].y }}>
          <div className="eun-pola__clip">
            <Image src={CLIPS[i]} alt="" aria-hidden="true" sizes="60px" />
          </div>
          <figure>
            <Image src={p.src} alt={p.alt} sizes="(max-width: 900px) 45vw, 18vw" draggable={false} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        </div>
      ))}
    </div>
  );
}
