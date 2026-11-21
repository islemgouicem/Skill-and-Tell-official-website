"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { useReveals } from "@/components/motion/useReveals";
import TLink from "@/components/site/TLink";
import { PIRATES_PATH, PIRATES_PITCH, PIRATES_STEPS, PIRATES_COORDS } from "@/data/skillntell/pirates";

/** Skill&Tell Pirates: the crew's ship on a purple night sea, three steps and the call to join. */
export default function Pirates() {
  const root = useRef(null);
  useReveals(root);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // The ship rides the swell: it heaves up and down while rolling on a
      // different rhythm (and drifts a touch), so the motion never looks looped.
      gsap.fromTo("[data-ship]", { y: 6 }, { y: -14, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.fromTo("[data-ship-roll]", { rotate: -2.6 }, { rotate: 2.6, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 80%" });
      gsap.fromTo("[data-ship-drift]", { x: -6 }, { x: 8, duration: 5.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.from("[data-pir-word]", {
        yPercent: 105, duration: 1, ease: "power4.out", stagger: 0.08,
        scrollTrigger: { trigger: "[data-pir-title]", start: "top 80%", once: true },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="pirates" className="pirates relative overflow-hidden bg-[#0a0418] py-16 md:py-20">
      <Image src="/images/pirates/prpl-bg.webp" alt="" fill sizes="100vw" className="object-cover object-[70%_50%]" />
      {/* keep the text side readable, fade into the neighbouring sections */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0418]/90 via-[#0a0418]/55 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0a0418] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-space-dark to-transparent" />

      <div className="relative mx-auto grid max-w-[1400px] items-center gap-8 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span data-reveal="fade" className="snt-eyebrow">03 , Skill&amp;Tell Pirates</span>

          <div className="relative">
          {/* Mobile: the ship sails beside the title (may run off the right edge) */}
          <div className="pointer-events-none absolute -right-14 -top-6 w-[52%] max-w-[260px] sm:-right-6 lg:hidden" aria-hidden="true">
            <Ship sizes="260px" />
          </div>
          <h2 data-pir-title className="relative mt-5 font-compacta uppercase leading-[0.82] tracking-wide">
            <span className="block overflow-hidden pb-1">
              <span data-pir-word className="pirates-ink block text-[clamp(2.8rem,6vw,5rem)] text-[#efe6d8]">Skill &amp; Tell</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span data-pir-word className="pirates-ink block text-[clamp(6rem,16vw,12rem)]">
                <span className="text-accent-500">Pir</span>
                <span className="text-[#8a38f5]">ates</span>
              </span>
            </span>
          </h2>

          <p data-reveal="up" className="mt-3 font-compacta text-[clamp(1.6rem,2.6vw,2.1rem)] uppercase tracking-wide text-[#efe6d8]">
            The crew <span className="text-accent-400">is forming.</span>
          </p>
          </div>
          <p data-reveal="up" className="snt-lead mt-3 max-w-xl text-white/80">{PIRATES_PITCH}</p>

          <ol data-reveal-stagger className="mt-8 grid max-w-2xl grid-cols-3 gap-3 sm:gap-4 md:mt-9">
            {PIRATES_STEPS.map((s, i) => (
              <li key={s.title} className="relative text-center">
                <Image src={s.icon} alt="" width={100} height={100} className="mx-auto h-10 w-auto drop-shadow-[0_0_18px_rgba(10,0,26,0.9)] sm:h-12 md:h-14" />
                <h3 className={`mt-3 font-compacta text-xl uppercase leading-none tracking-wide sm:text-2xl md:text-3xl ${i === 1 ? "text-accent-500" : "text-[#9a4dff]"}`}>{s.title}</h3>
                <p className="mx-auto mt-1.5 max-w-[210px] text-[11px] leading-snug text-white/85 sm:text-sm">{s.text}</p>
                {i < PIRATES_STEPS.length - 1 && (
                  <span className="absolute -right-2.5 top-3 text-lg leading-none text-accent-500 sm:-right-4 sm:top-4 sm:text-2xl md:text-3xl" aria-hidden="true">&rarr;</span>
                )}
              </li>
            ))}
          </ol>

          <div data-reveal="up" className="mt-9 flex flex-col items-center gap-6 sm:flex-row sm:flex-wrap sm:gap-x-8">
            <TLink href={PIRATES_PATH} className="pirates-btn">
              Join the crew
              <Image src="/images/pirates/skull-badge.webp" alt="" width={36} height={45} className="h-7 w-auto" />
            </TLink>
            <span className="flex items-center gap-3 text-[#efe6d8]/85">
              <Image src="/images/pirates/compass.webp" alt="" width={84} height={77} className="h-14 w-auto" />
              <span className="font-compacta text-xl leading-tight tracking-wider">
                {PIRATES_COORDS[0]}
                <br />
                {PIRATES_COORDS[1]}
              </span>
            </span>
          </div>
        </div>

        {/* The ship */}
        <div className="relative hidden w-full max-w-[500px] lg:col-span-5 lg:block" aria-hidden="true">
          <Ship sizes="500px" />
        </div>
      </div>
    </section>
  );
}

function Ship({ sizes }) {
  return (
    <div className="relative">
      <div className="absolute inset-x-[12%] bottom-[2%] h-[12%] rounded-[50%] bg-black/50 blur-2xl" />
      <div data-ship-drift>
        <div data-ship>
          <div data-ship-roll>
            <Image src="/images/pirates/boat.webp" alt="" width={900} height={1095} sizes={sizes} className="relative h-auto w-full drop-shadow-[0_0_40px_rgba(157,78,221,0.35)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
