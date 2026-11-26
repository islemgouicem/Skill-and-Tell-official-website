"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BASE, CREW_TEAMS, EVENT } from "../content";
import Ticket from "../Ticket";
import { Checkbox, Chips, Field, FormPage, PersonFields, Signing, Step, checkPerson, emptyPerson, personPayload, postJSON } from "./kit";

const AVAIL = [
  { id: "prep", title: "PREP WEEKS", line: "Meetings and preparation before the day", c: "cream" },
  { id: "setup", title: "SET-UP", line: "12 Dec, from 07:00", c: "cyan" },
  { id: "day", title: "EVENT DAY", line: "12 Dec, 08:30 → 20:30", c: "pink" },
];

function validate(f) {
  const e = {};
  checkPerson(f.me, "me.", e);
  if (!f.teams.length) e.teams = "pick at least one team";
  if (!f.availability.length) e.availability = "when can you help?";
  if (f.why.trim().length < 30) e.why = "a few more words (30+ characters)";
  if (!f.consent) e.consent = "we need your ok to process your application";
  return e;
}

export default function OrganizerForm() {
  const router = useRouter();
  const [f, setF] = useState({ me: emptyPerson(), teams: [], availability: [], experience: "", why: "", consent: false, briefing: false, website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v?.target ? v.target.value : v }));
  const toggleAvail = (id) => setF((p) => ({ ...p, availability: p.availability.includes(id) ? p.availability.filter((a) => a !== id) : [...p.availability, id] }));

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setMessage("A few fields need a second look, they are marked in pink.");
      setStatus("error");
      requestAnimationFrame(() => document.querySelector(".has-error, .eun-field__err")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    setMessage("");
    setReady(false);
    setStatus("signing");
    try {
      await postJSON("/api/eunoia-2nd", {
        kind: "organizer",
        ...personPayload(f.me),
        teams: f.teams,
        availability: f.availability,
        experience: f.experience.trim(),
        motivation: f.why.trim(),
        briefing: f.briefing,
        privacy_consent: f.consent,
        website: f.website,
      });
      setReady(true);
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  }

  const aside = (
    <>
      <div className="eun-pass">
        <div className="eun-pass__top">
          <div className="eun-pass__kicker">WHAT YOU GET</div>
          <div className="eun-pass__title">THE CREW PACK</div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8, fontWeight: 600 }}>
            <li>✦ Official organiser T-shirt</li>
            <li>✦ Lunch and coffee breaks</li>
            <li>✦ Backstage access all day</li>
            <li>✦ New skills, new friends</li>
          </ul>
        </div>
        <div className="eun-pass__bottom">
          <span className="eun-barcode" aria-hidden="true" />
          <span className="eun-pass__code">CREW</span>
        </div>
      </div>
      <div className="eun-sticky eun-sticky--tape" data-c="cream" style={{ rotate: "-2deg" }}>
        <b>HOW IT WORKS</b>
        <ol>
          <li>Send this form (about 4 minutes).</li>
          <li>We email you with your team.</li>
          <li>Briefing, then the big day.</li>
        </ol>
      </div>
    </>
  );

  return (
    <FormPage
      kicker="behind the scenes"
      title="JOIN THE CREW"
      rose={[9, 10, 11, 12]}
      intro="Tell us who you are and where you would like to help. We match you with a team."
      aside={aside}
    >
      <form onSubmit={onSubmit} noValidate>
        <input className="eun-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} name="website" />

        <Step n="1" title="ABOUT YOU">
          <PersonFields value={f.me} onChange={set("me")} errors={errors} prefix="me." namePlaceholder="e.g. Lina Haddad" autofill />
        </Step>

        <Step n="2" title="WHERE WOULD YOU HELP?" hint="Pick up to 3 teams.">
          <Chips options={CREW_TEAMS} value={f.teams} onChange={set("teams")} multi max={3} label="Teams" />
          {errors.teams && <span className="eun-field__err" style={{ display: "block", marginTop: 8 }}>{errors.teams}</span>}
        </Step>

        <Step n="3" title="WHEN CAN YOU HELP?">
          <div className="eun-avail">
            {AVAIL.map((a, i) => {
              const on = f.availability.includes(a.id);
              return (
                <button key={a.id} type="button" className={on ? "is-on" : ""} aria-pressed={on} onClick={() => toggleAvail(a.id)}>
                  <span className="eun-sticky" data-c={a.c} style={{ rotate: `${[-2, 1.5, -1][i]}deg` }}>
                    <b>{on ? "✓ " : ""}{a.title}</b>
                    <small>{a.line}</small>
                  </span>
                </button>
              );
            })}
          </div>
          {errors.availability && <span className="eun-field__err" style={{ display: "block", marginTop: 8 }}>{errors.availability}</span>}
        </Step>

        <Step n="4" title="YOUR STORY">
          <div className="eun-fields">
            <Field label="Have you organised or volunteered at events before?" full>
              <textarea className="eun-input" value={f.experience} onChange={set("experience")} maxLength={1200} placeholder="Clubs, competitions, school events…" />
            </Field>
            <Field label="Why do you want to join EUNOIA?" required error={errors.why} full>
              <textarea className="eun-input" value={f.why} onChange={set("why")} maxLength={1200} placeholder="A few honest lines." />
            </Field>
          </div>
          <div style={{ display: "grid", gap: 14, marginTop: 24 }}>
            <Checkbox checked={f.briefing} onChange={set("briefing")}>I can attend the organisers’ briefing before the event.</Checkbox>
            <Checkbox checked={f.consent} onChange={set("consent")}>
              I agree to Skill&amp;Tell using these details to process my application. <span style={{ color: "var(--berry)" }}>*</span>
            </Checkbox>
            {errors.consent && <span className="eun-field__err">{errors.consent}</span>}
          </div>
        </Step>

        {status === "error" && message && <div className="eun-alert" role="alert">{message}</div>}

        <div className="eun-submit">
          <span style={{ fontSize: ".92rem", color: "var(--muted)" }}>Questions? {EVENT.email}</span>
          <Ticket type="submit" tone="rose" stub="✍" disabled={status === "signing"}>
            Sign &amp; send
          </Ticket>
        </div>
      </form>

      {status === "signing" && (
        <Signing name={f.me.fullName.trim() || "EUNOIA"} label="signed by the new crew member" stamp="WELCOME" ready={ready} onDone={() => router.push(`${BASE}/organizer/done`)} />
      )}
    </FormPage>
  );
}
