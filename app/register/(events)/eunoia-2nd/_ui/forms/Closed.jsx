"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BASE, EVENT } from "../content";
import { CLOSED_EVENT, isClosed, syncClock } from "../closing";
import Ticket from "../Ticket";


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
  return createPortal(
    <div className="eun-sign" role="alertdialog" aria-modal="true" aria-labelledby="eun-closed-title">
      <div className="eun-sign__sheet eun-lined">
        <span className="eun-kicker">EUNOIA 2ND EDITION</span>
        <div className="eun-sign__title" id="eun-closed-title" style={{ marginTop: ".6rem" }}>REGISTRATIONS ARE CLOSED</div>
        <p style={{ marginTop: "1.2rem", lineHeight: 1.6, fontWeight: 600 }}>Thank you for your interest in EUNOIA! Registrations for this edition are now closed. We hope to see you at the next edition.</p>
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
