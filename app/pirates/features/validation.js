import { PIRATE_INTERESTS, PIRATE_SKILLS } from "@/data/skillntell/pirates";

export const EMPTY_APPLICATION = {
  fullName: "",
  email: "",
  phone: "",
  year: null,
  field: "",
  interests: [],
  otherInterest: "",
  hasCompeted: null, // true | false
  pastCompetitions: "",
  pastResults: "",
  pastRole: "",
  skills: {}, // { programming: 1..5, ... }
  github: "",
  linkedin: "",
  portfolio: "",
  profiles: "",
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
export const cleanPhone = (v) => v.replace(/[\s.\-()]/g, "");
const PHONE_RE = /^\+?\d{9,15}$/;
const len = (v) => v.trim().length;

// Proof links: optional, but must be real links of the right site when given.
const PROOF_RULES = {
  github: { re: /^https:\/\/(www\.)?github\.com\/.+/i, msg: "Use your GitHub link, e.g. https://github.com/username" },
  linkedin: { re: /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/.+/i, msg: "Use your LinkedIn link, e.g. https://www.linkedin.com/in/username" },
  portfolio: { re: /^https?:\/\/[^\s]+\.[^\s]+$/i, msg: "Enter a full link starting with https://" },
};

/** Adds https:// when someone pastes "github.com/me". */
export const normalizeUrl = (v) => {
  const t = v.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t.replace(/^http:\/\//i, "https://") : `https://${t}`;
};

export function validateStep(step, d) {
  const e = {};
  if (step === 0) {
    if (len(d.fullName) < 3) e.fullName = "Enter your full name";
    else if (len(d.fullName) > 100) e.fullName = "Keep it under 100 characters";
    if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter a valid email address";
    if (!PHONE_RE.test(cleanPhone(d.phone))) e.phone = "Enter a valid phone number, e.g. 0555 12 34 56";
    if (!d.year) e.year = "Pick your year of study";
    if (len(d.field) < 2) e.field = "Enter your field or major";
  }
  if (step === 1) {
    if (d.interests.length === 0) e.interests = "Pick at least one type of competition";
    if (d.interests.includes("Other") && len(d.otherInterest) < 2) e.otherInterest = "Tell us which other competitions";
  }
  if (step === 2) {
    if (d.hasCompeted === null) e.hasCompeted = "Choose Yes or No";
    if (d.hasCompeted) {
      if (len(d.pastCompetitions) < 2) e.pastCompetitions = "Tell us which competitions";
      if (len(d.pastResults) < 1) e.pastResults = "Tell us your results (ranking, finalist, or just “participated”)";
      if (len(d.pastRole) < 2) e.pastRole = "Tell us your role in the team";
    }
  }
  if (step === 3) {
    const missing = PIRATE_SKILLS.filter((s) => !d.skills[s.key]);
    if (missing.length) e.skills = `Rate every skill (${missing.length} left)`;
    missing.forEach((s) => (e[`skill_${s.key}`] = true));
  }
  if (step === 4) {
    for (const [k, rule] of Object.entries(PROOF_RULES)) {
      const v = d[k].trim();
      if (v && !rule.re.test(normalizeUrl(v))) e[k] = rule.msg;
    }
    if (d.profiles.length > 1500) e.profiles = "Keep it under 1500 characters";
  }
  return e;
}

/** Shapes the form state into the database row (see the SQL migration). */
export function toRow(d) {
  const t = (v) => v.trim();
  const opt = (v) => (t(v) ? t(v) : null);
  const row = {
    full_name: t(d.fullName).replace(/\s+/g, " "),
    email: t(d.email).toLowerCase(),
    phone: cleanPhone(d.phone),
    year_of_study: d.year,
    field_of_study: t(d.field),
    interests: PIRATE_INTERESTS.filter((i) => d.interests.includes(i)),
    other_interest: d.interests.includes("Other") ? t(d.otherInterest) : null,
    has_competed: d.hasCompeted,
    past_competitions: d.hasCompeted ? t(d.pastCompetitions) : null,
    past_results: d.hasCompeted ? t(d.pastResults) : null,
    past_role: d.hasCompeted ? t(d.pastRole) : null,
    github_url: opt(d.github) && normalizeUrl(d.github),
    linkedin_url: opt(d.linkedin) && normalizeUrl(d.linkedin),
    portfolio_url: opt(d.portfolio) && normalizeUrl(d.portfolio),
    competition_profiles: opt(d.profiles),
  };
  PIRATE_SKILLS.forEach((s) => (row[`skill_${s.key}`] = d.skills[s.key]));
  return row;
}
