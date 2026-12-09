"use client";
import { saveForm } from "./db";
import ClosedGate from "./Closed";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { BASE, CHALLENGES, DISCOVERY, EVENT, IDEATHON } from "../content";
import Ticket from "../Ticket";
import { Checkbox, Field, FormPage, PersonFields, Signing, Step, checkPerson, emptyPerson, personPayload } from "./kit";

const OPTIONS = CHALLENGES.map((c) => ({ id: c.id, badge: c.level, title: c.name, meta: c.short, gear: c.gear, hard: c.id === "off_the_grid" }));
const cleanId = (v) => String(v ?? "").replace(/\s+/g, "").toUpperCase();

function validate(f) {
  const e = {};
  if (!f.challenge) e.challenge = "pick the challenge your team wants to play";
  if (f.teamName.trim().length < 2) e.teamName = "give your team a name";
  checkPerson(f.leader, "l.", e);
  f.mates.forEach((m, i) => checkPerson(m, `m${i}.`, e));
  const all = [f.leader, ...f.mates];
  const emails = all.map((x) => x.email.trim().toLowerCase()).filter(Boolean);
  const ids = all.map((x) => cleanId(x.studentId)).filter(Boolean);
  if (new Set(emails).size !== emails.length) e.mates = "every member needs their own email";
  else if (new Set(ids).size !== ids.length) e.mates = "every member needs their own student ID";
  if (f.why.trim().length < 30) e.why = "a few more words (30+ characters)";
  if (!f.consent) e.consent = "we need your ok to register the team";
  return e;
}

/**
 * Ideathon registration, one form per team: team name, the leader, then the
 * 3 other members (same details for everyone), one team motivation.
 * Teams that are not selected can be moved to the visitor list (opt-in box).
 */
