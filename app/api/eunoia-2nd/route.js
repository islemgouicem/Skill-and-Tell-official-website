import { supabase } from "@/lib/services/supabase";
import { randomBytes } from "node:crypto";

/**
 * EUNOIA 2nd edition: one endpoint for both forms.
 *   kind = "participant" → public.eunoia2_registrations
 *   kind = "organizer"   → public.eunoia2_organizers
 *
 * Uses the site's shared Supabase connection (lib/services/supabase.js, the
 * VITE_ keys already set on Vercel). The anon key can only INSERT into these
 * tables; reading is limited to HR admins (see the migration). This route
 * validates every field first and returns friendly messages.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 24_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^\+?[0-9\s().-]{9,20}$/;
const TRACKS = { ideathon: true, business: true, run: false }; // value = team track
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Master / PhD", "Other"];
const TEAMS = ["Logistics", "Hospitality", "Cultural Village", "Media & Design", "Relex & Sponsoring", "Registration desk", "Challenges & Jury", "Run & Picnic"];
const AVAIL = ["prep", "setup", "day"];

const MESSAGES = {
  invalid_payload: "Some details are not valid. Please review the form.",
  duplicate_email: "This email is already registered for this track.",
  duplicate_team: "A team with this name is already registered.",
  duplicate_organizer: "You have already applied to the crew with this email.",
  server_error: "We could not save your form right now. Please try again in a moment.",
  too_fast: "That was very fast! Please check your details and send the form again.",
};

const text = (v, max) => String(v ?? "").trim().slice(0, max);
const fail = (code, status = 400) => Response.json({ ok: false, code, message: MESSAGES[code] ?? MESSAGES.server_error }, { status });

function person(body) {
  if (!body || typeof body !== "object") return null;
  const p = {
    full_name: text(body.full_name, 100),
    email: text(body.email, 160).toLowerCase(),
    phone: text(body.phone, 24),
    school: text(body.school, 120),
    year_of_study: text(body.year_of_study, 20),
    tshirt_size: text(body.tshirt_size, 4),
  };
  if (p.full_name.length < 3 || !EMAIL.test(p.email) || !PHONE.test(p.phone) || p.school.length < 2) return null;
  if (!YEARS.includes(p.year_of_study) || !SIZES.includes(p.tshirt_size)) return null;
  return p;
}

const reference = (prefix) => `${prefix}-${randomBytes(3).toString("hex").toUpperCase()}`;

export async function POST(request) {
  if (!(request.headers.get("content-type") ?? "").includes("application/json")) return fail("invalid_payload", 415);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail("invalid_payload", 413);
    body = JSON.parse(raw);
  } catch {
    return fail("invalid_payload");
  }

  // anti-spam without hidden fields: bots post instantly, people need at least a few seconds
  // to fill the form (autofill included). A real error is returned, never a fake success.
  if (typeof body.elapsed_ms !== "number" || body.elapsed_ms < 3000) return fail("too_fast", 429);
  if (body.privacy_consent !== true) return fail("invalid_payload");

  const p = person(body);
  if (!p) return fail("invalid_payload");

  if (body.kind === "participant") {
    const track = text(body.track, 20);
    if (!(track in TRACKS)) return fail("invalid_payload");
    const isTeam = TRACKS[track];
    let members = [];
    let teamName = null;
    const motivation = text(body.motivation, 1200);
    if (isTeam) {
      teamName = text(body.team_name, 60);
      if (teamName.length < 2 || motivation.length < 30) return fail("invalid_payload");
      if (!Array.isArray(body.members) || body.members.length !== 3) return fail("invalid_payload");
      members = body.members.map(person);
      if (members.some((m) => !m)) return fail("invalid_payload");
      const emails = [p.email, ...members.map((m) => m.email)];
      if (new Set(emails).size !== emails.length) return fail("invalid_payload");
    }
    const ref = reference(track === "run" ? "RUN" : track === "ideathon" ? "IDEA" : "BIZ");
    const { error } = await supabase.from("eunoia2_registrations").insert({
      reference: ref,
      track,
      team_name: teamName,
      members,
      ...p,
      motivation: motivation || null,
      discovery: text(body.discovery, 40) || null,
    });
    if (error) {
      if (error.code === "23505") return fail(/team/i.test(error.message) ? "duplicate_team" : "duplicate_email", 409);
      console.error("[eunoia-2nd] registration insert failed", error.code, error.message);
      return fail("server_error", 500);
    }
    return Response.json({ ok: true, reference: ref });
  }

  if (body.kind === "organizer") {
    const teams = Array.isArray(body.teams) ? body.teams.filter((t) => TEAMS.includes(t)) : [];
    const availability = Array.isArray(body.availability) ? body.availability.filter((a) => AVAIL.includes(a)) : [];
    const motivation = text(body.motivation, 1200);
    if (teams.length < 1 || teams.length > 3 || !availability.length || motivation.length < 30) return fail("invalid_payload");
    const ref = reference("CREW");
    const { error } = await supabase.from("eunoia2_organizers").insert({
      reference: ref,
      ...p,
      teams,
      availability,
      experience: text(body.experience, 1200) || null,
      motivation,
      briefing: body.briefing === true,
    });
    if (error) {
      if (error.code === "23505") return fail("duplicate_organizer", 409);
      console.error("[eunoia-2nd] organizer insert failed", error.code, error.message);
      return fail("server_error", 500);
    }
    return Response.json({ ok: true, reference: ref });
  }

  return fail("invalid_payload");
}
