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
  dateISO: "2026-12-12T09:00:00+01:00",
  doors: "09:00",
  place: "ENSIA",
  venue: "ENSIA & the Pôle",
  city: "Sidi Abdellah, Algiers",
  email: "skill.and.tell@ensia.edu.dz",
  site: "skillntell.com",
  instagram: "https://www.instagram.com/skillntell.club",
  linkedin: "https://www.linkedin.com/company/skill-tell-club/",
  phone: "+213 799 83 89 54",
  phoneHref: "tel:+213799838954",
  tagline: "Between technology & human nature",
  theme: "Human connections, and what makes us human in an AI-driven world",
};

/* The navbar is a set of notebook index tabs: one per chapter of the page. */
export const CHAPTERS = [
  { id: "about", n: "01", label: "About", short: "About", color: "pink" },
  { id: "programme", n: "02", label: "Programme", short: "Events", color: "cyan" },
  { id: "agenda", n: "03", label: "Agenda", short: "Agenda", color: "cream" },
  { id: "memories", n: "04", label: "Season 1", short: "S.1", color: "peri" },
  { id: "crew", n: "05", label: "Crew", short: "Crew", color: "rose" },
  { id: "sponsors", n: "06", label: "Sponsors", short: "Spons.", color: "cream" },
  { id: "faq", n: "07", label: "FAQ", short: "FAQ", color: "sky" },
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

/* From the official agenda (EUNOIA · EVENT AGENDA, Dec. 2026). Setup (07:00 to 09:00) is crew-only. */
export const AGENDA = [
  { time: "09:00", end: "09:30", title: "Opening ceremony", desc: "The official opening and the theme of the day.", tag: "everyone" },
  { time: "09:30", end: "10:00", title: "The Cultural Village opens", desc: "Stands and exhibitions open, visitors welcome.", tag: "everyone" },
  { time: "10:00", end: "10:40", title: "Picnic", desc: "Outdoor picnic and refreshments.", tag: "everyone" },
  { time: "11:00", end: "12:00", title: "Activities & trainings", desc: "1-lap and 3-lap runs, ping pong and state-approved trainings.", tag: "everyone" },
  { time: "12:00", end: "13:00", title: "Lunch break", desc: "Lunch, and time to meet people.", tag: "everyone" },
  { time: "13:00", end: "16:00", title: "Ideathon working session", desc: "Teams build their ideas. Submission at 15:45.", tag: "participants", highlight: true },
  { time: "16:10", end: "17:30", title: "Project pitching", desc: "Teams pitch their projects to the jury.", tag: "participants" },
  { time: "16:30", end: "17:40", title: "Coffee break", desc: "Coffee, snacks and networking.", tag: "everyone" },
  { time: "17:40", end: "18:30", title: "Closing ceremony", desc: "Closing words and thank-yous.", tag: "everyone" },
  { time: "18:30", end: "19:00", title: "Golden hour", desc: "Last gathering and photos before we say goodbye.", tag: "everyone" },
];

/* One Ideathon, one theme, two challenges. Teams of 4 register together and pick one challenge. */
export const IDEATHON = {
  question: "How do we bring people back to the arts, and get them to put the phone down?",
  hours: "13:00 → 15:45",
  pitch: "16:10",
};

export const CHALLENGES = [
  {
    id: "off_the_grid",
    no: "01",
    name: "Off the Grid",
    level: "Extra hard",
    hook: "Unplug everything. Yes, that too.",
    desc: "Same theme, hard mode: no computers, no phones, no internet. Just your team, paper, and the oldest computer on earth, the human brain.",
    gear: "Phones & laptops stay at the door",
    short: "No computers, no phones, no internet. Paper and brains only.",
  },
  {
    id: "open_canvas",
    no: "02",
    name: "Open Canvas",
    level: "Open mode",
    hook: "Bring your whole toolbox.",
    desc: "Same theme, your usual tools: laptop, internet, everything. Design a project that gets people off their screens and into the arts.",
    gear: "Laptops & internet welcome",
    short: "Same theme with your usual tools: laptop and internet allowed.",
  },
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
  { q: "When and where is EUNOIA?", a: "Saturday 12 December 2026, at ENSIA and the Pôle, Sidi Abdellah. The opening is at 09:00 and the day ends around 19:00." },
  { q: "How do the teams work?", a: "The Ideathon is played in teams of 4. The team leader registers the whole team in one form, with each member’s details and student ID, and picks the team’s challenge." },
  { q: "What is the difference between the two challenges?", a: "Same theme, two modes, and your team picks one when you register. Off the Grid is the hard one: no computers, no phones, no internet, only paper and your brain. Open Canvas is played with your usual tools, laptop and internet included." },
  { q: "What if our team is not selected?", a: "Places are limited. Tick the visitor box in the form and, if your team is not selected, its members will be registered as visitors automatically." },
  { q: "Can I just come and visit?", a: "Yes! Register as a visitor to explore the Cultural Village stands, join the activities and attend the state-approved trainings." },
  { q: "Do I need to register for the runs, ping pong or trainings?", a: "No. The runs, ping pong, the picnic and the state-approved trainings are open to everyone at the event." },
  { q: "Why do you need my student ID?", a: "We use it to check everyone in at the entrance. It is your year followed by 8 digits, for example 202312345678." },
  { q: "How can my company support EUNOIA?", a: "We would love that. Write to skill.and.tell@ensia.edu.dz and ask for the sponsoring document, we’ll build a package together." },
];

/* What visitors can tick in their form (stored as ids). */
export const VISITOR_INTERESTS = [
  { id: "village", label: "Cultural Village stands" },
  { id: "activities", label: "Runs, ping pong & picnic" },
  { id: "trainings", label: "State-approved trainings" },
  { id: "pitches", label: "Watching the Ideathon pitches" },
];

/* Student ID: entry year (20YY) followed by 8 digits, e.g. 202312345678. */
export const STUDENT_ID = /^20(1[5-9]|2[0-9])[0-9]{8}$/;

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Master / PhD", "Other"];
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
