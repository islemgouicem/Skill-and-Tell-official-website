import { supabase } from "@/lib/services/supabase";
import { randomBytes } from "node:crypto";

/**
 * EUNOIA 2nd edition: one endpoint for the three forms.
 *   kind = "participant" → public.eunoia2_registrations (Ideathon team: leader + 3 members, one challenge)
 *   kind = "visitor"     → public.eunoia2_visitors
 *   kind = "organizer"   → public.eunoia2_organizers
 *
 * Uses the site's shared Supabase connection (lib/services/supabase.js, the
 * VITE_ keys already set on Vercel). The anon key can only INSERT into these
 * tables; reading is limited to HR admins (see the migration). This route
 * validates every field first and returns friendly messages.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 16_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^\+?[0-9\s().-]{9,20}$/;
const STUDENT_ID = /^[A-Z0-9]{1,20}$/; // must match the database check (20261209 migration)
const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Master / PhD", "Other"];
const CHALLENGES = ["off_the_grid", "open_canvas"];
const INTERESTS = ["village", "activities", "trainings", "pitches"];
const ORGANIZER_TEAMS = ["Logistics", "Media"];
const AVAIL = ["prep", "setup", "day"];

const MESSAGES = {
  invalid_payload: "Some details are not valid. Please review the form.",
  invalid_student_id: "Your student ID should contain letters and numbers only (up to 20 characters).",
  duplicate_email: "This email is already registered.",
  duplicate_team: "A team with this name is already registered.",
  duplicate_student_id: "This student ID is already registered.",
  duplicate_organizer: "You have already applied as an organiser with this email or student ID.",
  server_error: "We could not save your form right now. Please try again in a moment.",
  too_fast: "That was very fast! Please check your details and send the form again.",
  rate_limited: "Lots of people are registering right now. Please try again in a minute.",
  duplicate_in_team: "Each member needs their own email and student ID.",
};

const text = (v, max) => String(v ?? "").trim().slice(0, max);
const fail = (code, status = 400) => Response.json({ ok: false, code, message: MESSAGES[code] ?? MESSAGES.server_error }, { status });
const reference = (prefix) => `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;
const pickList = (v, allowed) => (Array.isArray(v) ? [...new Set(v.filter((x) => allowed.includes(x)))] : []);

/** Identity fields, the same for every person in every form. */
function person(body) {
  if (!body || typeof body !== "object") return null;
  const p = {
    full_name: text(body.full_name, 100),
    email: text(body.email, 160).toLowerCase(),
    phone: text(body.phone, 24),
    school: text(body.school, 120),
    year_of_study: text(body.year_of_study, 20),
    student_id: text(body.student_id, 40).replace(/\s+/g, "").toUpperCase(),
  };
  if (p.full_name.length < 3 || !EMAIL.test(p.email) || !PHONE.test(p.phone) || p.school.length < 2) return null;
  if (!YEARS.includes(p.year_of_study)) return null;
  return p;
}

/** Turns a database refusal into the right friendly message (null = unknown case). */
function known(error, fallback) {
  if (error?.code === "P0001" && /rate_limited/.test(error.message ?? "")) return fail("rate_limited", 429);
  if (error?.code === "23514") {
    // a CHECK constraint refused a value the API let through: log it so the mismatch is visible
    console.error("[eunoia-2nd] check constraint refused a row", error.message, error.details);
    return /student/i.test(error.message ?? "") ? fail("invalid_student_id") : fail("invalid_payload");
  }
  if (error?.code !== "23505") return null;
  const m = error.message ?? "";
  if (/inside the team/i.test(m)) return fail("duplicate_in_team", 409);
  if (fallback === "duplicate_organizer") return fail(fallback, 409);
  if (/student/i.test(m)) return fail("duplicate_student_id", 409);
  if (/email/i.test(m)) return fail("duplicate_email", 409);
  if (/team/i.test(m)) return fail("duplicate_team", 409);
  return fail(fallback, 409);
}

