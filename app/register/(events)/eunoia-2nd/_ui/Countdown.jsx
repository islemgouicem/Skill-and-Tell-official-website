"use client";
import { useEffect, useState } from "react";
import { EVENT } from "./content";

const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

function left() {
  const ms = new Date(EVENT.dateISO).getTime() - Date.now();
  if (ms <= 0) return null;
  const m = Math.floor(ms / 60000);
  return { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60), m: m % 60 };
}

/** Days / hours / minutes to the doors opening. "stamp" = big days, small hours + minutes underneath. */
export default function Countdown({ variant }) {
  const [t, setT] = useState(undefined);
  useEffect(() => {
    const update = () => setT(left());
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  if (t === null) return <div className="eun-count__today">TODAY ✦</div>;
  const v = t ?? { d: 0, h: 0, m: 0 };
  const label = t ? `${v.d} days, ${v.h} hours and ${v.m} minutes to go` : "countdown";

  if (variant === "stamp") {
    return (
      <div className="eun-scount" role="timer" aria-label={label}>
        <b>{t ? pad(v.d) : "--"}</b>
        <small>DAYS</small>
        <div className="eun-scount__row">
          <span><em>{t ? pad(v.h) : "--"}</em>HRS</span>
          <span><em>{t ? pad(v.m) : "--"}</em>MIN</span>
        </div>
      </div>
    );
  }
  return (
    <div className="eun-count" role="timer" aria-label={label}>
      <b>{pad(v.d)}</b>
      <b>{pad(v.h)}</b>
      <b>{pad(v.m)}</b>
      <small>DAYS</small>
      <small>HRS</small>
      <small>MIN</small>
    </div>
  );
}
