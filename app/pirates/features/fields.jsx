"use client";
import { AlertCircle, Check } from "lucide-react";

// Inputs of the Pirates form: dark glass, violet rim, orange focus (site identity).
export const inputClass = (error) =>
  `w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-[15px] text-white outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-white/35 focus:bg-white/[0.07] focus:ring-4 ${
    error
      ? "border-[#ff8a8a]/80 focus:border-[#ff8a8a] focus:ring-[#ff8a8a]/15"
      : "border-Main-500/70 hover:border-Main-400 focus:border-accent-400 focus:ring-accent-500/15"
  }`;

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex items-center gap-1.5 text-[13px] text-[#ff9a9a]">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {children}
    </p>
  );
}

export function Field({ label, hint, required = true, optional, error, htmlFor, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 flex flex-wrap items-baseline gap-x-1 font-futura_md_bt text-sm text-white/90">
        {label}
        {required && !optional && <span className="text-accent-400">*</span>}
        {optional && <span className="ml-1 text-xs text-white/40">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-white/40">{hint}</p>}
      <FieldError id={htmlFor ? `${htmlFor}-error` : undefined}>{error}</FieldError>
    </div>
  );
}

/** Pill toggle used for single/multi choices (year, interests, yes/no). */
export function Choice({ selected, onClick, children, className = "", role = "checkbox" }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={`group inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition-all duration-300 ${
        selected
          ? "border-accent-400 bg-accent-500/15 text-white shadow-[0_0_0_3px_rgba(255,109,0,0.12)]"
          : "border-white/12 bg-white/[0.03] text-white/75 hover:border-Main-400 hover:bg-white/[0.06] hover:text-white"
      } ${className}`}
    >
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors ${
          selected ? "border-accent-400 bg-accent-500 text-white" : "border-white/30"
        } ${role === "radio" ? "!rounded-full" : ""}`}
        aria-hidden="true"
      >
        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      {children}
    </button>
  );
}

/** Small title block at the top of each step. */
export function StepTitle({ index, title, text }) {
  return (
    <div className="mb-7">
      <p className="font-compacta text-lg uppercase tracking-[0.18em] text-accent-400">Step {index + 1} of 5</p>
      <h2 className="mt-1 font-compacta text-[2.6rem] uppercase leading-none tracking-wide text-[#efe6d8] md:text-5xl">{title}</h2>
      {text && <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">{text}</p>}
    </div>
  );
}
