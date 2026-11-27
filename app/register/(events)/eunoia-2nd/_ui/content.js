/**
 * EUNOIA 2nd edition: every word and number on the site lives here, so the
 * copy can be edited without touching the layout. Figures come from the
 * 2nd-edition sponsoring document.
 */

export const BASE = "/register/eunoia-2nd";

export const EVENT = {
  name: "EUNOIA",
  edition: "2nd edition",
  date: "12 December 2026",
  dateShort: "12.12.2026",
  dateISO: "2026-12-12T08:30:00+01:00",
  doors: "08:30",
  place: "ENSIA",
  city: "Sidi Abdellah, Algiers",
  email: "skill.and.tell@ensia.edu.dz",
  site: "skillntell.com",
  instagram: "https://www.instagram.com/skillntell.club",
  linkedin: "https://www.linkedin.com/company/skill-tell-club/",
  phone: "+213 799 83 89 54",
  phoneHref: "tel:+213799838954",
  tagline: "Between technology & human nature",
};

/* The navbar is a set of notebook index tabs: one per chapter of the page. */
export const CHAPTERS = [
  { id: "about", n: "01", label: "About", short: "About", color: "pink" },
  { id: "programme", n: "02", label: "Programme", short: "Events", color: "cyan" },
  { id: "agenda", n: "03", label: "Agenda", short: "Agenda", color: "cream" },
  { id: "prizes", n: "04", label: "Prizes", short: "Prizes", color: "navy" },
  { id: "memories", n: "05", label: "Season 1", short: "S.1", color: "peri" },
  { id: "crew", n: "06", label: "Crew", short: "Crew", color: "rose" },
  { id: "sponsors", n: "07", label: "Sponsors", short: "Spons.", color: "cream" },
  { id: "faq", n: "08", label: "FAQ", short: "FAQ", color: "sky" },
];

export const STATS = [
  { value: "301", label: "people on campus" },
  { value: "68", label: "participants" },
  { value: "132", label: "exhibitors" },
  { value: "81", label: "organisers" },
  { value: "20", label: "jury members" },
];

export const VILLAGE = [
  { icon: "🌍", name: "The World Corner", line: "cultures without borders" },
  { icon: "🎨", name: "The Art of Being Human", line: "paintings, live drawing" },
  { icon: "🧶", name: "Made by Hand", line: "crafts & live demos" },
  { icon: "🎶", name: "Stories, Words & Music", line: "poetry, acoustic sets" },
  { icon: "🏛️", name: "Student Clubs Showcase", line: "meet every club" },
  { icon: "🎲", name: "The Play Zone", line: "traditional games" },
  { icon: "💭", name: "The Human Question", line: "what would we keep?" },
];

export const AGENDA = [
  { time: "08:30", end: "09:00", title: "Opening ceremony", desc: "Welcome and the story behind EUNOIA.", tag: "everyone" },
  { time: "09:00", end: "18:00", title: "Cultural Village", desc: "Seven corners open all day.", tag: "everyone" },
  { time: "10:00", end: "11:30", title: "EUNOIA Run + picnic", desc: "A run around campus, then a picnic.", tag: "runners" },
  { time: "12:00", end: "14:00", title: "Lunch break", desc: "Eat, meet the teams, visit the village.", tag: "everyone" },
  { time: "14:00", end: "17:00", title: "Ideathon & Business Challenge", desc: "Three hours, no internet.", tag: "teams", highlight: true },
  { time: "17:00", end: "18:30", title: "Pitches & jury", desc: "Teams present to the jury.", tag: "teams" },
  { time: "18:30", end: "19:30", title: "Closing & live music", desc: "Winners announced, then music.", tag: "everyone" },
];

export const PRIZES = [
  { track: "Ideathon", rank: "1st place", amount: "40,000", each: "10,000 DA each", extra: "+ an incubation opportunity for the project", stub: "GOLD", tone: "cream" },
  { track: "Ideathon", rank: "2nd place", amount: "32,000", each: "8,000 DA each", extra: "for the runner-up team", stub: "SILVER", tone: "pink" },
  { track: "Business Challenge", rank: "Winner", amount: "24,000", each: "6,000 DA each", extra: "for the winning team", stub: "CHAMP", tone: "sky" },
];

export const SCHOOLS = ["ENSIA", "ESI Alger", "ESI SBA", "USTHB Bab Ezzouar", "ENP"];

export const CREW_TEAMS = [
  "Logistics",
  "Hospitality",
  "Cultural Village",
  "Media & Design",
  "Relex & Sponsoring",
  "Registration desk",
  "Challenges & Jury",
  "Run & Picnic",
];

export const FAQ = [
  { q: "When and where is EUNOIA?", a: "Saturday 12 December 2026, at ENSIA, Sidi Abdellah, Algiers. Doors open at 08:30 and the day ends with live music at 19:30." },
  { q: "Who can take part?", a: "Students who want to create, compete or simply explore. Challenges are played in teams, while the Cultural Village is open to every attendee." },
  { q: "How do the teams work?", a: "Both challenges are played in teams of 4: 10 teams for the Ideathon and 7 for the Business Challenge. The captain registers the whole team in one form." },
  { q: "Do I need a laptop for the Ideathon?", a: "No! Inspired by Dr. Stone, the Ideathon is fully offline: no internet, just your team, a messy textbook and your brains." },
  { q: "Can I do the Run and a challenge?", a: "Yes. The EUNOIA Run is in the morning (10:00 to 11:30) and the challenges start at 14:00, so you can do both." },
  { q: "How can my company support EUNOIA?", a: "We would love that. Write to skill.and.tell@ensia.edu.dz and ask for the sponsoring document, we’ll build a package together." },
];

/* Registration tracks. `team` decides whether the form asks for teammates. */
export const TRACKS = {
  ideathon: {
    id: "ideathon",
    title: "The Ideathon",
    short: "Ideathon",
    badge: "main event",
    meta: "Teams of 4 · offline · 14:00 → 18:30",
    team: true,
    seats: "10 teams",
    why: "Why does your team want to join the Ideathon?",
  },
  business: {
    id: "business",
    title: "Business Challenge",
    short: "Business",
    badge: "challenge",
    meta: "Teams of 4 · fast-paced · 14:00 → 18:30",
    team: true,
    seats: "7 teams",
    why: "Why does your team want to join the Business Challenge?",
  },
  run: {
    id: "run",
    title: "The EUNOIA Run",
    short: "Run",
    badge: "for everyone",
    meta: "Solo · morning run + picnic · 10:00",
    team: false,
    seats: "open",
    why: "Anything we should know before the run?",
  },
};

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Master / PhD", "Other"];
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
export const DISCOVERY = ["Instagram", "LinkedIn", "A friend", "My club", "At school", "Other"];

/*
 * Sponsors & partners. Add as many as you get: the board adapts from 1 to many.
 *   tier: "main" = big sticker in the first row, anything else = normal size.
 *   logo: a key of IMG in assets.js (import the logo file there first).
 *   url:  optional link to their website.
 *   role: optional label under the logo (e.g. "Main sponsor", "Media partner"); the name is used if empty.
 * The Skill&Tell logo is only a placeholder until the real sponsors are known.
 */
export const SPONSORS = [
  { name: "Skill&Tell Scientific Club", logo: "sntLogo", url: "https://skillntell.com", tier: "main", role: " " },
];