/* Best-effort per-IP limit (per server instance). The database also caps new rows per minute. */
const HITS = new Map();
function tooMany(request) {
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "?";
  const now = Date.now();
  const list = (HITS.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  if (HITS.size > 5000) HITS.clear();
  HITS.set(ip, list);
  return list.length > 20; // 20 submissions per 10 minutes per IP (campus Wi-Fi shares one IP)
}

/** Inserts with a fresh reference; retries once if that random reference already exists. */
async function insert(table, row, prefix, dupCode, logName) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const data = { ...row, reference: reference(prefix) };
    const { error } = await supabase.from(table).insert(data);
    if (!error) return Response.json({ ok: true, reference: data.reference });
    if (error.code === "23505" && /reference/i.test(error.message ?? "")) continue;
    const res = known(error, dupCode);
    if (res) return res;
    console.error(`[eunoia-2nd] ${logName} insert failed`, error.code, error.message, error.details, error.hint);
    return fail("server_error", 500);
  }
  return fail("server_error", 500);
}

export async function POST(request) {
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return fail("invalid_payload", 415);
  if (tooMany(request)) return fail("rate_limited", 429);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail("invalid_payload", 413);
    body = JSON.parse(raw);
  } catch {
    return fail("invalid_payload");
  }
  if (!body || typeof body !== "object") return fail("invalid_payload");

  // anti-spam without hidden fields: bots post instantly, people need at least a few seconds
  // to fill the form (autofill included). A real error is returned, never a fake success.
  if (typeof body.elapsed_ms !== "number" || body.elapsed_ms < 3000) return fail("too_fast", 429);
  if (body.privacy_consent !== true) return fail("invalid_payload");

  const kind = body.kind;
  if (!["participant", "visitor", "organizer"].includes(kind)) return fail("invalid_payload");

  const p = person(body);
  if (!p) return fail("invalid_payload");
  if (!STUDENT_ID.test(p.student_id)) return fail("invalid_student_id");

  if (kind === "participant") {
    const challenge = text(body.challenge, 20);
    const motivation = text(body.motivation, 1200);
    const teamName = text(body.team_name, 60);
    if (!CHALLENGES.includes(challenge) || motivation.length < 30 || teamName.length < 2) return fail("invalid_payload");
    if (!Array.isArray(body.members) || body.members.length !== 3) return fail("invalid_payload");
    const members = body.members.map(person);
    if (members.some((m) => !m)) return fail("invalid_payload");
    if (members.some((m) => !STUDENT_ID.test(m.student_id))) return fail("invalid_student_id");
    const emails = [p.email, ...members.map((m) => m.email)];
    const ids = [p.student_id, ...members.map((m) => m.student_id)];
    if (new Set(emails).size !== 4 || new Set(ids).size !== 4) return fail("invalid_payload");
    return insert(
      "eunoia2_registrations",
      {
        track: "ideathon",
        team_name: teamName,
        members,
        challenge,
        ...p,
        motivation,
        discovery: text(body.discovery, 40) || null,
        visitor_fallback: body.visitor_fallback === true,
      },
      "IDEA",
      "duplicate_email",
      "participant",
    );
  }

  if (kind === "visitor") {
    return insert(
      "eunoia2_visitors",
      {
        ...p,
        interests: pickList(body.interests, INTERESTS),
        discovery: text(body.discovery, 40) || null,
      },
      "VIS",
      "duplicate_email",
      "visitor",
    );
  }

  // organizer
  const team = text(body.team, 40);
  const availability = pickList(body.availability, AVAIL);
  const motivation = text(body.motivation, 1200);
  if (!ORGANIZER_TEAMS.includes(team) || !availability.length || motivation.length < 30) return fail("invalid_payload");
  return insert(
    "eunoia2_organizers",
    {
      ...p,
      teams: [team],
      availability,
      experience: text(body.experience, 1200) || null,
      motivation,
      briefing: body.briefing === true,
    },
    "CREW",
    "duplicate_organizer",
    "organizer",
  );
}
