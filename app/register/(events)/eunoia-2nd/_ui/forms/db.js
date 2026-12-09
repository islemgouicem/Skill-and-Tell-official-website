import { supabase } from "@/lib/services/supabase";
import { announceClosed, isClosed, syncClock } from "../closing";

const CLOSED = "Registrations for this form are closed.";

/**
 * EUNOIA 2nd edition: forms write straight to Supabase with the public (anon) key,
 * like the other registration forms. The anon key can only INSERT the form columns;
 * the database re-checks every value (see supabase/migrations/2026112*_eunoia2_*.sql
 * and 20261209_eunoia2_student_id_fix.sql).
 */

const TABLES = {
  participant: { table: "eunoia2_registrations", prefix: "IDEA", dup: "This email is already registered." },
  visitor: { table: "eunoia2_visitors", prefix: "VIS", dup: "This email is already registered." },
  organizer: { table: "eunoia2_organizers", prefix: "CREW", dup: "You have already applied as an organiser with this email or student ID." },
};

const GENERIC = "We could not save your form right now. Please try again in a moment.";

function reference(prefix) {
  const b = new Uint8Array(3);
  crypto.getRandomValues(b);
  return `${prefix}-${Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

function messageFor(error, kind) {
  const code = error?.code;
  const m = (error?.message ?? "") + " " + (error?.details ?? "");
  if (code === "P0001" && /eunoia2_closed/.test(m)) return CLOSED;
  if (code === "P0001" && /rate_limited/.test(m)) return "Lots of people are registering right now. Please try again in a minute.";
  if (code === "23505") {
    if (/inside the team/i.test(m)) return "Each member needs their own email and student ID.";
    if (kind === "organizer") return TABLES.organizer.dup;
    if (/student/i.test(m)) return "This student ID is already registered.";
    if (/email/i.test(m)) return "This email is already registered.";
    if (/team/i.test(m)) return "A team with this name is already registered.";
    return TABLES[kind].dup;
  }
  if (code === "23514") {
    if (/student/i.test(m)) return "Your student ID should contain letters and numbers only (up to 20 characters).";
    return "Some details are not valid. Please review the form.";
  }
  if (!code && /fetch|network/i.test(m)) return "The connection dropped. Check your network and try again.";
  return GENERIC;
}

/** Inserts one form. Returns the reference; throws an Error with a friendly message. */
export async function saveForm(kind, row) {
  const cfg = TABLES[kind];
  if (!cfg) throw new Error(GENERIC);
  await syncClock();
  if (isClosed(kind)) {
    announceClosed(kind);
    throw new Error(CLOSED);
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = reference(cfg.prefix);
    let error;
    try {
      ({ error } = await supabase.from(cfg.table).insert({ ...row, reference: ref }));
    } catch (e) {
      error = { message: String(e?.message ?? e) };
    }
    if (!error) return ref;
    if (error.code === "23505" && /reference/i.test(error.message ?? "")) continue; // random ref collided, retry
    if (error.code === "P0001" && /eunoia2_closed/.test(error.message ?? "")) {
      announceClosed(kind);
      throw new Error(CLOSED);
    }
    console.error(`[eunoia-2nd] ${kind} insert failed`, error.code, error.message, error.details, error.hint);
    throw new Error(messageFor(error, kind));
  }
  throw new Error(GENERIC);
}
