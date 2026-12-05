"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { IMG } from "../assets";
import { EVENT, STUDENT_ID, YEARS } from "../content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { Wordmark } from "../bits";
import { bakeTilts } from "../tilt";
import Ticket from "../Ticket";

export const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const PHONE = /^\+?[0-9\s().-]{9,20}$/;

/** Labelled input written on the sheet like a paper form. */
export function Field({ label, required, error, hint, full, children }) {
  return (
    <label className={`eun-field${full ? " eun-field--full" : ""}${error ? " has-error" : ""}`}>
      <span>
        {label.toUpperCase()} {required && <em>*</em>}
      </span>
      {children}
      {error ? <span className="eun-field__err">{error}</span> : hint && <span className="eun-field__hint">{hint}</span>}
    </label>
  );
}

export function Step({ n, title, hint, children }) {
  return (
    <section className="eun-step" data-step>
      <div className="eun-step__head">
        <span className="eun-step__n">{n}</span>
        <div>
          <div className="eun-step__title">{title}</div>
          {hint && <div className="eun-step__hint">{hint}</div>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Chips({ options, value, onChange, multi = false, max, label }) {
  const isOn = (o) => (multi ? value.includes(o) : value === o);
  const toggle = (o) => {
    if (!multi) return onChange(o);
    if (value.includes(o)) return onChange(value.filter((v) => v !== o));
    if (max && value.length >= max) return;
    onChange([...value, o]);
  };
  return (
    <div className="eun-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" className={`eun-chip${isOn(o) ? " is-on" : ""}`} aria-pressed={isOn(o)} onClick={() => toggle(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Checkbox({ checked, onChange, children }) {
  return (
    <label className="eun-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
      <span>{children}</span>
    </label>
  );
}

/* ---------------------------------------------------------- one person's details */
export const emptyPerson = () => ({ fullName: "", email: "", phone: "", school: "", year: "", studentId: "" });

const cleanId = (v) => String(v ?? "").replace(/\s+/g, "");

export function checkPerson(p, prefix, e) {
  if (p.fullName.trim().length < 3) e[`${prefix}fullName`] = "full name please";
  if (!EMAIL.test(p.email.trim())) e[`${prefix}email`] = "this email looks off";
  if (!PHONE.test(p.phone.trim())) e[`${prefix}phone`] = "a reachable phone number";
  if (p.school.trim().length < 2) e[`${prefix}school`] = "where do you study?";
  if (!p.year) e[`${prefix}year`] = "pick a year";
  if (!STUDENT_ID.test(cleanId(p.studentId))) e[`${prefix}studentId`] = "12 digits: your year + 8 digits, e.g. 202312345678";
}

export const personPayload = (p) => ({
  full_name: p.fullName.trim(),
  email: p.email.trim().toLowerCase(),
  phone: p.phone.trim(),
  school: p.school.trim(),
  year_of_study: p.year,
  student_id: cleanId(p.studentId),
});

/** The same fields for every form: identity, school and student ID. */
export function PersonFields({ value, onChange, errors = {}, prefix = "", namePlaceholder = "e.g. Amina Benali", autofill = false }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v?.target ? v.target.value : v });
  const err = (k) => errors[`${prefix}${k}`];
  const ac = (v) => (autofill ? v : "off");
  return (
    <div className="eun-fields">
      <Field label="Full name" required error={err("fullName")}>
        <input className="eun-input" value={value.fullName} onChange={set("fullName")} placeholder={namePlaceholder} autoComplete={ac("name")} maxLength={100} />
      </Field>
      <Field label="Email" required error={err("email")}>
        <input className="eun-input" type="email" value={value.email} onChange={set("email")} placeholder="name@school.dz" autoComplete={ac("email")} maxLength={160} />
      </Field>
      <Field label="Phone" required error={err("phone")}>
        <input className="eun-input" type="tel" value={value.phone} onChange={set("phone")} placeholder="0555 00 00 00" autoComplete={ac("tel")} maxLength={24} />
      </Field>
      <Field label="Student ID" required error={err("studentId")} hint={err("studentId") ? null : "Your year + 8 digits"}>
        <input className="eun-input" inputMode="numeric" value={value.studentId} onChange={set("studentId")} placeholder="202312345678" autoComplete="off" maxLength={16} />
      </Field>
      <Field label="School / university" required error={err("school")}>
        <input className="eun-input" value={value.school} onChange={set("school")} placeholder="e.g. ENSIA" autoComplete={ac("organization")} maxLength={120} />
      </Field>
      <Field label="Year of study" required error={err("year")}>
        <select className="eun-input" value={value.year} onChange={set("year")}>
          <option value="">choose…</option>
          {YEARS.map((y) => <option key={y}>{y}</option>)}
        </select>
      </Field>
    </div>
  );
}

/** The page frame shared by both forms: big title, lined sheet with punch holes, a side column. */
export function FormPage({ kicker, title, rose, intro, aside, children, done }) {
  const root = useRef(null);

  // size the highlighter stroke to the text typed in the focused field
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = document.createElement("canvas").getContext("2d");
    const measure = (e) => {
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || !t.classList.contains("eun-input")) return;
      const cs = getComputedStyle(t);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const w = t.value ? ctx.measureText(t.value).width + parseFloat(cs.paddingLeft) + 6 : 0;
      t.style.setProperty("--hlw", `${Math.min(w, t.clientWidth)}px`);
    };
    el.addEventListener("focusin", measure);
    el.addEventListener("input", measure);
    return () => {
      el.removeEventListener("focusin", measure);
      el.removeEventListener("input", measure);
    };
  }, []);
  useGSAP(
    () => {
      bakeTilts(root.current);
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "back.out(1.7)" } });
      tl.from("[data-l]", { yPercent: -140, rotation: () => gsap.utils.random(-40, 40), opacity: 0, duration: 0.8, stagger: 0.05 })
        .from("[data-head-in]", { y: 24, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 0.4);
      if (root.current.querySelector("[data-sheet]")) {
        tl.from("[data-sheet]", { y: 140, rotation: "-=3", opacity: 0, duration: 1 }, 0.35)
          .from("[data-aside] > *", { x: 60, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" }, 0.6);
      }
    },
    { scope: root },
  );

  return (
    <div className="eun-form-page" ref={root}>
      <header className="eun-form-head">
        <span className="eun-kicker" data-head-in>{kicker.toUpperCase()}</span>
        <h1>
          <Wordmark text={title} dot={false} rose={rose} />
        </h1>
        {intro && <p data-head-in>{intro}</p>}
      </header>
      {done ?? (
        <div className="eun-form-layout">
          <div className="eun-sheet eun-lined" data-sheet>
            <div className="eun-sheet__holes" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
            <div className="eun-sheet__clip" aria-hidden="true">
              <Image src={IMG.clipNavy} alt="" sizes="100px" />
            </div>
            {children}
          </div>
          <aside className="eun-aside" data-aside>
            {aside}
          </aside>
        </div>
      )}
    </div>
  );
}

/**
 * The submit moment: the form is signed by hand (the name is written
 * left to right with a pen, underlined with a flourish) and stamped.
 * `ready` is the server answer; we only call onDone once both the
 * animation and the request have finished.
 */
export function Signing({ name, label = "signed by the team leader", stamp = "REGISTERED", ready, onDone }) {
  const root = useRef(null);
  const played = useRef(false);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useGSAP(
    () => {
      const flourish = root.current.querySelector("[data-flourish]");
      flourish.setAttribute("pathLength", "1");
      const fast = prefersReducedMotion();
      const nameW = root.current.querySelector("[data-name]").offsetWidth;
      const tl = gsap.timeline({ onComplete: () => { played.current = true; } });
      tl.from("[data-sign-sheet]", { y: 80, rotation: -6, opacity: 0, duration: fast ? 0.01 : 0.6, ease: "back.out(1.6)" })
        .to("[data-name]", { clipPath: "inset(0 0% 0 0)", duration: fast ? 0.01 : 1.5, ease: "power1.inOut" }, "+=0.15")
        .fromTo("[data-pen]", { x: 0, y: 0, opacity: 1 }, { x: nameW, duration: fast ? 0.01 : 1.5, ease: "power1.inOut" }, "<")
        .to("[data-pen]", { y: -6, duration: 0.12, repeat: fast ? 0 : 11, yoyo: true, ease: "sine.inOut" }, "<")
        .fromTo(flourish, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: fast ? 0.01 : 0.55, ease: "power2.out" })
        .to("[data-pen]", { opacity: 0, x: "+=40", y: -30, duration: 0.3 }, "<")
        .fromTo("[data-ink-stamp]", { scale: 2.6, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -12, duration: fast ? 0.01 : 0.35, ease: "power4.in" }, "+=0.1")
        .to("[data-sign-sheet]", { x: 4, duration: 0.05, repeat: fast ? 0 : 5, yoyo: true, ease: "none" });
    },
    { scope: root },
  );

  // leave once both the animation and the request are done
  useEffect(() => {
    if (!ready) return;
    const go = () => setTimeout(() => doneRef.current?.(), 450);
    if (played.current) { go(); return; }
    const id = setInterval(() => {
      if (played.current) { clearInterval(id); go(); }
    }, 80);
    return () => clearInterval(id);
  }, [ready]);

  // rendered at the root of the EUNOIA page so no transformed parent traps the fixed overlay
  return createPortal(
    <div className="eun-sign" ref={root} role="status" aria-live="polite">
      <div className="eun-sign__sheet eun-lined" data-sign-sheet>
        <span className="eun-kicker">EUNOIA 2ND EDITION</span>
        <div className="eun-sign__title">SIGNED, SEALED…</div>
        <div className="eun-sign__line">
          <span className="eun-sign__name" data-name>{name}</span>
          <svg className="eun-sign__pen" data-pen viewBox="0 0 48 48" aria-hidden="true">
            <path d="M6 42l4-12L34 6l8 8-24 24z" fill="#1e3a78" />
            <path d="M34 6l8 8 3-3a3 3 0 000-4l-4-4a3 3 0 00-4 0z" fill="#e2689a" />
            <path d="M6 42l4-12 8 8z" fill="#f6bbd6" />
          </svg>
          <svg className="eun-sign__flourish" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
            <path data-flourish d="M4 28 C 60 8, 120 36, 190 22 S 300 6, 330 20 S 380 34, 396 12" fill="none" stroke="#1b3fa0" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
        <div className="eun-sign__label">{label.toUpperCase()}</div>
        <span className="eun-ink eun-sign__stamp" data-ink-stamp>{stamp}</span>
      </div>
    </div>,
    document.querySelector(".eun2") ?? document.body,
  );
}

/** Success: the letter drops into the envelope, then the wax seal is stamped on. */
export function Sealed({ title, lines, reference, backHref }) {
  const root = useRef(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.timeline({ delay: 0.2 })
        .from("[data-env]", { y: 120, opacity: 0, duration: 0.8, ease: "back.out(1.5)" })
        .from("[data-letter]", { yPercent: -95, rotation: -6, duration: 0.8, ease: "power3.inOut" }, 0.3)
        .from("[data-wax]", { scale: 3, opacity: 0, rotation: -90, duration: 0.42, ease: "power4.in" }, 1.1)
        .to("[data-env]", { x: 5, duration: 0.05, repeat: 5, yoyo: true }, 1.52)
        .from("[data-done-in]", { y: 30, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, 1.4);
    },
    { scope: root },
  );
  return (
    <div className="eun-done" ref={root}>
      <div className="eun-done__env eun-shadow" data-env>
        <Image className="eun-done__layer" src={IMG.envBack} alt="" sizes="320px" priority />
        <div className="eun-done__letter eun-lined" data-letter>
          <b>EUNOIA</b>
          <span>12.12.2026</span>
        </div>
        <Image className="eun-done__layer eun-done__front" src={IMG.envFront} alt="" sizes="320px" priority />
        <div className="eun-done__seal" data-wax>
          <Image src={IMG.waxSeal} alt="" sizes="90px" />
        </div>
      </div>
      <h2 className="eun-display eun-outlined" data-done-in>{title}</h2>
      {reference && <div className="eun-done__ref" data-done-in>REF. {reference}</div>}
      {lines.map((l) => (
        <p key={l} data-done-in>{l}</p>
      ))}
      <div data-done-in style={{ marginTop: "1.8rem", display: "flex", gap: 18, justifyContent: "center", flexWrap: "wrap" }}>
        <Ticket href={backHref} stub="✦">Back to EUNOIA</Ticket>
      </div>
      <p data-done-in style={{ marginTop: "1.4rem", fontWeight: 600 }}>
        Questions? <a href={`mailto:${EVENT.email}`} style={{ textDecoration: "underline" }}>{EVENT.email}</a>
      </p>
    </div>
  );
}

export async function postJSON(url, payload) {
  let res;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    throw new Error("The connection dropped. Check your network and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) throw new Error(data?.message ?? "We could not save your form right now. Please try again in a moment.");
  return data;
}
