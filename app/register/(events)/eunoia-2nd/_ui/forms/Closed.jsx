"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BASE, EVENT } from "../content";
import { CLOSED_EVENT, isClosed, syncClock } from "../closing";
import Ticket from "../Ticket";

const TEXT = {
  organizer: { title: "ORGANISER APPLICATIONS ARE CLOSED", line: "Applications to join the EUNOIA crew closed at midnight on 10 December. Thank you to everyone who applied!" },
  participant: { title: "IDEATHON REGISTRATIONS ARE CLOSED", line: "Team registrations for the Ideathon closed on 10 December at 18:00. See you on 12 December!" },
  visitor: { title: "VISITOR REGISTRATIONS ARE CLOSED", line: "Visitor registrations closed on 10 December at 18:00. Thank you for your interest in EUNOIA!" },
};

/** Popup shown over the form once its registrations are closed. Checks every second, so it appears on time. */
export default function ClosedGate({ kind }) {
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = () => alive && isClosed(kind) && setClosed(true);
    check();
    syncClock().then(check);
    const timer = setInterval(check, 1000);
    const onClosed = (e) => e.detail === kind && setClosed(true);
    window.addEventListener(CLOSED_EVENT, onClosed);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener(CLOSED_EVENT, onClosed);
    };
  }, [kind]);

  useEffect(() => {
    if (!closed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [closed]);

  if (!closed) return null;
  const t = TEXT[kind];
  return createPortal(
    <div className="eun-sign" role="alertdialog" aria-modal="true" aria-labelledby="eun-closed-title">
      <div className="eun-sign__sheet eun-lined">
        <span className="eun-kicker">EUNOIA 2ND EDITION</span>
        <div className="eun-sign__title" id="eun-closed-title" style={{ marginTop: ".6rem" }}>{t.title}</div>
        <p style={{ marginTop: "1.2rem", lineHeight: 1.6, fontWeight: 600 }}>{t.line}</p>
        <p style={{ marginTop: ".6rem", lineHeight: 1.6 }}>
          Questions? <a href={`mailto:${EVENT.email}`} style={{ textDecoration: "underline" }}>{EVENT.email}</a>
        </p>
        <div style={{ marginTop: "1.6rem" }}>
          <Ticket href={BASE} stub="✦">Back to EUNOIA</Ticket>
        </div>
      </div>
    </div>,
    document.querySelector(".eun2") ?? document.body,
  );
}
