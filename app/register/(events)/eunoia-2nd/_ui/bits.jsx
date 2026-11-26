import Image from "next/image";
import { IMG } from "./assets";

/** "EUNOIA." in chunky outlined letters, each one slightly knocked off-axis. */
export function Wordmark({ text = "EUNOIA", dot = true, className = "", as: Tag = "span", rose = [] }) {
  return (
    <Tag className={`eun-word eun-display eun-outlined ${className}`} aria-label={`${text}${dot ? "." : ""}`}>
      {text.split("").map((l, i) => (
        <span key={i} aria-hidden="true" className={`eun-word__l${rose.includes(i) ? " is-rose" : ""}`} data-l>
          {l === " " ? " " : l}
        </span>
      ))}
      {dot && (
        <span aria-hidden="true" className="eun-word__l eun-word__dot" data-l>
          .
        </span>
      )}
    </Tag>
  );
}

/** Chapter heading: a small "CH. 0n" label, a kicker, then the big outlined title. */
export function Chapter({ n, kicker, children, swoosh, center = false, id }) {
  return (
    <div className="eun-chap" style={center ? { alignItems: "center", textAlign: "center" } : undefined} data-chap>
      <span className="eun-chap__kicker" data-chap-kicker>
        <b>CH. {n}</b>
        <span>{kicker.toUpperCase()}</span>
      </span>
      <h2 id={id} className="eun-chap__title eun-display eun-outlined">
        {children}
        {swoosh && (
          <>
            {" "}
            <span className="eun-swoosh">
              <Image src={IMG.swoosh} alt="" aria-hidden="true" sizes="40vw" data-swoosh />
              {swoosh}
            </span>
          </>
        )}
      </h2>
    </div>
  );
}

/** Four-point sparkle drawn as a crisp vector. */
export function Spark({ color = "#f6bbd6", size = 28, style, className = "", ...rest }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={style} {...rest}>
      <path d="M20 0C21.6 11.5 28.5 18.4 40 20C28.5 21.6 21.6 28.5 20 40C18.4 28.5 11.5 21.6 0 20C11.5 18.4 18.4 11.5 20 0Z" fill={color} />
    </svg>
  );
}

export function Check({ done = true }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      {done && <path d="M6 12.5l4 4 8-10" fill="none" stroke="#e2689a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/**
 * Agenda mark: a pen circle drawn by hand (it overshoots its start a little,
 * like a real loop) with a tick inside. Both paths get drawn on scroll.
 */
export function PenMark({ hl = false }) {
  const ink = hl ? "#c32560" : "#1e3a78";
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="16" fill={hl ? "#f6bbd6" : "#fdfbf6"} />
      <path data-pen-circle d="M30.5 7.8C25.2 4.6 16.8 4.9 11.4 9.6 5.6 14.7 4.9 24.4 9.4 30.6c4.6 6.3 14.1 8.1 20.6 4.3 6.6-3.9 9.1-12.7 5.9-19.5-1.6-3.4-4.2-6-7.6-7.4" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
      <path data-pen-tick d="M14.5 22.6l5.2 5.6 10.4-12.4" fill="none" stroke="#e2689a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
