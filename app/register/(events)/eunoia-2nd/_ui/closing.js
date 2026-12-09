/**
 * EUNOIA 2nd edition: when each registration form closes (Algeria time, UTC+01:00).
 * The database enforces the same times (supabase/migrations/20261209_eunoia2_student_id_fix.sql),
 * so a late submission is refused even from a page left open.
 */
export const CLOSES_AT = {
  organizer: "2026-12-10T00:00:00+01:00", // tonight, midnight
  participant: "2026-12-10T18:00:00+01:00",
  visitor: "2026-12-10T18:00:00+01:00",
};

export const CLOSED_EVENT = "eun:closed";

/* Server clock offset, so a phone with a wrong clock doesn't close (or keep open) the form. */
let offset = 0;
let synced = null;
export function syncClock() {
  if (typeof window === "undefined") return Promise.resolve();
  synced ??= fetch(window.location.pathname, { method: "HEAD", cache: "no-store" })
    .then((r) => {
      const server = Date.parse(r.headers.get("date") ?? "");
      if (!Number.isNaN(server)) offset = server - Date.now();
    })
    .catch(() => {});
  return synced;
}

export const now = () => Date.now() + offset;
export const isClosed = (kind) => now() >= Date.parse(CLOSES_AT[kind]);

/** Tells the open form that registrations are closed (shows the popup). */
export function announceClosed(kind) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(CLOSED_EVENT, { detail: kind }));
}
