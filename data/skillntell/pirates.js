// Skill&Tell Pirates: crews of members who represent the club in competitions
// organised by other clubs. Copy and form options live here (one place to edit).

export const PIRATES_PATH = "/pirates";

// ENSIA, Sidi Abdellah: the coordinates printed on the posters.
export const PIRATES_COORDS = ["36°41'19.2\"N", "2°51'58.7\"E"];

export const PIRATES_PITCH =
  "Skill & Tell Pirates is a student-led initiative that brings ambitious minds together to build, compete and grow through real challenges and hackathons organised by other clubs.";

export const PIRATES_STEPS = [
  { icon: "/images/pirates/step-scroll.webp", title: "Apply", text: "Show us who you are and what drives you." },
  { icon: "/images/pirates/step-crew.webp", title: "Find your crew", text: "We match you with teammates who complement your skills." },
  { icon: "/images/pirates/step-trophy.webp", title: "Compete", text: "Take on real challenges, build solutions and win together." },
];

/* ---------- Registration form ---------- */

// Must match the CHECK constraint in supabase/migrations/*_pirates_applications.sql
export const PIRATE_INTERESTS = [
  "CTF / Cybersecurity",
  "Competitive Programming",
  "Hackathons",
  "AI / Machine Learning",
  "Data Science / Datathons",
  "Ideathons",
  "Robotics",
  "Innovation",
  "Other",
];

export const PIRATE_YEARS = [
  { value: 1, label: "1st year" },
  { value: 2, label: "2nd year" },
  { value: 3, label: "3rd year" },
  { value: 4, label: "4th year" },
  { value: 5, label: "5th year" },
];

export const SKILL_LEVELS = ["Beginner", "Basic", "Intermediate", "Advanced", "Expert"];

// key = database column suffix (skill_<key>)
export const PIRATE_SKILLS = [
  { key: "programming", label: "Programming" },
  { key: "problem_solving", label: "Problem solving" },
  { key: "cybersecurity", label: "Cybersecurity" },
  { key: "ai_ml", label: "AI / ML" },
  { key: "web_dev", label: "Web development" },
  { key: "data_science", label: "Data science" },
  { key: "public_speaking", label: "Public speaking" },
  { key: "teamwork", label: "Teamwork" },
];

export const PIRATE_FORM_STEPS = [
  { key: "identity", title: "The recruit", short: "You" },
  { key: "waters", title: "Your waters", short: "Interests" },
  { key: "voyages", title: "Past voyages", short: "Experience" },
  { key: "skills", title: "Your arsenal", short: "Skills" },
  { key: "proofs", title: "Treasure map", short: "Proofs" },
];
