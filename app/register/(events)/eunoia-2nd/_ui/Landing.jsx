import Image from "next/image";
import { IMG } from "./assets";
import { AGENDA, BASE, CHALLENGES, EVENT, IDEATHON, SCHOOLS, SPONSORS, STATS, VILLAGE, ORGANIZER_TEAMS } from "./content";
import { Chapter, Check, PenMark, Spark, Wordmark } from "./bits";
import Ticket from "./Ticket";
import Countdown from "./Countdown";
import Polaroids from "./Polaroids";
import FaqCards from "./FaqCards";
import CrewLetter from "./CrewLetter";
import LandingMotion from "./LandingMotion";

const pic = (src, alt = "", sizes = "20vw", extra = {}) => (
  <Image src={src} alt={alt} aria-hidden={alt ? undefined : "true"} sizes={sizes} {...extra} />
);

/* ------------------------------------------------------------------ HERO */
function Hero() {
  return (
    <section className="eun-hero" id="top" data-hero>
      <div className="eun-hero__light" aria-hidden="true">{pic(IMG.lightA, "", "50vw", { priority: true })}</div>

      <div className="eun-hero__stage">
        {/* top left: where, on a torn note, with the globe badge pinned on */}
        <div className="eun-piece eun-piece--desk eun-piece--where" style={{ rotate: "-3deg" }}>
          <div className="eun-where eun-shadow">
            {pic(IMG.noteTaped, "", "340px")}
            <div className="eun-where__in">
              <span className="eun-where__k">WHERE</span>
              <b>ENSIA</b>
              <span className="eun-where__s">&amp; THE PÔLE · SIDI ABDELLAH</span>
            </div>
          </div>
          <div className="eun-where__globe">{pic(IMG.globeBadge, "", "90px")}</div>
        </div>

        {/* top right: a EUNOIA postage stamp, cancelled with the EUNOIA postmark */}
        <div className="eun-piece eun-piece--desk eun-piece--post" style={{ rotate: "5deg" }}>
          <div className="eun-hstamp">
            {pic(IMG.stampFrame, "", "200px")}
            <div className="eun-hstamp__face eun-hstamp__face--pink">
              <span className="eun-hstamp__top"><i>ED. 02</i><i>DZ</i></span>
              <span className="eun-hstamp__word">EUNOIA</span>
              <Spark size={34} color="#fff" className="eun-hstamp__spark" />
              <span className="eun-hstamp__bottom">THINK · CREATE · IMPACT</span>
            </div>
          </div>
          <div className="eun-hstamp__mark">{pic(IMG.postmark, "", "130px")}</div>
        </div>

        <div className="eun-hero__pieces-m">
          {/* bottom left: the countdown */}
          <div className="eun-piece eun-piece--count">
            <div className="eun-hstamp">
              {pic(IMG.stampFrame, "", "200px")}
              <div className="eun-hstamp__face eun-hstamp__face--soft">
                <span className="eun-hstamp__label">STARTS IN</span>
                <Countdown variant="stamp" />
              </div>
            </div>
          </div>

          {/* bottom right: the date */}
          <div className="eun-piece eun-piece--date" style={{ rotate: "-3deg" }}>
            <div className="eun-hstamp">
              {pic(IMG.stampFrame, "", "200px")}
              <div className="eun-hstamp__face eun-hstamp__face--navy">
                <span className="eun-hstamp__day">SATURDAY</span>
                <b className="eun-hstamp__num">12</b>
                <span className="eun-hstamp__month">DEC 2026</span>
                <span className="eun-hstamp__time">FROM {EVENT.doors}</span>
              </div>
            </div>
          </div>
        </div>

        <Spark className="eun-piece eun-piece--desk" size={30} color="#f6bbd6" style={{ left: "17%", top: "46%" }} />
        <Spark className="eun-piece eun-piece--desk" size={18} color="#fff" style={{ left: "21%", top: "54%" }} />
        <Spark className="eun-piece eun-piece--desk" size={26} color="#fff" style={{ right: "24%", bottom: "22%" }} />

        <div className="eun-hero__center">
          <div className="eun-presents" data-hero-in>
            {pic(IMG.sntMark, "Skill&Tell", "40px")}
            SKILL&amp;TELL <b>PRESENTS</b>
          </div>
          <h1 className="eun-hero__h1">
            <Wordmark className="eun-hero__word" />
          </h1>
          <div className="eun-washi" data-hero-in>2ND EDITION</div>
          <p className="eun-hero__tag" data-hero-in>{EVENT.tagline.toUpperCase()}</p>
          <div className="eun-hero__ctas" data-hero-in>
            <Ticket href={`${BASE}/register`} stub="✦">Join the Ideathon</Ticket>
            <a href={`${BASE}/visit`} className="eun-link">Come as a visitor →</a>
            <a href={`${BASE}/organizer`} className="eun-link">Become an organiser →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tapes() {
  const a = ["Ideathon", "Off the Grid", "Open Canvas", "Cultural Village", "Certified trainings", "Runs & ping pong", "Picnic"];
  const b = ["Think", "Create", "Connect", "EUNOIA 2nd edition", EVENT.dateShort, "ENSIA & the Pôle"];
  const row = (words) =>
    Array.from({ length: 3 }).flatMap((_, k) =>
      words.flatMap((w, i) => [<span key={`${k}-${i}`}>{w.toUpperCase()}</span>, <i key={`${k}-${i}-s`}>✦</i>]),
    );
  return (
    <div className="eun-tapes" aria-hidden="true">
      <div className="eun-tapes__band eun-tapes__band--a">
        <div className="eun-tapes__track" data-marquee="-1">{row(a)}</div>
        <div className="eun-tapes__track" data-marquee="-1">{row(a)}</div>
      </div>
      <div className="eun-tapes__band eun-tapes__band--b">
        <div className="eun-tapes__track" data-marquee="1">{row(b)}</div>
        <div className="eun-tapes__track" data-marquee="1">{row(b)}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ ABOUT */
function About() {
  const tones = ["pink", "cream", "cyan", "peri", "rose"];
  const tilts = [-4, 3, -2, 5, -3];
  return (
    <section className="eun-section" id="about" aria-labelledby="about-title">
      <div className="eun-wrap">
        <div className="eun-about__grid">
          <div className="eun-dict" data-reveal="paper">
            <div className="eun-dict__paper eun-shadow">{pic(IMG.paperTorn, "", "(max-width: 900px) 92vw, 46vw")}</div>
            <div className="eun-dict__clip">{pic(IMG.clipNavy, "", "90px")}</div>
            <div className="eun-dict__body">
              <div className="eun-dict__word">eu·noi·a</div>
              <div className="eun-dict__say">
                <b>/juːˈnɔɪ.ə/</b>
                <i>say it: yoo-NOY-uh</i>
                <span>NOUN</span>
              </div>
              <p className="eun-dict__def">
                <b>Beautiful thinking;</b> a well mind. From the Greek <i>eu</i> (well) and <i>nous</i> (mind).
              </p>
            </div>
          </div>

          <div>
            <Chapter n="01" kicker="what is it?" id="about-title" swoosh="NATURE">
              WHERE TECH MEETS HUMAN
            </Chapter>
            <p className="eun-lead" data-reveal>
              One day about human connections, and what makes us <span className="eun-hl" data-hl>human</span> in an AI-driven world:
              an Ideathon, a Cultural Village, state-approved trainings, runs, ping pong and a picnic.
            </p>
          </div>
        </div>

        <div className="eun-notes" data-notes>
          {STATS.map((s, i) => (
            <div key={s.label} className={`eun-sticky ${i % 2 ? "eun-sticky--pin" : "eun-sticky--tape"}`} data-c={tones[i]} style={{ rotate: `${tilts[i]}deg` }} data-note>
              <span className="eun-kicker" style={{ fontSize: ".8rem", color: "var(--navy)", opacity: 0.6 }}>EDITION 1</span>
              <div>
                <div className="eun-sticky__value" data-count={s.value}>{s.value}</div>
                <div className="eun-sticky__label">{s.label.toUpperCase()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ PROGRAMME */
function WifiOff() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 18a26 26 0 0 1 36 0M12 25a17 17 0 0 1 24 0M18 32a8 8 0 0 1 12 0" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="24" cy="39" r="3" fill="currentColor" />
      <path d="M8 8l32 32" stroke="#e2689a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Programme() {
  const [hard, open] = CHALLENGES;
  return (
    <section className="eun-section" id="programme" aria-labelledby="prog-title">
      <div className="eun-wrap">
        <div className="eun-prog__head">
          <Chapter n="02" kicker="the programme" id="prog-title" swoosh="WORLDS">ONE DAY, FOUR</Chapter>
          <p className="eun-lead" data-reveal style={{ maxWidth: "26rem", margin: 0 }}>Compete, visit, move or learn. Or do all four.</p>
        </div>

        <div className="eun-desk">
          <article className="eun-clip eun-shadow" data-toss="-6" aria-label="The Ideathon">
            {pic(IMG.clipboard, "", "(max-width: 900px) 92vw, 56vw")}
            <div className="eun-clip__paper">
              <div className="eun-clip__title">THE IDEATHON</div>
              <div className="eun-clip__hook">Human arts vs. the endless scroll.</div>
              <p className="eun-clip__desc">{IDEATHON.question} One theme, two challenges: your team picks one.</p>
              <ul className="eun-checks">
                <li><Check /> Teams of 4, one form per team</li>
                <li><Check /> {IDEATHON.hours}, pitches at {IDEATHON.pitch}</li>
                <li><Check /> Pick your mode: unplugged or open</li>
              </ul>
            </div>
            <span className="eun-ink eun-clip__ink">MAIN EVENT</span>
          </article>

          <article className="eun-grid" data-toss="4" aria-label={`Challenge ${hard.no}: ${hard.name}`}>
            <span className="eun-grid__tape" aria-hidden="true" />
            <div className="eun-grid__top">
              <span className="eun-grid__kicker">CHALLENGE {hard.no} · {hard.level.toUpperCase()}</span>
              <span className="eun-grid__icon"><WifiOff /></span>
            </div>
            <div className="eun-grid__title">{hard.name.toUpperCase()}</div>
            <div className="eun-grid__hook">{hard.hook}</div>
            <p>{hard.desc}</p>
            <div className="eun-grid__prize"><small>DEVICE CHECK</small><b>{hard.gear.toUpperCase()}</b></div>
            <span className="eun-ink eun-grid__ink">NO SIGNAL</span>
          </article>

          <article className="eun-gridcard" data-toss="5" aria-label={`Challenge ${open.no}: ${open.name}`}>
            <div className="eun-gridcard__clip">{pic(IMG.clipPink, "", "100px")}</div>
            <div className="eun-gridcard__card">
              <span className="eun-kicker">CHALLENGE {open.no} · {open.level.toUpperCase()}</span>
              <div className="eun-gridcard__title">{open.name.toUpperCase()}</div>
              <p><b>{open.hook}</b> {open.desc}</p>
              <div className="eun-gridcard__prize"><small>YOUR TOOLS</small><b>{open.gear.toUpperCase()}</b></div>
            </div>
          </article>

          <article className="eun-album" data-toss="2" aria-label="The Cultural Village">
            <div className="eun-album__head">
              <div className="eun-album__title">THE CULTURAL VILLAGE</div>
              <p>OPENS AT 09:30</p>
            </div>
            <div className="eun-album__stamps">
              {VILLAGE.map((v, i) => (
                <div key={v.name} className="eun-pstamp" style={{ rotate: `${[-3, 2, -1, 3, -2, 1, -3][i]}deg` }} data-stamp-item>
                  {pic(IMG.stampFrame, "", "160px")}
                  <div className="eun-pstamp__face" style={{ "--face": ["#fde3ee", "#d5f1f6", "#fff4cc", "#e2e9ff", "#fde3ee", "#d5f1f6", "#fff4cc"][i] }}>
                    <b>{v.icon}</b>
                    <strong>{v.name.toUpperCase()}</strong>
                    <i>0{i + 1}</i>
                  </div>
                </div>
              ))}
              <div className="eun-pstamp eun-pstamp--snt" style={{ rotate: "4deg" }} data-stamp-item>
                {pic(IMG.sntStampWhite, "Skill&Tell Scientific Club stamp", "160px")}
              </div>
            </div>
          </article>

          <div className="eun-bib-wrap" data-toss="-3">
            <article className="eun-bib" aria-label="Runs, ping pong and picnic">
              <span className="eun-bib__hole" style={{ left: 14, top: 14 }} />
              <span className="eun-bib__hole" style={{ right: 14, top: 14 }} />
              <div className="eun-bib__band"><span>ACTIVITIES</span><span>10:00 → 12:00</span></div>
              <div className="eun-bib__num">1<span>·</span>3</div>
              <h3>RUNS, PING PONG &amp; PICNIC</h3>
              <p>A 1-lap or 3-lap run, ping pong and a picnic on the grass. Open to everyone, no registration needed.</p>
            </article>
          </div>

          <article className="eun-cert" data-toss="3" aria-label="State-approved trainings">
            <div className="eun-cert__in">
              <span className="eun-cert__kicker">CERTIFICATE OF TRAINING</span>
              <div className="eun-cert__title">STATE-APPROVED TRAININGS</div>
              <div className="eun-cert__fr">Formations agréées par l’État</div>
              <p>Training sessions running during the day, open to every attendee: participants, visitors and crew. Just show up.</p>
              <div className="eun-cert__foot">
                <span>OPEN TO EVERYONE</span>
                <span>11:00 → 12:00</span>
              </div>
            </div>
            <div className="eun-cert__seal">{pic(IMG.waxSeal, "", "110px")}</div>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ AGENDA */
const WAVE = "M4 0 C1 6 7 12 4 18 S1 30 4 36 S7 48 4 54 S1 66 4 72 S7 84 4 90 S2 96 4 100";

function Agenda() {
  return (
    <section className="eun-section" id="agenda" aria-labelledby="agenda-title">
      <div className="eun-wrap">
        <div className="eun-agenda__head">
          <Chapter n="03" kicker={`saturday ${EVENT.date}`} id="agenda-title" center>THE AGENDA</Chapter>
        </div>

        <div className="eun-book" data-book>
          <div className="eun-book__back" />
          <div className="eun-book__page eun-lined">
            <div className="eun-book__rings" aria-hidden="true">{Array.from({ length: 12 }).map((_, i) => <span key={i} />)}</div>
            <ol className="eun-rows">
              <svg className="eun-book__line" viewBox="0 0 8 100" preserveAspectRatio="none" aria-hidden="true">
                <path d={WAVE} stroke="#49bdd3" strokeWidth="3" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" data-pen />
              </svg>
              {AGENDA.map((a) => (
                <li key={a.time} className={`eun-row${a.highlight ? " is-hl" : ""}`} data-row>
                  <div className="eun-row__time">{a.time}<small>UNTIL {a.end}</small></div>
                  <span className="eun-row__mark"><PenMark hl={a.highlight} /></span>
                  <div>
                    <div className="eun-row__title">{a.highlight ? <span className="eun-hl" data-hl>{a.title}</span> : a.title}</div>
                    <div className="eun-row__desc">{a.desc}</div>
                  </div>
                  <span className="eun-row__tag">{a.tag.toUpperCase()}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ SEASON ONE */
function Memories() {
  return (
    <section className="eun-section" id="memories" aria-labelledby="mem-title">
      <div className="eun-wrap">
        <div className="eun-mem__grid">
          <div>
            <Chapter n="04" kicker="season one" id="mem-title">EUNOIA 1.0</Chapter>
            <p className="eun-lead" data-reveal>
              The first edition filled ENSIA with art, stories, games and pitches. Season two comes back bigger.
            </p>
            <div className="eun-mem__reach" data-notes>
              <div className="eun-sticky eun-sticky--tape" data-c="cream" style={{ rotate: "-3deg" }} data-note>
                <div className="eun-sticky__value">13K+</div>
                <div className="eun-sticky__label">FOLLOWERS</div>
              </div>
              <div className="eun-sticky eun-sticky--pin" data-c="pink" style={{ rotate: "4deg" }} data-note>
                <div className="eun-sticky__value">50K+</div>
                <div className="eun-sticky__label">VIEWS</div>
              </div>
            </div>
            <div className="eun-kicker" style={{ marginTop: "2.2rem" }}>STUDENTS CAME FROM</div>
            <div className="eun-labels" style={{ marginTop: "1rem" }}>
              {SCHOOLS.map((s) => <span key={s} className="eun-label" data-label>{s}</span>)}
            </div>
          </div>
          <Polaroids />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ CREW */
function Crew() {
  return (
    <section className="eun-section eun-crew eun-paper-pink eun-torn" id="crew" aria-labelledby="crew-title">
      <div className="eun-wrap">
        <div className="eun-crew__grid">
          <div>
            <Chapter n="05" kicker="join the organisers" id="crew-title">BE THE MAGIC BEHIND EUNOIA</Chapter>
            <p className="eun-lead" data-reveal>EUNOIA is made by around 80 organisers. Choose Logistics or Media and help bring the day to life.</p>
            <div className="eun-tags" data-tags>
              {ORGANIZER_TEAMS.map((t) => <span key={t} className="eun-tag" data-tag>{t.toUpperCase()}</span>)}
            </div>
            <ul className="eun-perks">
              <li>Lunch and coffee breaks</li>
              <li>Backstage access, new skills, new friends</li>
            </ul>
            <Ticket href={`${BASE}/organizer`} tone="rose" stub="✦">Apply as an organiser</Ticket>
          </div>
          <CrewLetter />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ SPONSORS: logos stuck on a page like stickers, 1 to many */
const SPON_TILTS = [-3, 2.5, -1.5, 3, -2.5, 1.5, -2, 2];
const SPON_TAPES = ["pink", "cyan", "cream", "peri"];

function Sponsors() {
  const main = SPONSORS.filter((s) => s.tier === "main");
  const rest = SPONSORS.filter((s) => s.tier !== "main");
  const card = (s, i, big) => {
    const Tag = s.url ? "a" : "div";
    return (
      <Tag
        key={s.name}
        className={`eun-spon${big ? " eun-spon--main" : ""}`}
        style={{ rotate: `${SPON_TILTS[i % SPON_TILTS.length]}deg` }}
        data-note
        {...(s.url ? { href: s.url, target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span className="eun-spon__tape" data-tone={SPON_TAPES[i % SPON_TAPES.length]} aria-hidden="true" />
        <span className="eun-spon__logo">{pic(IMG[s.logo], s.name, big ? "320px" : "200px")}</span>
        <span className="eun-spon__name">{(s.role || s.name).toUpperCase()}</span>
      </Tag>
    );
  };
  return (
    <section className="eun-section eun-spons" id="sponsors" aria-labelledby="spons-title">
      <div className="eun-wrap">
        <div className="eun-spons__head">
          <Chapter n="06" kicker="sponsors & partners" id="spons-title" center>THEY MAKE IT HAPPEN</Chapter>
          <span className="eun-spons__thanks eun-hand" aria-hidden="true">thank you!</span>
        </div>

        <div className="eun-spons__sheet eun-lined">
          <div className="eun-spons__board" data-notes>
            {main.length > 0 && <div className="eun-spons__row eun-spons__row--main">{main.map((s, i) => card(s, i, true))}</div>}
            <div className="eun-spons__row">
              {rest.map((s, i) => card(s, i + main.length, false))}
              <a href={`mailto:${EVENT.email}?subject=EUNOIA%202nd%20edition%20partnership`} className="eun-spon eun-spon--open" style={{ rotate: "2deg" }} data-note>
                <span className="eun-spon__plus" aria-hidden="true">+</span>
                <span className="eun-spon__open-title">YOUR LOGO HERE</span>
                <span className="eun-spon__open-link">Become a partner →</span>
              </a>
            </div>
          </div>
          <Spark size={28} color="#e2689a" style={{ position: "absolute", right: "6%", top: "10%" }} />
          <Spark size={18} color="#49bdd3" style={{ position: "absolute", left: "7%", bottom: "14%" }} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */
function Faq() {
  return (
    <section className="eun-section" id="faq" aria-labelledby="faq-title">
      <div className="eun-wrap">
        <div className="eun-faq__grid">
          <div>
            <Chapter n="07" kicker="questions" id="faq-title">ASK US ANYTHING</Chapter>
            <div className="eun-faq__note">
              <div className="eun-sticky eun-sticky--pin" data-c="cyan">
                <span className="eun-kicker" style={{ color: "var(--navy)" }}>WRITE TO US</span>
                <a href={`mailto:${EVENT.email}`} style={{ fontWeight: 700, wordBreak: "break-all" }}>{EVENT.email}</a>
                <span style={{ fontSize: ".92rem" }}>or send us a DM on Instagram.</span>
              </div>
            </div>
          </div>
          <FaqCards />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FOOTER: the back of a postcard */
function Footer() {
  return (
    <footer className="eun-foot" id="contact">
      <div className="eun-postcard" data-postcard>
        <span className="eun-postcard__tape" style={{ left: -30, top: 18, rotate: "-38deg" }} />
        <span className="eun-postcard__tape" style={{ right: -30, bottom: 22, rotate: "-38deg" }} />
        <span className="eun-postcard__title" aria-hidden="true">POST CARD · CARTE POSTALE</span>

        <div className="eun-postcard__left">
          <span className="eun-postcard__logo">{pic(IMG.logo, "EUNOIA", "260px")}</span>
          <p>{EVENT.tagline}. A Skill&amp;Tell Scientific Club event, 2nd edition.</p>
          <div className="eun-postcard__links">
            <div>
              <h5>TAKE PART</h5>
              <ul>
                <li><a href={`${BASE}/register`}>Join the Ideathon</a></li>
                <li><a href={`${BASE}/visit`}>Come as a visitor</a></li>
                <li><a href={`${BASE}/organizer`}>Become an organiser</a></li>
              </ul>
            </div>
            <div>
              <h5>CONTACT</h5>
              <ul>
                <li>
                  <a href={EVENT.instagram} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" /></svg>
                    @skillntell.club
                  </a>
                </li>
                <li>
                  <a href={`mailto:${EVENT.email}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
                    Email us
                  </a>
                </li>
                <li>
                  <a href={EVENT.phoneHref}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5l3 3.2-1.8 2.4a12 12 0 006.1 6.1l2.4-1.8 3.2 3-1.6 3.1C11 20 4 13 3.5 5.1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
                    {EVENT.phone}
                  </a>
                </li>
                <li>
                  <a href={EVENT.linkedin} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6S16 11.2 16 13v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="eun-postcard__rule" aria-hidden="true" />

        <div className="eun-postcard__right">
          <div className="eun-postcard__stamps" aria-hidden="true">
            <div className="eun-postcard__eunoia">{pic(IMG.postmark, "", "140px")}</div>
            <div className="eun-postcard__stamp">
              <div className="eun-hstamp">
                {pic(IMG.stampFrame, "", "150px")}
                <div className="eun-hstamp__face eun-hstamp__face--navy">
                  <span className="eun-hstamp__day">SATURDAY</span>
                  <b className="eun-hstamp__num">12</b>
                  <span className="eun-hstamp__month">DEC 2026</span>
                </div>
              </div>
            </div>
          </div>
          <address className="eun-postcard__to" style={{ fontStyle: "normal" }}>
            <span>TO: YOU, OUR NEXT GUEST</span>
            <span>EUNOIA, 12 December 2026, from {EVENT.doors}</span>
            <span>{EVENT.venue}, {EVENT.city}</span>
            <span><a href={`mailto:${EVENT.email}`}>{EVENT.email}</a></span>
            <span><a href="https://skillntell.com">{EVENT.site}</a></span>
          </address>
        </div>
      </div>
      <div className="eun-foot__bar">
        <span>© 2026 SKILL&amp;TELL SCIENTIFIC CLUB · ENSIA</span>
        <a href="#top">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <>
      <main>
        <Hero />
        <Tapes />
        <About />
        <Programme />
        <Agenda />
        <Memories />
        <Crew />
        <Sponsors />
        <Faq />
      </main>
      <Footer />
      <LandingMotion />
    </>
  );
}