export default function ParticipantForm() {
  const router = useRouter();
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const [f, setF] = useState({
    challenge: "",
    teamName: "",
    leader: emptyPerson(),
    mates: [emptyPerson(), emptyPerson(), emptyPerson()],
    why: "",
    discovery: "",
    fallback: true,
    consent: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | signing | error
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const passRef = useRef(null);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v?.target ? v.target.value : v }));
  const setMate = (i) => (v) => setF((p) => ({ ...p, mates: p.mates.map((m, j) => (j === i ? v : m)) }));
  const picked = OPTIONS.find((o) => o.id === f.challenge);

  // the ticket on the side re-prints itself when the challenge changes
  useGSAP(
    () => {
      if (prefersReducedMotion() || !passRef.current || !f.challenge) return;
      gsap.fromTo(passRef.current, { rotation: -6, y: -20, scale: 0.96 }, { rotation: 0, y: 0, scale: 1, duration: 0.6, ease: "back.out(2.2)" });
    },
    { dependencies: [f.challenge] },
  );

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
      await saveForm("participant", {
        track: "ideathon",
        challenge: f.challenge,
        team_name: f.teamName.trim(),
        ...personPayload(f.leader),
        members: f.mates.map(personPayload),
        motivation: f.why.trim(),
        discovery: f.discovery || null,
        visitor_fallback: f.fallback === true,
      });
      setReady(true);
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  }

  const aside = (
    <>
      <div className="eun-pass" ref={passRef}>
        <div className="eun-pass__top">
          <div className="eun-pass__kicker">YOUR TICKET</div>
          <div className="eun-pass__title">THE IDEATHON</div>
          <dl>
            <dt>Date</dt><dd>Sat. 12 Dec 2026</dd>
            <dt>Work</dt><dd>{IDEATHON.hours}</dd>
            <dt>Pitch</dt><dd>from {IDEATHON.pitch}</dd>
            <dt>Place</dt><dd>{EVENT.venue}</dd>
            <dt>Challenge</dt><dd>{picked ? picked.title : "to pick"}</dd>
            <dt>Team</dt><dd>{f.teamName.trim() || "4 members"}</dd>
          </dl>
        </div>
        <div className="eun-pass__bottom">
          <span className="eun-barcode" aria-hidden="true" />
          <span className="eun-pass__code">EUN-IDEA</span>
        </div>
      </div>
      <div className="eun-sticky eun-sticky--pin" data-c="pink" style={{ rotate: "1.5deg" }}>
        <b>HOW IT WORKS</b>
        <ol>
          <li>Form a team of 4 and pick your challenge.</li>
          <li>The team leader fills in this form for everyone.</li>
          <li>We select the teams and confirm by email.</li>
        </ol>
      </div>
    </>
  );

  return (
    <>
      <ClosedGate kind="participant" />
    <FormPage
      kicker="the ideathon · registrations open"
      title="SAVE YOUR SEAT"
      rose={[10, 11, 12, 13]}
      intro={`One theme, two challenges, ${EVENT.date}. Teams of 4: the team leader registers everyone in one form.`}
      aside={aside}
    >
      <form onSubmit={onSubmit} noValidate>
        <Step n="1" title="PICK YOUR CHALLENGE" hint={`${IDEATHON.question} Same theme, two modes: choose yours.`}>
          <div className="eun-challenges" role="radiogroup" aria-label="Challenge">
            {OPTIONS.map((o) => {
              const on = f.challenge === o.id;
              return (
                <button key={o.id} type="button" role="radio" aria-checked={on} className={`eun-pick${o.hard ? " eun-pick--hard" : ""}${on ? " is-on" : ""}`} onClick={() => set("challenge")(o.id)}>
                  <span className="eun-pick__punch" aria-hidden="true" />
                  <span className="eun-pick__badge">{o.badge.toUpperCase()}</span>
                  <span className="eun-pick__title">{o.title.toUpperCase()}</span>
                  <span className="eun-pick__meta">{o.meta}</span>
                  <span className="eun-pick__gear">{o.hard ? "⛔ " : "💻 "}{o.gear}</span>
                </button>
              );
            })}
          </div>
          {errors.challenge && <span className="eun-field__err" style={{ display: "block", marginTop: 10 }}>{errors.challenge}</span>}
        </Step>

        <Step n="2" title="TEAM NAME">
          <div className="eun-fields">
            <Field label="Team name" required error={errors.teamName} full>
              <input className="eun-input" value={f.teamName} onChange={set("teamName")} placeholder="e.g. The Analog Club" maxLength={60} />
            </Field>
          </div>
        </Step>

        <Step n="3" title="TEAM LEADER" hint="The leader is our contact for the whole team.">
          <div className="eun-member">
            <span className="eun-member__tag eun-member__tag--lead">MEMBER 1 · LEADER</span>
            <PersonFields value={f.leader} onChange={set("leader")} errors={errors} prefix="l." autofill />
          </div>
        </Step>

        <Step n="4" title="THE OTHER 3 MEMBERS" hint="Same details for each member.">
          {f.mates.map((m, i) => (
            <div className="eun-member" key={i}>
              <span className="eun-member__tag">MEMBER {i + 2}</span>
              <PersonFields value={m} onChange={setMate(i)} errors={errors} prefix={`m${i}.`} namePlaceholder="full name" />
            </div>
          ))}
          {errors.mates && <span className="eun-field__err" style={{ display: "block", marginTop: 12 }}>{errors.mates}</span>}
        </Step>

        <Step n="5" title="TEAM MOTIVATION">
          <div className="eun-fields">
            <Field label="Why does your team want to join the Ideathon?" required error={errors.why} full>
              <textarea className="eun-input" value={f.why} onChange={set("why")} maxLength={1200} placeholder="One answer for the whole team." />
            </Field>
            <Field label="How did you hear about EUNOIA?">
              <select className="eun-input" value={f.discovery} onChange={set("discovery")}>
                <option value="">choose…</option>
                {DISCOVERY.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <div className="eun-fallback">
            <Checkbox checked={f.fallback} onChange={set("fallback")}>
              <strong>If our team is not selected, register us as visitors</strong> so we can still enjoy the stands, activities and trainings.
            </Checkbox>
          </div>
          <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
            <Checkbox checked={f.consent} onChange={set("consent")}>
              Our team agrees to the event rules and to Skill&amp;Tell using these details to organise EUNOIA. <span style={{ color: "var(--berry)" }}>*</span>
            </Checkbox>
            {errors.consent && <span className="eun-field__err">{errors.consent}</span>}
          </div>
        </Step>

        {status === "error" && message && <div className="eun-alert" role="alert">{message}</div>}

        <div className="eun-submit">
          <a href={`${BASE}/visit`} className="eun-link" style={{ fontSize: "1rem" }}>Just visiting? Register here →</a>
          <Ticket type="submit" stub="✍" disabled={status === "signing"}>
            Sign &amp; send
          </Ticket>
        </div>
      </form>

      {status === "signing" && (
        <Signing
          name={f.leader.fullName.trim() || "EUNOIA"}
          label={`signed for ${f.teamName.trim() || "the team"}`}
          ready={ready}
          onDone={() => router.push(`${BASE}/register/done`)}
        />
      )}
    </FormPage>
    </>
  );
}
