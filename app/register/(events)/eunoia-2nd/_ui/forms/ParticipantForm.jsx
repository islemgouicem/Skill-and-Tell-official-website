"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion/gsap";
import { BASE, DISCOVERY, EVENT, TRACKS } from "../content";
import Ticket from "../Ticket";
import { Checkbox, Field, FormPage, PersonFields, Signing, Step, checkPerson, emptyPerson, personPayload, postJSON } from "./kit";

const initial = (track) => ({
  track,
  teamName: "",
  leader: emptyPerson(),
  mates: [emptyPerson(), emptyPerson(), emptyPerson()],
  why: "",
  discovery: "",
  consent: false,
  news: false,
  website: "",
});

function validate(f) {
  const e = {};
  const t = TRACKS[f.track];
  checkPerson(f.leader, "l.", e);
  if (t.team) {
    if (f.teamName.trim().length < 2) e.teamName = "give your team a name";
    f.mates.forEach((m, i) => checkPerson(m, `m${i}.`, e));
    const all = [f.leader, ...f.mates].map((x) => x.email.trim().toLowerCase()).filter(Boolean);
    if (new Set(all).size !== all.length) e.mates = "every member needs their own email";
    if (f.why.trim().length < 30) e.why = "a few more words (30+ characters)";
  }
  if (!f.consent) e.consent = "we need your ok to register you";
  return e;
}

