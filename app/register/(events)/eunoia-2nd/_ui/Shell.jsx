"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion/gsap";
import { IMG } from "./assets";
import { BASE, CHAPTERS } from "./content";
import Ticket from "./Ticket";

const HOME = { id: "top", n: "↑", label: "Home", short: "Home", color: "white" };

/**
 * Page chrome for every EUNOIA 2nd-edition page:
 *  - the crumpled-paper wallpaper fixed behind everything,
 *  - Lenis smooth scroll wired into GSAP's ticker,
 *  - the logo as a die-cut sticker + a ticket "Register" button,
 *  - the navbar, drawn as coloured index tabs sticking out of the page edge
 *    (right edge on desktop, bottom edge on phones). On the landing page each
 *    tab is a chapter and lights up as you scroll.
 */
export default function Shell({ children, tabs = "chapters", activeTab }) {
  const [active, setActive] = useState(activeTab ?? (tabs === "chapters" ? "top" : null));
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.__eunLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready?.then(refresh);
    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__eunLenis = undefined;
    };
  }, []);

  // hide the top bar while scrolling down, bring it back when scrolling up
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 240 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // chapter tabs light up with the section in view
  useEffect(() => {
    if (tabs !== "chapters") return;
    const triggers = [HOME, ...CHAPTERS].map((c) => {
      const el = document.getElementById(c.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(c.id),
      });
    });
    return () => triggers.forEach((t) => t?.kill());
  }, [tabs]);

  const goTo = (e, id) => {
    const el = id === "top" ? 0 : document.getElementById(id);
    if (el === null) return;
    e.preventDefault();
    const lenis = window.__eunLenis;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else window.scrollTo({ top: el === 0 ? 0 : el.offsetTop, behavior: "smooth" });
  };

  const formTabs = [
    { ...HOME, href: `${BASE}#top`, id: "home" },
    { href: `${BASE}/register?track=ideathon`, label: "Ideathon", short: "Idea", n: "A", color: "pink", id: "ideathon" },
    { href: `${BASE}/register?track=business`, label: "Business", short: "Biz", n: "B", color: "cyan", id: "business" },
    { href: `${BASE}/register?track=run`, label: "The Run", short: "Run", n: "C", color: "sky", id: "run" },
    { href: `${BASE}/organizer`, label: "Crew", short: "Crew", n: "D", color: "rose", id: "crew" },
  ];

  const label = (t) => (
    <>
      <i>{t.n}</i>
      <span className="eun-tab__l">{t.label}</span>
      <span className="eun-tab__s">{t.short}</span>
    </>
  );

  return (
    <div className="eun2">
      <div className="eun-wall" aria-hidden="true" />

      <header className={`eun-top${hidden ? " is-hidden" : ""}`}>
        <Link href={`${BASE}#top`} className="eun-brand" aria-label="EUNOIA 2nd edition, home">
          <Image src={IMG.logoSticker} alt="EUNOIA" priority sizes="150px" />
        </Link>
        <Ticket href={`${BASE}/register`} stub="✦" size="sm">Register</Ticket>
      </header>

      <nav className="eun-tabs" aria-label="EUNOIA sections">
        {tabs === "chapters"
          ? [HOME, ...CHAPTERS].map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                data-c={c.color}
                className={`eun-tab${active === c.id ? " is-active" : ""}`}
                onClick={(e) => goTo(e, c.id)}
                aria-current={active === c.id ? "true" : undefined}
              >
                {label(c)}
              </a>
            ))
          : formTabs.map((t) => (
              <Link
                key={t.id}
                href={t.href}
                data-c={t.color}
                className={`eun-tab${active === t.id ? " is-active" : ""}`}
                aria-current={active === t.id ? "page" : undefined}
              >
                {label(t)}
              </Link>
            ))}
      </nav>

      {children}
    </div>
  );
}
