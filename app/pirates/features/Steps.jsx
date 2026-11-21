"use client";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { Globe, Trophy, Info } from "lucide-react";
import { PIRATE_INTERESTS, PIRATE_YEARS, PIRATE_SKILLS, SKILL_LEVELS } from "@/data/skillntell/pirates";
import { Choice, Field, FieldError, StepTitle, inputClass } from "./fields";

/* Each step gets: data, set(key, value), errors. */

export function IdentityStep({ data, set, errors }) {
  return (
    <div>
      <StepTitle index={0} title="The recruit" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.fullName} htmlFor="pr-name" className="sm:col-span-2">
          <input id="pr-name" autoComplete="name" value={data.fullName} onChange={(e) => set("fullName", e.target.value)} maxLength={100} className={inputClass(errors.fullName)} placeholder="Your full name" aria-invalid={!!errors.fullName} aria-describedby="pr-name-error" />
        </Field>
        <Field label="Email" error={errors.email} htmlFor="pr-email">
          <input id="pr-email" type="email" autoComplete="email" inputMode="email" value={data.email} onChange={(e) => set("email", e.target.value)} maxLength={254} className={inputClass(errors.email)} placeholder="you@example.com" aria-invalid={!!errors.email} aria-describedby="pr-email-error" />
        </Field>
        <Field label="Phone" error={errors.phone} htmlFor="pr-phone">
          <input id="pr-phone" type="tel" autoComplete="tel" inputMode="tel" value={data.phone} onChange={(e) => set("phone", e.target.value)} maxLength={20} className={inputClass(errors.phone)} placeholder="0555 12 34 56" aria-invalid={!!errors.phone} aria-describedby="pr-phone-error" />
        </Field>
        <Field label="Year of study" error={errors.year} className="sm:col-span-2">
          <div role="radiogroup" aria-label="Year of study" className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {PIRATE_YEARS.map((y) => (
              <Choice key={y.value} role="radio" selected={data.year === y.value} onClick={() => set("year", y.value)} className="!gap-1.5 !px-2 sm:!gap-2 sm:!px-4">
                {y.label.replace(" year", "")}
                <span className="hidden sm:inline">year</span>
              </Choice>
            ))}
          </div>
        </Field>
        <Field label="Field / major" error={errors.field} htmlFor="pr-field" className="sm:col-span-2">
          <input id="pr-field" value={data.field} onChange={(e) => set("field", e.target.value)} maxLength={120} className={inputClass(errors.field)} placeholder="e.g. Artificial Intelligence, Computer Science, Data Science" aria-invalid={!!errors.field} aria-describedby="pr-field-error" />
        </Field>
      </div>
    </div>
  );
}

export function WatersStep({ data, set, errors }) {
  const toggle = (i) => set("interests", data.interests.includes(i) ? data.interests.filter((x) => x !== i) : [...data.interests, i]);
  return (
    <div>
      <StepTitle index={1} title="Your waters" text="Which competitions do you want to sail into? Pick as many as you like." />
      <Field label="Competition interests" error={errors.interests}>
        <div className="grid gap-2 sm:grid-cols-2">
          {PIRATE_INTERESTS.map((i) => (
            <Choice key={i} selected={data.interests.includes(i)} onClick={() => toggle(i)} className="!justify-start text-left">
              {i}
            </Choice>
          ))}
        </div>
      </Field>
      {data.interests.includes("Other") && (
        <Field label="Which other competitions?" error={errors.otherInterest} htmlFor="pr-other" className="reg-step mt-5">
          <input id="pr-other" value={data.otherInterest} onChange={(e) => set("otherInterest", e.target.value)} maxLength={120} className={inputClass(errors.otherInterest)} placeholder="e.g. Case competitions, game jams…" aria-invalid={!!errors.otherInterest} autoFocus />
        </Field>
      )}
    </div>
  );
}

export function VoyagesStep({ data, set, errors }) {
  return (
    <div>
      <StepTitle index={2} title="Past voyages" text="Have you competed before? No experience is completely fine: every pirate starts somewhere." />
      <Field label="Have you participated in competitions before?" error={errors.hasCompeted}>
        <div role="radiogroup" aria-label="Have you participated in competitions before?" className="grid grid-cols-2 gap-3 sm:max-w-sm">
          <Choice role="radio" selected={data.hasCompeted === true} onClick={() => set("hasCompeted", true)} className="py-3">Yes</Choice>
          <Choice role="radio" selected={data.hasCompeted === false} onClick={() => set("hasCompeted", false)} className="py-3">No</Choice>
        </div>
      </Field>

      {data.hasCompeted === true && (
        <div className="reg-step mt-6 grid gap-5 border-l-2 border-accent-500/40 pl-4 sm:pl-5">
          <Field label="Which ones?" error={errors.pastCompetitions} htmlFor="pr-comps">
            <textarea id="pr-comps" rows={3} value={data.pastCompetitions} onChange={(e) => set("pastCompetitions", e.target.value)} maxLength={1000} className={`${inputClass(errors.pastCompetitions)} resize-y`} placeholder="e.g. MobAI 2026, a CTF by another club, the national olympiad…" aria-invalid={!!errors.pastCompetitions} />
          </Field>
          <Field label="What were your results?" error={errors.pastResults} htmlFor="pr-results">
            <textarea id="pr-results" rows={2} value={data.pastResults} onChange={(e) => set("pastResults", e.target.value)} maxLength={1000} className={`${inputClass(errors.pastResults)} resize-y`} placeholder="e.g. 2nd place, finalist, top 10, participated" aria-invalid={!!errors.pastResults} />
          </Field>
          <Field label="What was your role?" error={errors.pastRole} htmlFor="pr-role">
            <input id="pr-role" value={data.pastRole} onChange={(e) => set("pastRole", e.target.value)} maxLength={300} className={inputClass(errors.pastRole)} placeholder="e.g. Team lead, ML engineer, developer, designer, pitcher" aria-invalid={!!errors.pastRole} />
          </Field>
        </div>
      )}
      {data.hasCompeted === false && (
        <p className="reg-step mt-6 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/65">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" /> No problem. Your first voyage can be with us. Continue to rate your skills.
        </p>
      )}
    </div>
  );
}

