"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2, Sailboat } from "lucide-react";
import { supabase } from "@/lib/services/supabase";
import { PIRATE_FORM_STEPS } from "@/data/skillntell/pirates";
import { EMPTY_APPLICATION, toRow, validateStep } from "./validation";
import { IdentityStep, WatersStep, VoyagesStep, SkillsStep, ProofsStep } from "./Steps";

const DRAFT_KEY = "snt-pirates-application-v1";
const STEP_VIEWS = [IdentityStep, WatersStep, VoyagesStep, SkillsStep, ProofsStep];

// Rendered client-side only (see PiratesView), so the saved draft can seed the state.
function readDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return { data: { ...EMPTY_APPLICATION, ...d.data }, step: Math.min(Math.max(d.step | 0, 0), 4), reached: Math.min(d.reached | 0, 4) };
  } catch {
    return null;
  }
}

export default function PirateForm() {
  const [initial] = useState(readDraft);
  const [data, setData] = useState(initial?.data ?? EMPTY_APPLICATION);
  const [step, setStep] = useState(initial?.step ?? 0);
  const [reached, setReached] = useState(initial?.reached ?? 0); // furthest step unlocked
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | done
  const [submitError, setSubmitError] = useState("");
  const sending = useRef(false);
  const cardRef = useRef(null);
  const trap = useRef(null); // honeypot for bots

  // Autosave every change (and the current step) so nothing is lost.
  useEffect(() => {
    if (status === "done") return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step, reached }));
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [data, step, reached, status]);

  const set = (key, value) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key] || (key === "skills" && errors.skills)) {
      setErrors((e) => {
        const n = { ...e };
        delete n[key];
        if (key === "skills") Object.keys(n).filter((k) => k.startsWith("skill")).forEach((k) => delete n[k]);
        return n;
      });
    }
  };

  const goTo = (s) => {
    setStep(s);
    setErrors({});
    setSubmitError("");
    requestAnimationFrame(() => {
      const top = cardRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > window.innerHeight * 0.4) window.scrollTo({ top: window.scrollY + top - 90, behavior: "smooth" });
    });
  };

  const next = () => {
    const e = validateStep(step, data);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => cardRef.current?.querySelector('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return false;
    }
    if (step < 4) {
      setReached((r) => Math.max(r, step + 1));
      goTo(step + 1);
    }
    return true;
  };

  const submit = async () => {
    if (sending.current) return; // no double submissions
    for (let s = 0; s <= 4; s++) {
      const e = validateStep(s, data);
      if (Object.keys(e).length) {
        goTo(s);
        setErrors(e);
        return;
      }
    }
    sending.current = true;
    setStatus("submitting");
    setSubmitError("");
    try {
      if (!trap.current?.value) {
        const { error } = await supabase.from("pirates_applications").insert(toRow(data));
        if (error) throw error;
      }
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Pirates application failed:", err);
      setSubmitError(
        err?.code === "23505"
          ? "This email has already applied. If you need to change your answers, contact us on Instagram or by email."
          : "Something went wrong while sending your application. Your answers are saved: please try again."
      );
      setStatus("idle");
    } finally {
      sending.current = false;
    }
  };

  if (status === "done") return <Welcome name={data.fullName.trim().split(/\s+/)[0]} />;

  const View = STEP_VIEWS[step];
  const busy = status === "submitting";

  return (
    <div>
      {step === 0 && <Intro />}

      <Route step={step} reached={reached} onJump={(s) => s <= reached && s !== step && goTo(s)} />

      <form
        ref={cardRef}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 4) next();
          else submit();
        }}
        className="relative mt-6 rounded-[24px] border border-white/10 bg-[#0c0820]/85 p-5 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-8 md:p-10"
      >
        <span className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-accent-400/80 to-transparent" aria-hidden="true" />
        {/* honeypot: hidden from people, bots fill it */}
        <input ref={trap} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

        <div key={step} className="reg-step">
          <View data={data} set={set} errors={errors} />
        </div>

        {submitError && (
          <p role="alert" className="mt-6 rounded-xl border border-[#ff8a8a]/40 bg-[#ff8a8a]/10 p-4 text-sm text-[#ffc2c2]">{submitError}</p>
        )}

        <div className="mt-9 flex items-center justify-between gap-3 border-t border-white/10 pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => goTo(step - 1)} disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-white/80 transition-colors hover:border-white/35 hover:text-white disabled:opacity-50 sm:px-5">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span />
          )}

          <button type="submit" disabled={busy} aria-busy={busy} className="pirates-btn !py-3 !pl-6 !pr-5 !text-[1.45rem] disabled:cursor-wait disabled:opacity-80">
            {step < 4 ? (
              <>Continue <ArrowRight className="h-5 w-5" /></>
            ) : busy ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Sending…</>
            ) : (
              <>Send my application <Check className="h-5 w-5" /></>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function Intro() {
  return (
    <div className="mb-10 text-center">
      <p className="font-compacta text-xl uppercase tracking-[0.25em] text-Main-300">Skill&amp;Tell Pirates · Registration</p>
      <h1 className="mt-3 font-compacta uppercase leading-[0.85]">
        <span className="pirates-ink block text-[clamp(4.6rem,14vw,9rem)] text-[#efe6d8]">
          Join the <span className="text-accent-500">cr</span><span className="text-[#8a38f5]">ew</span>
        </span>
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/70 md:text-base">
        We form crews of Skill&amp;Tell members who sail out to competitions organised by other clubs: CTFs, hackathons, datathons and more.
        Tell us who you are and we&apos;ll find you the right crew. Every applicant gets to compete.
      </p>
    </div>
  );
}

/** The voyage: five ports on a dashed route, the ship sails to the current one. */
function Route({ step, reached, onJump }) {
  const pct = (step / (PIRATE_FORM_STEPS.length - 1)) * 100;
  return (
    <nav aria-label="Registration steps" className="px-6">
      <div className="relative mx-auto max-w-3xl pb-9 pt-9">
        <Sailboat
          className="absolute top-0 h-7 w-7 -translate-x-1/2 text-accent-400 drop-shadow-[0_0_10px_rgba(255,109,0,0.6)] transition-[left] duration-700 ease-out motion-safe:animate-[pirates-bob_2.4s_ease-in-out_infinite]"
          style={{ left: `${pct}%` }}
          aria-hidden="true"
        />
        {/* the dots row: the route line sits exactly on its vertical centre */}
        <div className="relative h-5">
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-white/15" aria-hidden="true" />
          <span className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-accent-500 transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} aria-hidden="true" />
          {PIRATE_FORM_STEPS.map((s, i) => {
            const done = i < step;
            const current = i === step;
            const open = i <= reached;
            const left = `${(i / (PIRATE_FORM_STEPS.length - 1)) * 100}%`;
            return (
              <div key={s.key} className="absolute top-0 -translate-x-1/2" style={{ left }}>
                <button
                  type="button"
                  onClick={() => onJump(i)}
                  disabled={!open}
                  aria-current={current ? "step" : undefined}
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  className={`grid h-5 w-5 place-items-center rounded-full border-2 transition-all duration-500 ${
                    current
                      ? "scale-125 border-accent-400 bg-[#0a001a] shadow-[0_0_0_5px_rgba(255,109,0,0.18)]"
                      : done
                        ? "border-accent-500 bg-accent-500 hover:scale-110"
                        : open
                          ? "border-Main-300 bg-[#0a001a] hover:scale-110"
                          : "border-white/25 bg-[#0a001a]"
                  } ${open && !current ? "cursor-pointer" : ""}`}
                >
                  {done && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </button>
                <span className={`absolute left-1/2 top-8 -translate-x-1/2 whitespace-nowrap text-[11px] sm:text-xs ${current ? "text-white" : open ? "text-white/60" : "text-white/35"}`}>
                  <span className="sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.title}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function Welcome({ name }) {
  return (
    <div className="reg-step relative mx-auto mt-6 max-w-2xl overflow-hidden rounded-[24px] border border-white/10 bg-[#0c0820]/85 px-6 pb-16 pt-10 text-center shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:px-12 sm:pb-20 sm:pt-12">
      <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent-400/80 to-transparent" aria-hidden="true" />
      <Image src="/images/pirates/skull-badge.webp" alt="" width={289} height={360} className="mx-auto h-28 w-auto drop-shadow-[0_10px_30px_rgba(255,109,0,0.35)] sm:h-32" />
      <h1 className="mt-6 font-compacta text-[clamp(3rem,9vw,5rem)] uppercase leading-none text-[#efe6d8]">
        Thank you{name ? <>, <span className="text-accent-500">{name}</span></> : ""}!
      </h1>
      <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
        Your application has reached our ship. The crew will review it and get back to you by email or phone. Keep an eye on our socials, pirate.
      </p>
      <Link href="/" className="pirates-btn relative z-[1] mt-8 !text-[1.5rem]">
        Back to shore <ArrowRight className="h-5 w-5" />
      </Link>
      {/* the crew's ship, sailing off in the corner */}
      <Image src="/images/pirates/boat.webp" alt="" width={900} height={1095} sizes="120px" className="pointer-events-none absolute -bottom-3 -right-3 h-auto w-24 opacity-90 sm:w-32" aria-hidden="true" />
    </div>
  );
}
