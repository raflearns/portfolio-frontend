import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Mail, ChevronDown, FileDown, Maximize2, ExternalLink, Copy, Check } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './components/BrandIcons';
import Lightbox from './components/Lightbox';
import OpsTerminal from './components/OpsTerminal';
import TiltDossier from './components/TiltDossier';
import profileImg from './assets/images/profiles/raf_profile.webp';
import resumePreview from './assets/images/resume-preview.webp';
import {
  person,
  heroTaglines,
  fieldProfile,
  about,
  competitions,
  certifications,
  events,
  skills,
  projects,
} from './data/profile';

const navLinks = [
  { id: 'about', href: '#about', num: '01', label: 'About' },
  { id: 'skills', href: '#skills', num: '02', label: 'Skills' },
  { id: 'competitions', href: '#competitions', num: '03', label: 'Competitions' },
  { id: 'credentials', href: '#credentials', num: '04', label: 'Credentials' },
  { id: 'projects', href: '#projects', num: '05', label: 'Projects' },
  { id: 'report', href: '#report', num: '06', label: 'Report' },
];

const wrap = 'mx-auto w-full max-w-[86rem] px-5 sm:px-8 lg:px-12';

/* ---------- Small building blocks ---------- */

function TypingTagline({ phrases }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex];

    if (!deleting && charCount === current.length) {
      const pause = setTimeout(() => setDeleting(true), 1800);
      return () => clearTimeout(pause);
    }

    if (deleting && charCount === 0) {
      const next = setTimeout(() => {
        setDeleting(false);
        setPhraseIndex((i) => (i + 1) % phrases.length);
      }, 250);
      return () => clearTimeout(next);
    }

    const speed = deleting ? 26 : 48;
    const timer = setTimeout(() => {
      setCharCount((c) => c + (deleting ? -1 : 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [charCount, deleting, phraseIndex, phrases]);

  const displayed = phrases[phraseIndex].slice(0, charCount);

  return (
    <p
      className="heading min-h-[2.4em] max-w-[24ch] text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.15]"
      aria-label={phrases[0]}
    >
      {displayed}
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.95em] w-[3px] translate-y-[0.08em] animate-pulse bg-[var(--red)]"
      />
    </p>
  );
}

function RedactLine({ children, delay }) {
  const reduce = useReducedMotion();
  return (
    <span className="redact-line">
      {children}
      {!reduce && (
        <motion.span
          className="redact-bar"
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: 0.7, delay, ease: [0.7, 0, 0.2, 1] }}
        />
      )}
    </span>
  );
}