export function SkillsStep({ data, set, errors }) {
  const rate = (k, v) => set("skills", { ...data.skills, [k]: v });
  return (
    <div>
      <StepTitle index={3} title="Your arsenal" text="Rate yourself honestly on each skill. It helps us build balanced crews, not to judge you." />

      {/* Column headers (desktop) */}
      <div className="hidden grid-cols-[minmax(0,1fr)_repeat(5,72px)] items-end gap-1 px-3 pb-2 text-center text-xs text-white/55 md:grid">
        <span />
        {SKILL_LEVELS.map((l) => <span key={l}>{l}</span>)}
      </div>

      <ul className="grid gap-2">
        {PIRATE_SKILLS.map((s) => {
          const v = data.skills[s.key];
          const missing = errors[`skill_${s.key}`];
          return (
            <li
              key={s.key}
              role="radiogroup"
              aria-label={s.label}
              className={`grid items-center gap-2 rounded-xl border px-3 py-3 transition-colors md:grid-cols-[minmax(0,1fr)_repeat(5,72px)] md:gap-1 md:py-2 ${
                missing ? "border-[#ff8a8a]/50 bg-[#ff8a8a]/[0.04]" : "border-white/8 bg-white/[0.03]"
              }`}
            >
              <span className="flex items-baseline justify-between gap-2 text-sm text-white/90">
                {s.label}
                <span className="text-xs text-accent-300 md:hidden">{v ? SKILL_LEVELS[v - 1] : ""}</span>
              </span>
              <span className="grid grid-cols-5 gap-1.5 md:contents">
                {SKILL_LEVELS.map((l, i) => {
                  const on = v === i + 1;
                  return (
                    <button
                      key={l}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${s.label}: ${l}`}
                      title={l}
                      onClick={() => rate(s.key, i + 1)}
                      className="group grid h-10 place-items-center rounded-lg md:h-9"
                    >
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full border-2 transition-all duration-300 ${
                          on
                            ? "scale-110 border-accent-400 bg-accent-500 shadow-[0_0_14px_rgba(255,109,0,0.55)]"
                            : v && i + 1 < v
                              ? "border-accent-400/60 bg-accent-500/25"
                              : "border-white/30 group-hover:border-Main-300"
                        }`}
                      >
                        <span className="text-[10px] font-futura_bold text-white md:hidden">{i + 1}</span>
                      </span>
                    </button>
                  );
                })}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-white/40 md:hidden">1 = Beginner · 2 = Basic · 3 = Intermediate · 4 = Advanced · 5 = Expert</p>
      <FieldError>{errors.skills}</FieldError>
    </div>
  );
}

export function ProofsStep({ data, set, errors }) {
  const link = (key, label, Icon, placeholder) => (
    <Field label={label} optional error={errors[key]} htmlFor={`pr-${key}`}>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
        <input id={`pr-${key}`} type="url" inputMode="url" value={data[key]} onChange={(e) => set(key, e.target.value)} maxLength={300} className={`${inputClass(errors[key])} pl-11`} placeholder={placeholder} aria-invalid={!!errors[key]} />
      </div>
    </Field>
  );
  return (
    <div>
      <StepTitle index={4} title="Treasure map" text="Share any links that help us understand your skills, projects, achievements or previous competition experience." />
      <div className="grid gap-5 sm:grid-cols-2">
        {link("github", "GitHub", FaGithub, "https://github.com/username")}
        {link("linkedin", "LinkedIn", FaLinkedinIn, "https://www.linkedin.com/in/username")}
        <div className="sm:col-span-2">{link("portfolio", "Portfolio / personal website", Globe, "https://your-site.com")}</div>
        <Field label="Competition profiles / projects" optional error={errors.profiles} htmlFor="pr-profiles" hint="One or more links: Codeforces, Kaggle, CTFtime, Devpost, project repos…" className="sm:col-span-2">
          <div className="relative">
            <Trophy className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-white/45" />
            <textarea id="pr-profiles" rows={3} value={data.profiles} onChange={(e) => set("profiles", e.target.value)} maxLength={1500} className={`${inputClass(errors.profiles)} resize-y pl-11`} placeholder={"https://codeforces.com/profile/…\nhttps://www.kaggle.com/…"} />
          </div>
        </Field>
      </div>

    </div>
  );
}
