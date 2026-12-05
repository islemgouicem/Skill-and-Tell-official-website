"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BASE, DISCOVERY, EVENT, VISITOR_INTERESTS } from "../content";
import Ticket from "../Ticket";
import { Checkbox, Field, FormPage, PersonFields, Signing, Step, checkPerson, emptyPerson, personPayload, postJSON } from "./kit";

function validate(f) {
  const e = {};
  checkPerson(f.me, "me.", e);
  if (!f.consent) e.consent = "we need your ok to register you";
  return e;
}

/** Visitor registration: stands, activities, trainings, pitches. No selection. */
export default function VisitorForm() {
  const router = useRouter();
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const [f, setF] = useState({ me: emptyPerson(), interests: [], discovery: "", consent: false });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v?.target ? v.target.value : v }));
  const toggle = (id) => setF((p) => ({ ...p, interests: p.interests.includes(id) ? p.interests.filter((x) => x !== id) : [...p.interests, id] }));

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
        kind: "visitor",
        ...personPayload(f.me),
        interests: f.interests,
        discovery: f.discovery,
        privacy_consent: f.consent,
        elapsed_ms: Date.now() - openedAt.current,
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
          <div className="eun-pass__kicker">YOUR PASS</div>
          <div className="eun-pass__title">VISITOR</div>
          <dl>
            <dt>Date</dt><dd>Sat. 12 Dec 2026</dd>
            <dt>Opening</dt><dd>{EVENT.doors}</dd>
            <dt>Place</dt><dd>{EVENT.venue}</dd>
            <dt>Entry</dt><dd>student ID</dd>
          </dl>
        </div>
        <div className="eun-pass__bottom">
          <span className="eun-barcode" aria-hidden="true" />
          <span className="eun-pass__code">EUN-VISIT</span>
        </div>
      </div>
      <div className="eun-sticky eun-sticky--tape" data-c="cyan" style={{ rotate: "-2deg" }}>
        <b>OPEN TO YOU</b>
        <ol>
          <li>The Cultural Village stands, from 09:30.</li>
          <li>Runs, ping pong and the picnic.</li>
          <li>The state-approved trainings.</li>
          <li>The Ideathon pitches, from 16:10.</li>
        </ol>
      </div>
    </>
  );

  return (
    <FormPage
      kicker="come as a visitor"
      title="SEE YOU THERE"
      rose={[8, 9, 10, 11, 12]}
      intro={`Explore the stands, join the activities and attend the trainings, ${EVENT.date}. Takes 2 minutes.`}
      aside={aside}
    >
      <form onSubmit={onSubmit} noValidate>
        <Step n="1" title="ABOUT YOU">
          <PersonFields value={f.me} onChange={set("me")} errors={errors} prefix="me." autofill />
        </Step>

        <Step n="2" title="WHAT BRINGS YOU?" hint="Optional: tick what you would like to do. Everything stays open to you anyway.">
          <div className="eun-chips" role="group" aria-label="Interests">
            {VISITOR_INTERESTS.map((it) => {
              const on = f.interests.includes(it.id);
              return (
                <button key={it.id} type="button" className={`eun-chip${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => toggle(it.id)}>
                  {on ? "✓ " : ""}{it.label}
                </button>
              );
            })}
          </div>
          <div className="eun-fields" style={{ marginTop: 24 }}>
            <Field label="How did you hear about EUNOIA?">
              <select className="eun-input" value={f.discovery} onChange={set("discovery")}>
                <option value="">choose…</option>
                {DISCOVERY.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: "grid", gap: 14, marginTop: 24 }}>
            <Checkbox checked={f.consent} onChange={set("consent")}>
              I agree to the event rules and to Skill&amp;Tell using these details to organise EUNOIA. <span style={{ color: "var(--berry)" }}>*</span>
            </Checkbox>
            {errors.consent && <span className="eun-field__err">{errors.consent}</span>}
          </div>
        </Step>

        {status === "error" && message && <div className="eun-alert" role="alert">{message}</div>}

        <div className="eun-submit">
          <a href={`${BASE}/register`} className="eun-link" style={{ fontSize: "1rem" }}>Want to compete? Join the Ideathon →</a>
          <Ticket type="submit" tone="rose" stub="✍" disabled={status === "signing"}>
            Sign &amp; send
          </Ticket>
        </div>
      </form>

      {status === "signing" && (
        <Signing name={f.me.fullName.trim() || "EUNOIA"} label="signed by our guest" stamp="WELCOME" ready={ready} onDone={() => router.push(`${BASE}/visit/done`)} />
      )}
    </FormPage>
  );
}