function Btn({ href, children, tone = 'red', ...rest }) {
  const tones = {
    red: 'bg-[var(--red)] text-white hover:bg-[var(--red-deep)]',
    ink: 'bg-[var(--ink)] text-white hover:bg-black',
    line: 'border-2 border-[var(--ink)] bg-[var(--sheet)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white',
    white: 'border-2 border-white text-white hover:bg-white hover:text-[var(--red)]',
  };
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2.5 px-5 py-3 font-semibold transition-colors ${tones[tone]}`}
      {...rest}
    >
      {children}
    </a>
  );
}

const CIPHER_CHARS = '01ABCDEF#$%*/_';

function CipherText({ text }) {
  const [display, setDisplay] = useState(text);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (!triggered) return;
    let frame = 0;
    const totalFrames = text.length * 2;
    const interval = setInterval(() => {
      frame += 1;
      const lockedCount = Math.floor(frame / 2);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < lockedCount) return ch;
          return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        setDisplay(text);
        clearInterval(interval);
      }
    }, 28);
    return () => clearInterval(interval);
  }, [text, triggered]);

  return (
    <motion.span
      onViewportEnter={() => setTriggered(true)}
      viewport={{ once: true, amount: 0.5 }}
    >
      {display}
    </motion.span>
  );
}

function Phase({ id, n, name, log, title, intro, night = false, children }) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 md:scroll-mt-16 ${
        night ? 'night bg-[var(--ink)] text-[var(--night-muted)]' : 'border-t border-[var(--rule)]'
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`${wrap} grid gap-x-10 gap-y-8 py-20 lg:grid-cols-12 lg:py-28`}
      >
        <div className="min-w-0 lg:col-span-3">
          <div
            className={`relative pl-5 before:absolute before:top-1.5 before:bottom-1 before:left-[3px] before:w-px before:bg-gradient-to-b ${
              night
                ? 'before:from-[var(--night-red)] before:to-[var(--night-rule)]'
                : 'before:from-[var(--red)] before:to-[var(--rule)]'
            }`}
          >
            <span
              className={`absolute top-1.5 left-0 h-2 w-2 rounded-full ${
                night ? 'bg-[var(--night-red)]' : 'bg-[var(--red)]'
              }`}
              aria-hidden="true"
            />
            <p className={`mono ${night ? 'text-[var(--night-muted)]' : 'text-[var(--graphite)]'}`}>Phase {n}</p>
            <p className={`mono font-semibold ${night ? 'text-[var(--night-red)]' : 'text-[var(--red)]'}`}>
              <CipherText text={name} />
            </p>
            {log && (
              <p
                className={`mono mt-2 max-w-[28ch] text-xs leading-relaxed ${
                  night ? 'text-[var(--night-muted)]/75' : 'text-[var(--dim)]'
                }`}
              >
                &gt; {log}
              </p>
            )}
          </div>
        </div>
        <div className="min-w-0 lg:col-span-9">
          <h2 className="title max-w-[18ch]">{title}</h2>
          {intro && <p className="mt-5 max-w-[60ch] text-lg">{intro}</p>}
          {children}
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- Page ---------- */

export default function App() {
  const [viewing, setViewing] = useState(null);
  const [skillFilter, setSkillFilter] = useState('all');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showPhoneHint, setShowPhoneHint] = useState(false);
  const [activeSection, setActiveSection] = useState('about');
  const copyTimerRef = useRef(null);
  const close = useCallback(() => setViewing(null), []);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const verified = skills.filter((s) => s.state === 'verified').length;
  const filteredSkills = skillFilter === 'all' ? skills : skills.filter((s) => s.state === skillFilter);
  const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(person.email)}`;

  useEffect(() => {
    const ids = navLinks.map((l) => l.id);
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyEmail = () => {
    navigator.clipboard?.writeText(person.email);
    setCopiedEmail(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="relative min-h-screen">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[var(--rule)] bg-[rgba(232,235,239,0.92)] backdrop-blur-md">
        <motion.div
          style={{ scaleX }}
          className="h-[2.5px] origin-left bg-[var(--red)]"
          aria-hidden="true"
        />
        <nav className={`${wrap} flex h-16 items-center justify-between gap-6`} aria-label="Primary">
          <a href="#top" className="heading inline-flex items-center gap-2 text-lg tracking-tight">
            <span className="mono font-bold text-[var(--red)]" aria-hidden="true">
              &gt;_
            </span>
            <span>Rafael Canalda</span>
          </a>
          <div className="flex items-center gap-7">
            <ul className="hidden gap-6 text-[0.92rem] font-medium md:flex">
              {navLinks.map((l) => {
                const isActive = activeSection === l.id;
                return (
                  <li key={l.href} className="relative py-1">
                    <a
                      href={l.href}
                      className={`inline-flex items-center gap-1.5 transition-colors ${
                        isActive ? 'font-semibold text-[var(--ink)]' : 'text-[var(--graphite)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className={`mono text-[11px] ${isActive ? 'text-[var(--red)]' : 'opacity-60'}`}>
                        {l.num}
                      </span>
                      {l.label}
                    </a>
                    {isActive && (
                      <motion.span
                        layoutId="navIndicator"
                        className="absolute right-0 -bottom-1 left-0 h-[2px] bg-[var(--red)]"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
            <a
              href={person.resume}
              target="_blank"
              rel="noreferrer"
              className="bg-[var(--red)] px-4 py-2 text-[0.95rem] font-semibold text-white transition-colors hover:bg-[var(--red-deep)]"
            >
              Resume
            </a>
          </div>
        </nav>

        {/* Mobile quick-nav strip */}
        <div className={`${wrap} flex gap-4 overflow-x-auto border-t border-[var(--rule)]/70 py-2 text-xs font-medium md:hidden`}>
          {navLinks.map((l) => {
            const isActive = activeSection === l.id;
            return (
              <a
                key={l.href}
                href={l.href}
                className={`mono shrink-0 transition-colors ${
                  isActive ? 'font-semibold text-[var(--red)]' : 'text-[var(--graphite)]'
                }`}
              >
                {l.num} {l.label}
              </a>
            );
          })}
        </div>
      </header>

      <main id="top">
        {/* Hero: the case file cover */}
        <section className={`${wrap} pt-8 pb-20 lg:pb-24`}>
          <div className="mono flex flex-wrap justify-between gap-2 border-b border-[var(--rule)] pb-3 text-[var(--graphite)]">
            <span>Case file {person.initials}-2026 // Clearance: Red-Team</span>
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--red)] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--red)]" />
              </span>
              Status: <span className="font-semibold text-[var(--red)]">open for work / internships</span>
            </span>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <h1
              className="name cyber-name text-[24vw] lg:col-span-7 lg:text-[clamp(4.6rem,17vw,15.5rem)]"
              aria-label={person.name}
            >
              <RedactLine delay={0.18}>Rafael Jr.</RedactLine>
              <RedactLine delay={0.38}>Canalda</RedactLine>
            </h1>
            {/* 3D Moving ID / Subject card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 lg:pb-3"
            >
              <TiltDossier>
                <div className="group border-2 border-[var(--ink)] bg-[var(--sheet)] shadow-[8px_8px_0_var(--ink)] transition-colors duration-200 hover:border-[var(--red)]">
                  <div className="mono flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper)] px-4 py-2 text-[11px] text-[var(--graphite)]">
                    <span>SUBJECT_ID // {person.initials}-2026</span>
                    <span className="font-semibold text-[var(--red)]">[VERIFIED]</span>
                  </div>
                  <div className="flex gap-6 p-5 sm:gap-7 sm:p-6">
                    <div className="crop shrink-0 self-start">
                      <div className="crop-scan">
                        <img
                          src={profileImg}
                          alt={`Portrait of ${person.name}`}
                          fetchPriority="high"
                          className="h-36 w-28 object-cover grayscale contrast-[1.1] transition-[filter] duration-300 group-hover:grayscale-0 sm:h-44 sm:w-36"
                        />
                      </div>
                    </div>
                    <dl className="mono grid content-start gap-y-2.5 text-[var(--ink)]">
                      {[
                        ['Subject', person.fullName],
                        ['Based in', person.location],
                        ['Best result', '1st runner-up, INFOTECH ’26'],
                        ['Credentials', `${certifications.length} Cisco NetAcad`],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-[var(--graphite)]">{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                      <div>
                        <dt className="text-[var(--graphite)]">Phone</dt>
                        <dd>
                          <button
                            type="button"
                            onClick={() => setShowPhoneHint((s) => !s)}
                            className="text-left focus:outline-none"
                            aria-expanded={showPhoneHint}
                          >
                            {showPhoneHint ? (
                              <a
                                href={emailHref}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-xs font-semibold text-[var(--red)] underline underline-offset-4"
                              >
                                Withheld — reach out via email
                              </a>
                            ) : (
                              <span className="redacted-text" title="Click for contact note">
                                xxxx xxx xxxx
                              </span>
                            )}
                          </button>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </TiltDossier>
            </motion.div>
          </div>

          {/* Balanced 2x2 Hero bottom row: Tagline/CTAs + Interactive CLI */}
          <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <TypingTagline phrases={heroTaglines} />
              <p className="mt-5 max-w-[54ch] text-lg">
                IT student at the University of Makati, majoring in Information Network Security. I learn by breaking
                things in capture-the-flag competitions and back it up with Cisco networking and network defense
                training.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Btn href={person.resume} target="_blank" rel="noreferrer">
                  <FileDown size={19} aria-hidden="true" /> View my resume
                </Btn>
                <Btn href={emailHref} tone="line" target="_blank" rel="noreferrer">
                  <Mail size={19} aria-hidden="true" /> Email me
                </Btn>
                <a
                  href={person.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex h-[50px] w-[50px] items-center justify-center border-2 border-[var(--ink)] bg-[var(--sheet)] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white"
                >
                  <GithubIcon size={20} aria-hidden="true" />
                </a>
                <a
                  href={person.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex h-[50px] w-[50px] items-center justify-center border-2 border-[var(--ink)] bg-[var(--sheet)] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-white"
                >
                  <LinkedinIcon size={20} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <OpsTerminal emailHref={emailHref} />
            </div>
          </div>
        </section>

        {/* Phase 01: About */}
        <Phase
          id="about"
          n="01"
          name="Reconnaissance"
          log="Mapping operator background, analytical roots, and offensive security mindset."
          title="Who I am"
        >
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="max-w-[62ch] space-y-5 lg:col-span-7">
              <p className="text-[1.3rem] leading-relaxed text-[var(--ink)]">{about[0]}</p>
              {about.slice(1).map((p) => (
                <p key={p.slice(0, 20)} className="text-lg">
                  {p}
                </p>
              ))}
            </div>
            <aside className="border-2 border-[var(--ink)] bg-[var(--sheet)] p-5 shadow-[6px_6px_0_var(--ink)] lg:col-span-5">
              <p className="mono border-b border-[var(--rule)] pb-2 text-xs font-semibold text-[var(--red)]">
                FIELD PROFILE INDEX
              </p>
              <dl className="mono mt-4 space-y-3 text-xs">
                {fieldProfile.map((item) => (
                  <div key={item.label} className="border-b border-[var(--rule)]/70 pb-2.5 last:border-none last:pb-0">
                    <dt className="text-[var(--graphite)]">{item.label}</dt>
                    <dd className="mt-0.5 font-semibold text-[var(--ink)]">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </Phase>

        {/* Phase 02: Skills */}
        <Phase
          id="skills"
          n="02"
          name="Enumeration"
          log="Scanning verified capabilities, defensive hardening, and applied engineering stack."
          title="What I can do"
          intro="Every skill below points to where I proved it: a certificate I earned, or a competition, project or job where I used it."
        >
          <div className="mt-10 bg-[var(--ink)] p-5 text-[var(--night-text)] shadow-[8px_8px_0_rgba(18,20,24,0.16)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="mono">
                <span className="text-[var(--night-red)]">rafael@umak</span>
                <span className="text-[var(--night-muted)]">:~$ </span>
                nmap -sV --top-skills rafael-canalda
              </p>
              <div className="mono flex flex-wrap gap-1.5" role="group" aria-label="Filter skills">
                {[
                  ['all', `All (${skills.length})`],
                  ['verified', `Verified (${verified})`],
                  ['applied', `Applied (${skills.length - verified})`],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSkillFilter(key)}
                    className={`border px-2.5 py-1 transition-colors ${
                      skillFilter === key
                        ? 'border-[var(--night-red)] bg-[var(--night-red)] font-semibold text-[var(--ink)]'
                        : 'border-[var(--night-rule)] text-[var(--night-muted)] hover:border-[var(--night-text)] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mono mt-5 sm:hidden">
              {filteredSkills.map((s) => (
                <li key={s.skill} className="border-t border-[var(--night-rule)] py-2.5">
                  <p>{s.skill}</p>
                  <p className="text-[var(--night-muted)]">
                    <span className={s.state === 'verified' ? 'text-[var(--night-red)]' : 'text-[var(--night-text)]'}>
                      {s.state}
                    </span>{' '}
                    via {s.source}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-5 hidden sm:block">
              <table className="mono w-full border-collapse text-left">
                <thead className="text-[var(--night-muted)]">
                  <tr>
                    <th className="pb-2 pr-6 font-medium">SKILL</th>
                    <th className="pb-2 pr-6 font-medium">STATE</th>
                    <th className="pb-2 font-medium">SOURCE</th>
                  </tr>
                </thead>
                <AnimatePresence mode="wait">
                  <motion.tbody
                    key={skillFilter}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    {filteredSkills.map((s) => (
                      <tr
                        key={s.skill}
                        className="border-t border-[var(--night-rule)] transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="py-2 pr-6">{s.skill}</td>
                        <td
                          className={`py-2 pr-6 ${
                            s.state === 'verified' ? 'text-[var(--night-red)]' : 'text-[var(--night-text)]'
                          }`}
                        >
                          {s.state}
                        </td>
                        <td className="py-2 text-[var(--night-muted)]">{s.source}</td>
                      </tr>
                    ))}
                  </motion.tbody>
                </AnimatePresence>
              </table>
            </div>
            <p className="mono mt-5 text-[var(--night-muted)]">
              Showing {filteredSkills.length} of {skills.length} skills. {verified} verified by certificate,{' '}
              {skills.length - verified} applied in real work.
            </p>
          </div>
        </Phase>

        {/* Phase 03: Competitions */}
        <Phase
          id="competitions"
          n="03"
          name="Exploitation"
          log="Executing under live clock pressure across capture-the-flag arenas and hackathons."
          title="Competition record"
          intro="Capture-the-flag competitions and hackathons, where I put theory to work against a clock."
          night
        >
          <div className="mt-12 space-y-16">
            {competitions.map((c, idx) => {
              const hasImages = c.images && c.images.length > 0;
              return (
                <motion.article
                  key={c.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="grid gap-8 border-t border-[var(--night-rule)] pt-10 md:grid-cols-12"
                >
                  {hasImages && (
                    <div className="md:col-span-5">
                      <button
                        type="button"
                        onClick={() => setViewing(c.images[0])}
                        className="group relative block w-full overflow-hidden"
                        aria-label={`View image: ${c.images[0].alt}`}
                      >
                        <img
                          src={c.images[0].src}
                          alt=""
                          loading="lazy"
                          style={c.images[0].objectPosition ? { objectPosition: c.images[0].objectPosition } : undefined}
                          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <span className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center bg-[var(--red)] text-white opacity-90 group-hover:opacity-100">
                          <Maximize2 size={16} aria-hidden="true" />
                        </span>
                      </button>
                      {c.images.slice(1).map((img) => (
                        <button
                          key={img.alt}
                          type="button"
                          onClick={() => setViewing(img)}
                          className="mono mt-3 text-[var(--night-text)] underline decoration-[var(--red)] underline-offset-4 hover:text-white"
                        >
                          View participation certificate
                        </button>
                      ))}
                    </div>
                  )}
                  <div className={hasImages ? 'md:col-span-7' : 'md:col-span-12'}>
                    <p className="name text-[clamp(3.2rem,7vw,6rem)] !text-[var(--night-red)]">{c.placement}</p>
                    <h3 className="heading mt-5 text-2xl">{c.event}</h3>
                    <p className="mono mt-2">{c.host}</p>
                    <p className="mono">
                      {c.date}
                      {c.team ? `. Team ${c.team}.` : '.'}
                    </p>
                    <p className="mt-5 max-w-[50ch] text-lg">{c.summary}</p>
                    {c.stats.length > 0 && (
                      <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-[var(--night-rule)] pt-6">
                        {c.stats.map((s) => (
                          <div key={s.label}>
                            <dd className="name text-[2.6rem] !text-[var(--night-text)]">{s.value}</dd>
                            <dt className="mt-1.5 text-sm">{s.label}</dt>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </Phase>

        {/* Phase 04: Credentials */}
        <Phase
          id="credentials"
          n="04"
          name="Privilege escalation"
          log="Validating network defense and security architecture through Cisco NetAcad."
          title="Credentials and training"
          intro="Cisco Networking Academy courses, each with a QR code on the certificate that anyone can scan to verify."
        >
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-col border border-[var(--rule)] border-t-4 border-t-[var(--red)] bg-[var(--sheet)] p-6 transition-transform hover:-translate-y-1"
              >
                <p className="mono text-[var(--graphite)]">
                  {cert.issuer}, {cert.issued}
                </p>
                <h3 className="heading mt-2 text-xl">{cert.title}</h3>
                <details className="group mt-4 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[0.95rem] font-medium text-[var(--ink)] hover:text-[var(--red)]">
                    What it covered
                    <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <ul className="mt-3 space-y-1.5 text-[0.95rem]">
                    {cert.covered.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span className="mt-[0.65em] h-[3px] w-3 shrink-0 bg-[var(--red)]" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </details>
                <button
                  type="button"
                  onClick={() => setViewing({ src: cert.image, alt: `${cert.title} certificate, ${cert.issuer}` })}
                  className="mt-auto pt-5 text-left text-[0.95rem] font-semibold text-[var(--red)] hover:text-[var(--red-deep)]"
                >
                  View certificate
                </button>
              </div>
            ))}
          </div>

          <h3 className="heading mt-14 text-xl">Summits and participation</h3>
          <ul className="mt-5 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {events.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-5">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="font-semibold text-[var(--ink)]">{ev.title}</p>
                  <p className="text-[0.95rem]">{ev.detail}</p>
                </div>
                <p className="mono text-[var(--graphite)]">{ev.date}</p>
                <button
                  type="button"
                  onClick={() => setViewing({ src: ev.image, alt: ev.imageAlt })}
                  className="text-[0.95rem] font-semibold text-[var(--red)] hover:text-[var(--red-deep)]"
                >
                  View certificate
                </button>
              </li>
            ))}
          </ul>
        </Phase>

        {/* Phase 05: Projects */}
        <Phase
          id="projects"
          n="05"
          name="Persistence"
          log="Deploying resilient, offline-first and standalone software built to hold up in the field."
          title="Things I’ve built"
          intro="Software I designed and shipped, from an offline disaster app to a point-of-sale system."
        >
          <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {projects.map((p) => (
              <article key={p.id} className={`group ${p.featured ? 'md:col-span-2' : ''}`}>
                <div className="aspect-video overflow-hidden border-2 border-[var(--ink)] bg-[var(--sheet)]">
                  <img
                    src={p.image}
                    alt={p.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className={p.featured ? 'mt-6 grid gap-x-10 gap-y-3 lg:grid-cols-[1fr_auto] lg:items-start' : 'mt-5'}>
                  <div>
                    <h3 className={`heading ${p.featured ? 'text-3xl' : 'text-2xl'}`}>{p.title}</h3>
                    <p className={`mt-2 ${p.featured ? 'max-w-[64ch] text-lg' : 'max-w-[52ch]'}`}>{p.description}</p>
                    <p className="mono mt-3 text-[var(--red)]">{p.tech.join(' / ')}</p>
                  </div>
                  {p.link && (
                    <Btn href={p.link} target="_blank" rel="noreferrer" tone="line">
                      <ExternalLink size={18} aria-hidden="true" /> Open {p.title}
                    </Btn>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Phase>

        {/* Phase 06: Reporting */}
        <section id="report" className="scroll-mt-24 bg-[var(--red)] text-white md:scroll-mt-16">
          <div className={`${wrap} grid items-center gap-12 py-20 lg:grid-cols-12 lg:py-28`}>
            <div className="lg:col-span-3 lg:self-start">
              <div className="relative pl-5 before:absolute before:top-1.5 before:bottom-1 before:left-[3px] before:w-px before:bg-white/40">
                <span className="absolute top-1.5 left-0 h-2 w-2 rounded-full bg-white" aria-hidden="true" />
                <p className="mono text-white/75">Phase 06</p>
                <p className="mono font-semibold text-white">
                  <CipherText text="Reporting" />
                </p>
                <p className="mono mt-2 max-w-[28ch] text-xs leading-relaxed text-white/80">
                  &gt; Packaging findings, credentials, and direct comms for debriefing.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <h2 className="title !text-white">The full report</h2>
              <p className="mt-5 max-w-[42ch] text-lg text-white/90">
                My one-page resume, with competitions, credentials, skills and education. Then let’s talk.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Btn href={person.resume} tone="ink" target="_blank" rel="noreferrer">
                  <FileDown size={19} aria-hidden="true" /> Download resume
                </Btn>
                <Btn href={emailHref} tone="white" target="_blank" rel="noreferrer">
                  <Mail size={19} aria-hidden="true" /> Email me
                </Btn>
              </div>
              <ul className="mt-8 space-y-2.5">
                <li className="flex flex-wrap items-center gap-3">
                  <a href={`mailto:${person.email}`} className="hover:underline underline-offset-4">
                    {person.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="mono inline-flex items-center gap-1.5 border border-white/45 px-2.5 py-0.5 text-xs text-white transition-colors hover:bg-white hover:text-[var(--red)]"
                  >
                    {copiedEmail ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    {copiedEmail ? 'Copied' : 'Copy'}
                  </button>
                </li>
                <li>
                  <a
                    href={person.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:underline underline-offset-4"
                  >
                    <LinkedinIcon size={17} aria-hidden="true" /> linkedin.com/in/raf-jrrc
                  </a>
                </li>
                <li>
                  <a
                    href={person.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 hover:underline underline-offset-4"
                  >
                    <GithubIcon size={17} aria-hidden="true" /> github.com/raflearns
                  </a>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-4">
              <a
                href={person.resume}
                target="_blank"
                rel="noreferrer"
                className="block bg-white p-2 shadow-[12px_12px_0_var(--ink)] transition-transform hover:-translate-y-1"
                aria-label="Open resume PDF"
              >
                <img src={resumePreview} alt="First page of Rafael’s resume" loading="lazy" className="w-full" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[var(--ink)] text-[var(--night-muted)]">
        <div className={`${wrap} mono flex flex-wrap justify-between gap-3 py-7`}>
          <span>End of file.</span>
          <span>© 2026 {person.name}</span>
        </div>
      </footer>

      <Lightbox item={viewing} onClose={close} />
    </div>
  );
}
