import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { competitions, person, projects, skills } from '../data/profile';

const BOOT_LOGS = [
  { kind: 'ok', text: '[OK] Case file RJC-2026 loaded: Rafael Jr. R. Canalda (BSIT - InfoNet Security)' },
  {
    kind: 'ok',
    text: '[OK] Record: 1st Runner-up INFOTECH ’26 · Rank 16 Packet Capture · Top 74 RAIJIN · AWS × PJ Lhuillier',
  },
  {
    kind: 'signal',
    text: '[READY] Status: open for work / internships · Click a command button or type "help"',
  },
];

const QUICK_COMMANDS = ['whoami', 'skills --top', 'ctf --log', 'projects', 'contact', 'clear'];
const ALL_COMMANDS = ['help', 'whoami', 'skills --top', 'ctf --log', 'projects', 'contact', 'resume', 'clear'];

export default function OpsTerminal({ emailHref }) {
  const [entries, setEntries] = useState(BOOT_LOGS);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const runCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const normalized = cmd.toLowerCase();

    setHistory((prev) => (prev[prev.length - 1] === cmd ? prev : [...prev, cmd]));
    setHistoryIdx(-1);

    if (normalized === 'clear') {
      setEntries([]);
      setInput('');
      return;
    }

    const output = [];
    if (normalized === 'help') {
      output.push({
        kind: 'info',
        text: 'Commands: whoami, skills --top, ctf --log, projects, contact, resume, clear (supports ↑/↓ history & Tab)',
      });
    } else if (normalized === 'whoami') {
      output.push(
        { kind: 'info', text: `${person.fullName} — ${person.degree}` },
        { kind: 'info', text: `Location: ${person.location} | Squad: Team Sudo RFAM | Handle: r4f` },
      );
    } else if (normalized === 'skills' || normalized === 'skills --top') {
      const top = skills
        .slice(0, 5)
        .map((s) => `${s.skill} [${s.state}]`)
        .join(' · ');
      output.push({ kind: 'ok', text: top });
    } else if (normalized === 'ctf' || normalized === 'ctf --log') {
      competitions.forEach((c) => {
        output.push({ kind: 'ok', text: `${c.placement} — ${c.event} (${c.date})` });
      });
    } else if (normalized === 'projects') {
      projects.forEach((p) => {
        output.push({ kind: 'info', text: `${p.title} [${p.tech.join(', ')}]` });
      });
    } else if (normalized === 'contact') {
      output.push(
        { kind: 'signal', text: `Email: ${person.email} (mailto & Gmail compose ready)` },
        { kind: 'info', text: `GitHub: ${person.github} | LinkedIn: ${person.linkedin}` },
      );
    } else if (normalized === 'resume') {
      window.open(person.resume, '_blank', 'noreferrer');
      output.push({ kind: 'signal', text: `Opening ${person.resume} in a new tab...` });
    } else {
      output.push({
        kind: 'warn',
        text: `zsh: command not found: ${cmd}. Try "help", "whoami", "skills --top", or "ctf --log".`,
      });
    }

    setEntries((prev) => [...prev, { kind: 'cmd', text: cmd }, ...output]);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      if (historyIdx === -1) return;
      e.preventDefault();
      if (historyIdx >= history.length - 1) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      const trimmed = input.trim().toLowerCase();
      if (!trimmed) return;
      const match = ALL_COMMANDS.find((c) => c.startsWith(trimmed));
      if (match) {
        e.preventDefault();
        setInput(match);
      }
    }
  };

  const focusInput = () => {
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--night-text)] shadow-[8px_8px_0_rgba(18,20,24,0.16)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--night-rule)] bg-[#191d24] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <span className="mono inline-flex items-center gap-1.5 text-xs text-[var(--night-muted)]">
            <Terminal size={13} className="text-[var(--night-red)]" aria-hidden="true" />
            r4f@kali:~/case-rjc-2026
          </span>
        </div>
        <div className="mono flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="border border-[var(--night-rule)] bg-[#121418] px-2 py-0.5 text-[11px] text-[var(--night-muted)] transition-colors hover:border-[var(--night-red)] hover:text-white"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        onClick={focusInput}
        className="mono h-56 cursor-text space-y-1.5 overflow-y-auto p-4 text-xs sm:p-5 sm:text-[13px]"
      >
        {entries.length === 0 && (
          <p className="text-[var(--night-muted)]">Terminal cleared. Click a command button above or type &quot;help&quot;.</p>
        )}
        {entries.map((entry, idx) => {
          if (entry.kind === 'cmd') {
            return (
              <p key={idx} className="text-[var(--night-text)]">
                <span className="text-[var(--night-red)]">r4f@kali</span>
                <span className="text-[var(--night-muted)]">:~/case-rjc-2026$ </span>
                {entry.text}
              </p>
            );
          }
          const color =
            entry.kind === 'signal'
              ? 'text-emerald-400'
              : entry.kind === 'ok'
                ? 'text-[#ff8a80]'
                : entry.kind === 'warn'
                  ? 'text-amber-300'
                  : 'text-[var(--night-muted)]';
          return (
            <p key={idx} className={color}>
              {entry.text}
            </p>
          );
        })}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
          }}
          className="flex items-center gap-1.5 pt-1"
        >
          <label htmlFor="ops-terminal-input" className="shrink-0">
            <span className="text-[var(--night-red)]">r4f@kali</span>
            <span className="text-[var(--night-muted)]">:~$</span>
          </label>
          <input
            ref={inputRef}
            id="ops-terminal-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='type "help" or click a button...'
            className="w-full bg-transparent text-[var(--night-text)] placeholder:text-[var(--night-muted)]/60 focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
          <a
            href={emailHref}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="hidden shrink-0 text-[11px] text-[var(--night-muted)] underline decoration-[var(--night-red)] underline-offset-4 hover:text-white sm:inline"
          >
            ping
          </a>
        </form>
      </div>
    </motion.div>
  );
}