export default function ParticipantForm({ initialTrack = "ideathon" }) {
  const router = useRouter();
  const [f, setF] = useState(() => initial(TRACKS[initialTrack] ? initialTrack : "ideathon"));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | signing | error
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const passRef = useRef(null);
  const track = TRACKS[f.track];
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v?.target ? v.target.value : v }));
  const setMate = (i) => (v) => setF((p) => ({ ...p, mates: p.mates.map((m, j) => (j === i ? v : m)) }));

  // the pass on the side re-prints itself when you switch tracks
  useGSAP(
    () => {
      if (prefersReducedMotion() || !passRef.current) return;
      gsap.fromTo(passRef.current, { rotation: -6, y: -20, scale: 0.96 }, { rotation: 0, y: 0, scale: 1, duration: 0.6, ease: "back.out(2.2)" });
    },
    { dependencies: [f.track] },
  );

  const pick = (id) => {
    setF((p) => ({ ...p, track: id }));
    window.history.replaceState(null, "", `${BASE}/register?track=${id}`);
  };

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
    setResult(null);
    setStatus("signing");
    try {
      const data = await postJSON("/api/eunoia-2nd", {
        kind: "participant",
        track: f.track,
        team_name: track.team ? f.teamName.trim() : null,
        ...personPayload(f.leader),
        members: track.team ? f.mates.map(personPayload) : [],
        motivation: f.why.trim(),
        discovery: f.discovery,
        privacy_consent: f.consent,
        news_opt_in: f.news,
        website: f.website,
      });
      setResult(data.reference ?? "");
    } catch (err) {
      setMessage(err.message);
      setStatus("error");
    }
  }

  const finish = () => {
    const q = new URLSearchParams({ track: f.track, ...(result ? { ref: result } : {}) });
    router.push(`${BASE}/register/done?${q}`);
  };

  const aside = (
    <>
      <div className="eun-pass" ref={passRef}>
        <div className="eun-pass__top">
          <div className="eun-pass__kicker">YOUR TICKET</div>
          <div className="eun-pass__title">{track.title.toUpperCase()}</div>
          <dl>
            <dt>Date</dt><dd>Sat. 12 Dec 2026</dd>
            <dt>Time</dt><dd>{f.track === "run" ? "10:00 → 11:30" : "14:00 → 18:30"}</dd>
            <dt>Place</dt><dd>{EVENT.place}, Sidi Abdellah</dd>
            <dt>{track.team ? "Team" : "Format"}</dt><dd>{track.team ? (f.teamName.trim() || "4 members") : "solo + picnic"}</dd>
            <dt>Seats</dt><dd>{track.seats}</dd>
          </dl>
        </div>
        <div className="eun-pass__bottom">
          <span className="eun-barcode" aria-hidden="true" />
          <span className="eun-pass__code">EUN-{f.track.slice(0, 3).toUpperCase()}</span>
        </div>
      </div>
      <div className="eun-sticky eun-sticky--tape" data-c="cream" style={{ rotate: "-2deg" }}>
        <b>NEXT STEPS</b>
        <ol>
          <li>We check your registration.</li>
          <li>You get a confirmation email.</li>
          <li>See you on 12 December at 08:30.</li>
        </ol>
      </div>
    </>
  );

  let n = 0;
  const next = () => String(++n);

  return (
    <FormPage
      kicker="registrations are open"
      title="SAVE YOUR SEAT"
      rose={[10, 11, 12, 13]}
      intro={`${EVENT.date} at ${EVENT.place}. Pick a ticket and fill in the form.`}
      aside={aside}
    >
      <form onSubmit={onSubmit} noValidate>
        <input className="eun-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} name="website" />

        <Step n={next()} title="PICK YOUR TICKET" hint="The two challenges are for teams of 4. The Run is solo.">
          <div className="eun-tickets" role="radiogroup" aria-label="Track">
            {Object.values(TRACKS).map((t) => {
              const on = f.track === t.id;
              return (
                <button key={t.id} type="button" role="radio" aria-checked={on} className={`eun-pick${on ? " is-on" : ""}`} onClick={() => pick(t.id)}>
                  <span className="eun-pick__punch" aria-hidden="true" />
                  <span className="eun-pick__badge">{t.badge.toUpperCase()}</span>
                  <span className="eun-pick__title">{t.title.toUpperCase()}</span>
                  <span className="eun-pick__meta">{t.meta}</span>
                </button>
              );
            })}
          </div>
        </Step>

        {track.team && (
          <Step n={next()} title="TEAM NAME">
            <div className="eun-fields">
              <Field label="Team name" required error={errors.teamName} full>
                <input className="eun-input" value={f.teamName} onChange={set("teamName")} placeholder={f.track === "ideathon" ? "e.g. The Stone Thinkers" : "e.g. The Deal Makers"} maxLength={60} />
              </Field>
            </div>
          </Step>
        )}

        <Step n={next()} title={track.team ? "TEAM LEADER" : "ABOUT YOU"} hint={track.team ? "The leader is our contact for the whole team." : undefined}>
          <div className="eun-member">
            <span className="eun-member__tag eun-member__tag--lead">{track.team ? "MEMBER 1 · LEADER" : "RUNNER"}</span>
            <PersonFields value={f.leader} onChange={set("leader")} errors={errors} prefix="l." autofill />
          </div>
        </Step>

        {track.team && (
          <Step n={next()} title="THE OTHER 3 MEMBERS" hint="Same details for each member.">
            {f.mates.map((m, i) => (
              <div className="eun-member" key={i}>
                <span className="eun-member__tag">MEMBER {i + 2}</span>
                <PersonFields value={m} onChange={setMate(i)} errors={errors} prefix={`m${i}.`} namePlaceholder="full name" />
              </div>
            ))}
            {errors.mates && <span className="eun-field__err" style={{ display: "block", marginTop: 12 }}>{errors.mates}</span>}
          </Step>
        )}

        <Step n={next()} title={track.team ? "TEAM MOTIVATION" : "LAST BIT"}>
          <div className="eun-fields">
            <Field label={track.why} required={track.team} error={errors.why} full>
              <textarea className="eun-input" value={f.why} onChange={set("why")} maxLength={1200} placeholder={track.team ? "One answer for the whole team." : "Optional"} />
            </Field>
            <Field label="How did you hear about EUNOIA?">
              <select className="eun-input" value={f.discovery} onChange={set("discovery")}>
                <option value="">choose…</option>
                {DISCOVERY.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: "grid", gap: 14, marginTop: 24 }}>
            <Checkbox checked={f.consent} onChange={set("consent")}>
              {track.team ? "Our team agrees" : "I agree"} to the event rules and to Skill&amp;Tell using these details to organise EUNOIA. <span style={{ color: "var(--berry)" }}>*</span>
            </Checkbox>
            {errors.consent && <span className="eun-field__err">{errors.consent}</span>}
          </div>
        </Step>

        {status === "error" && message && <div className="eun-alert" role="alert">{message}</div>}

        <div className="eun-submit">
          <Ticket type="submit" stub="✍" disabled={status === "signing"}>
            Sign &amp; send
          </Ticket>
        </div>
      </form>

      {status === "signing" && (
        <Signing
          name={f.leader.fullName.trim() || "EUNOIA"}
          label={track.team ? `signed for ${f.teamName.trim() || "the team"}` : "signed by the runner"}
          ready={result !== null}
          onDone={finish}
        />
      )}
    </FormPage>
  );
}
