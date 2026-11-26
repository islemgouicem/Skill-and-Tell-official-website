"use client";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { bakeTilts } from "./tilt";

/**
 * Landing-page choreography. Sections are server markup tagged with data-*
 * hooks; this brings them to life:
 *  - hero: only the EUNOIA letters move (they drop in, and bounce on hover);
 *    the paper pieces around them stay still,
 *  - washi-tape marquees that speed up with scroll velocity,
 *  - chapter titles, sticky notes slapped on, numbers counting up,
 *  - the agenda drawn by a pen: a wavy line, then a circle and tick per step.
 * Everything is skipped for people who prefer reduced motion.
 */
export default function LandingMotion() {
  useGSAP(() => {
    const root = document.querySelector(".eun2");
    bakeTilts(root);
    if (prefersReducedMotion()) return;
    const q = gsap.utils.toArray;
    const mm = gsap.matchMedia();

    /* ---------------- HERO: the letters, nothing else */
    const letters = q(".eun-hero__word [data-l]");
    gsap.timeline({ delay: 0.15 })
      .from(letters, { yPercent: -150, rotation: () => gsap.utils.random(-40, 40), opacity: 0, duration: 0.9, stagger: 0.07, ease: "back.out(1.7)" })
      .from(q("[data-hero-in]"), { opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out" }, 0.5);
    letters.forEach((l) =>
      l.addEventListener("mouseenter", () => gsap.fromTo(l, { y: 0 }, { y: -22, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out", overwrite: "auto" })),
    );

    /* ---------------- washi-tape marquees, nudged by scroll velocity */
    const loops = q("[data-marquee]").map((track) => {
      const dir = parseFloat(track.dataset.marquee);
      return gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -100 }, { xPercent: dir < 0 ? -100 : 0, duration: 38, ease: "none", repeat: -1 });
    });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 400);
        loops.forEach((l) => gsap.to(l, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => gsap.to(l, { timeScale: 1, duration: 1.2 }) }));
      },
    });

    /* ---------------- chapter titles */
    q("[data-chap]").forEach((chap) => {
      const title = chap.querySelector(".eun-chap__title");
      const split = SplitText.create(title, { type: "words", wordsClass: "eun-split-w" });
      const t = gsap.timeline({ scrollTrigger: { trigger: chap, start: "top 82%" } });
      t.from(chap.querySelector("[data-chap-kicker]"), { x: -30, opacity: 0, duration: 0.6, ease: "power3.out" })
        .from(split.words, { yPercent: 80, opacity: 0, duration: 0.7, stagger: 0.07, ease: "back.out(1.6)" }, 0.1);
      const sw = chap.querySelector("[data-swoosh]");
      if (sw) t.fromTo(sw, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power2.inOut" }, 0.5);
    });

    q("[data-reveal]").forEach((el) => {
      const paper = el.dataset.reveal === "paper";
      gsap.from(el, {
        y: paper ? 80 : 30,
        rotation: paper ? "-=6" : 0,
        opacity: 0,
        duration: paper ? 1 : 0.8,
        ease: paper ? "back.out(1.4)" : "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" },
      });
    });

    q("[data-hl]").forEach((el) =>
      gsap.fromTo(el, { "--hl": 0 }, { "--hl": 1, duration: 0.9, ease: "power2.inOut", scrollTrigger: { trigger: el, start: "top 80%" } }),
    );

    /* sticky notes slap onto the page */
    q("[data-notes]").forEach((group) => {
      gsap.from(group.querySelectorAll("[data-note]"), {
        y: -70,
        scale: 1.25,
        rotation: () => `+=${gsap.utils.random(-20, 20)}`,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "back.out(2.2)",
        scrollTrigger: { trigger: group, start: "top 85%" },
      });
    });

    /* numbers count up */
    q("[data-count]").forEach((el) => {
      const raw = el.dataset.count;
      const target = parseFloat(raw.replace(/,/g, ""));
      if (!Number.isFinite(target)) return;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
        onUpdate: () => { el.textContent = raw.includes(",") ? Math.round(obj.v).toLocaleString("en-US") : String(Math.round(obj.v)); },
      });
    });

    /* programme: papers dropped onto the desk */
    q("[data-toss]").forEach((el) => {
      const r = parseFloat(el.dataset.toss);
      gsap.from(el, { y: 100, rotation: `+=${r * 2}`, opacity: 0, duration: 1, ease: "back.out(1.3)", scrollTrigger: { trigger: el, start: "top 90%" } });
    });
    gsap.from("[data-stamp-item]", {
      scale: 0.4,
      opacity: 0,
      rotation: () => `+=${gsap.utils.random(-30, 30)}`,
      duration: 0.55,
      stagger: 0.06,
      ease: "back.out(2.2)",
      scrollTrigger: { trigger: ".eun-album", start: "top 75%" },
    });

    /* agenda: a pen draws the wavy line while you read, and circles + ticks each step as it reaches it */
    const pen = document.querySelector("[data-pen]");
    if (pen) {
      pen.setAttribute("pathLength", "1");
      gsap.fromTo(pen, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".eun-rows", start: "top 60%", end: "bottom 60%", scrub: 0.5 } });
    }
    q("[data-row]").forEach((row) => {
      const circle = row.querySelector("[data-pen-circle]");
      const tick = row.querySelector("[data-pen-tick]");
      [circle, tick].forEach((p) => p && (p.setAttribute("pathLength", "1"), gsap.set(p, { strokeDasharray: 1, strokeDashoffset: 1 })));
      const t = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 60%", toggleActions: "play none none reverse" } });
      if (circle) t.to(circle, { strokeDashoffset: 0, duration: 0.55, ease: "power1.inOut" });
      if (tick) t.to(tick, { strokeDashoffset: 0, duration: 0.25, ease: "power2.out" }, "-=0.05");
      t.fromTo(row.querySelector(".eun-row__title"), { opacity: 0.35 }, { opacity: 1, duration: 0.3 }, 0);
      gsap.from(row, { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: row, start: "top 88%" } });
    });

    /* prizes: tickets fan out of a stack */
    gsap.from("[data-stub]", {
      x: (i) => (1 - i) * 280,
      y: 120,
      rotation: (i) => (i - 1) * 16,
      opacity: 0,
      duration: 1.1,
      stagger: 0.1,
      ease: "back.out(1.4)",
      scrollTrigger: { trigger: "[data-stubs]", start: "top 82%" },
    });

    gsap.from("[data-label]", { x: -30, opacity: 0, duration: 0.5, stagger: 0.06, ease: "back.out(2)", scrollTrigger: { trigger: ".eun-labels", start: "top 90%" } });
    gsap.from("[data-tag]", { y: 24, opacity: 0, scale: 0.7, duration: 0.5, stagger: 0.05, ease: "back.out(2)", scrollTrigger: { trigger: "[data-tags]", start: "top 88%" } });

    /* faq: index cards dealt onto the table */
    gsap.fromTo("[data-card]", { x: 80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "back.out(1.4)", scrollTrigger: { trigger: ".eun-cards", start: "top 85%" } });

    /* footer: the postcard lands */
    gsap.from("[data-postcard]", { y: 120, rotation: "-=5", opacity: 0, duration: 1.1, ease: "back.out(1.3)", scrollTrigger: { trigger: "[data-postcard]", start: "top 92%" } });

    /* paper lifts on hover (GSAP, so it never fights the entrance tweens) */
    mm.add("(hover: hover)", () => {
      const lift = (sel, y, s) =>
        q(sel).forEach((el) => {
          el.addEventListener("mouseenter", () => gsap.to(el, { y, scale: s, duration: 0.35, ease: "back.out(3)", overwrite: "auto" }));
          el.addEventListener("mouseleave", () => gsap.to(el, { y: 0, scale: 1, duration: 0.45, ease: "power3.out", overwrite: "auto" }));
        });
      lift("[data-note]", -10, 1.04);
      lift("[data-stamp-item]", -8, 1.06);
      lift("[data-stub]", -12, 1.02);
      lift("[data-card]", -3, 1.01);
    });

    return () => mm.revert();
  });

  return null;
}
