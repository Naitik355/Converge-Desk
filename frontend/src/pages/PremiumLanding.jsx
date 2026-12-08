import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  FileText,
  ListChecks,
  Menu,
  Moon,
  Plus,
  Shapes,
  Sparkles,
  Sun,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/common/Button';
import { AnimatedNumber } from '../motion/AnimatedNumber';
import { Reveal, Stagger, StaggerItem, ease, spring } from '../motion';

const CONTAINER = 'mx-auto w-full max-w-[1240px] px-6 sm:px-10';
const SECTION = 'py-16 md:py-24';

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const Mark = ({ size = 34 }) => (
  <span
    className="flex items-center justify-center rounded-[10px] bg-[var(--ink)] text-[var(--on-ink)]"
    style={{ width: size, height: size }}
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 5.5h7.5M3 10.5h5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12.25" cy="10.5" r="1.7" fill="var(--gold)" />
    </svg>
  </span>
);

const SplitWords = ({ text, delay = 0, accent = [] }) => (
  <>
    {text.split(' ').map((w, i) => (
      <span key={i} className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.12em]">
        <motion.span
          className={`inline-block ${accent.includes(i) ? 'sx-serif-italic' : ''}`}
          initial={{ y: '115%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.95, delay: delay + i * 0.08, ease }}
        >
          {w}
        </motion.span>
      </span>
    ))}
  </>
);

const SectionHead = ({ eyebrow, title, body, center = false }) => (
  <Reveal className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
    <p className="sx-eyebrow">{eyebrow}</p>
    <h2 className="sx-display-l mt-4 text-[clamp(2.2rem,4.6vw,3.6rem)]">{title}</h2>
    {body && <p className="mt-5 text-[17px] leading-relaxed text-[var(--text-secondary)]">{body}</p>}
  </Reveal>
);

const SpotCard = ({ children, className = '' }) => {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      whileHover={{ y: -5 }}
      transition={spring.soft}
      className={`sx-spotlight rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lift)] ${className}`}
    >
      <div className="relative h-full">{children}</div>
    </motion.div>
  );
};

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-[var(--gold)]"
    />
  );
};

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

const NAV = [
  ['Platform', '#platform'],
  ['Workflow', '#workflow'],
  ['Live demo', '#demo'],
  ['FAQ', '#faq'],
];

const Navbar = ({ onStart, isAuthenticated }) => {
  const navigate = useNavigate();
  const { isDark, cycleTheme } = useTheme();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled
          ? 'border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] backdrop-blur-xl'
          : 'border-b border-transparent'
      }`}
    >
      <div className={`${CONTAINER} flex h-[76px] items-center justify-between`}>
        <button onClick={() => navigate('/')} className="flex cursor-pointer items-center gap-3">
          <Mark />
          <span className="font-display text-[18px] font-bold tracking-[-0.04em]">ConvergeDesk</span>
        </button>

        <nav className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
          {NAV.map(([label, href]) => (
            <a
              key={label}
              href={href}
              onMouseEnter={() => setHovered(label)}
              className="relative px-5 py-2.5 font-display text-[14.5px] font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {hovered === label && (
                <motion.span
                  layoutId="nav-hover"
                  className="absolute inset-0 rounded-full bg-[var(--surface-inset)]"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">{label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={cycleTheme}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-inset)]"
            aria-label="Toggle theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'm' : 's'}
                initial={{ rotate: -80, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 80, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
              >
                {isDark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
              </motion.span>
            </AnimatePresence>
          </button>
          {!isAuthenticated && (
            <Button variant="ghost" shape="pill" className="hidden sm:inline-flex" onClick={() => navigate('/login')}>
              Sign in
            </Button>
          )}
          <Button shape="pill" className="hidden sm:inline-flex" rightIcon={<ArrowRight className="h-4 w-4" />} onClick={onStart}>
            {isAuthenticated ? 'Open workspace' : 'Get started'}
          </Button>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full md:hidden"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--surface)] md:hidden"
          >
            <div className="flex flex-col gap-1 p-5">
              {NAV.map(([label, href]) => (
                <a key={label} href={href} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3.5 font-display text-[16px] font-semibold hover:bg-[var(--surface-inset)]">
                  {label}
                </a>
              ))}
              <Button size="lg" shape="pill" className="mt-3 w-full" onClick={onStart}>
                {isAuthenticated ? 'Open workspace' : 'Get started'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

/* ------------------------------------------------------------------ */
/* Hero product mock (flattens as you scroll)                          */
/* ------------------------------------------------------------------ */

const BARS = [38, 62, 48, 80, 56, 92, 70];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const ProductMock = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 92%', 'start 25%'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const satY = useTransform(scrollYProgress, [0, 1], [90, 0]);
  const satY2 = useTransform(scrollYProgress, [0, 1], [-60, 0]);

  return (
    <div ref={ref} className="relative mx-auto mt-14 max-w-[1080px] text-left [perspective:1600px]">
      <motion.div style={{ y: satY }} className="absolute -left-6 bottom-12 z-20 hidden lg:block">
        <motion.div
          initial={{ opacity: 0, x: -30, rotate: 0 }}
          animate={{ opacity: 1, x: 0, rotate: -5 }}
          transition={{ duration: 1, delay: 1.1, ease }}
          className="w-[240px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-[var(--shadow-lift)]"
        >
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">Latest decision</p>
          <p className="mt-2 font-display text-[15px] font-bold tracking-[-0.02em]">Ship collaborative editor</p>
          <div className="mt-3.5 flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {['var(--accent)', 'var(--gold)', 'var(--info)'].map((c) => (
                <span key={c} className="h-5 w-5 rounded-full border-2 border-[var(--surface)]" style={{ background: c }} />
              ))}
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">3 approved</span>
          </div>
        </motion.div>
      </motion.div>

      <motion.div style={{ y: satY2 }} className="absolute -right-6 top-28 z-20 hidden lg:block">
        <motion.div
          initial={{ opacity: 0, x: 30, rotate: 0 }}
          animate={{ opacity: 1, x: 0, rotate: 4 }}
          transition={{ duration: 1, delay: 1.25, ease }}
          className="w-[230px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-[var(--shadow-lift)]"
        >
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]">
            <Video className="h-3.5 w-3.5 text-[var(--accent)]" /> Standup · live
          </div>
          <div className="mt-3.5 flex -space-x-2">
            {[0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.35 }}
                className="h-8 w-8 rounded-full border-2 border-[var(--surface)] bg-[var(--surface-inset)]"
              />
            ))}
          </div>
          <p className="mt-3.5 text-[11px] text-[var(--text-muted)]">Board and doc stay on screen</p>
        </motion.div>
      </motion.div>

      <motion.div
        style={{ rotateX, scale, transformOrigin: '50% 100%' }}
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.55, ease }}
        className="overflow-hidden rounded-[26px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-lift)]"
      >
        <div className="flex h-12 items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-raised)] px-5">
          <div className="flex gap-1.5">
            {['#d9a38d', '#e1c58a', '#a9c3a5'].map((c) => (
              <span key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <div className="mx-auto flex h-7 w-60 items-center justify-center rounded-lg bg-[var(--surface-inset)] text-[11px] text-[var(--text-muted)]">
            app.convergedesk.com
          </div>
        </div>

        <div className="grid grid-cols-[176px_1fr] max-md:grid-cols-1">
          <div className="hidden border-r border-[var(--border-subtle)] p-4 md:block">
            {['Dashboard', 'Projects', 'Tasks', 'Documents', 'Whiteboards', 'Code'].map((n, i) => (
              <div
                key={n}
                className={`relative mb-1 rounded-lg px-3.5 py-2.5 font-display text-[12.5px] font-semibold ${
                  i === 0 ? 'bg-[var(--surface-inset)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {i === 0 && <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-[var(--gold)]" />}
                {n}
              </div>
            ))}
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ['Active projects', 12],
                ['Tasks this week', 48],
                ['Docs edited', 27],
              ].map(([l, v], i) => (
                <motion.div
                  key={l}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.1, duration: 0.6, ease }}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
                >
                  <p className="text-[11.5px] font-semibold text-[var(--text-muted)]">{l}</p>
                  <p className="mt-2.5 font-serif-display text-[38px] leading-none tracking-[-0.04em]">
                    <AnimatedNumber value={v} duration={1.4} />
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
              <div className="rounded-2xl border border-[var(--border-subtle)] p-5">
                <div className="mb-5 flex items-center justify-between">
                  <p className="font-display text-[14px] font-bold tracking-[-0.02em]">Team activity</p>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--accent)]">This week</span>
                </div>
                <div className="flex h-32 items-end gap-3">
                  {BARS.map((h, i) => (
                    <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
                      <div className="flex w-full flex-1 items-end">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 0.9, delay: 1.2 + i * 0.07, ease }}
                          className={`w-full rounded-md ${i === 5 ? 'bg-[var(--accent)]' : 'sx-hatch text-[var(--border-strong)]'}`}
                          style={i === 5 ? undefined : { backgroundColor: 'var(--surface-inset)' }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-[var(--text-muted)]">{DAYS[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] p-5">
                <p className="mb-4 font-display text-[14px] font-bold tracking-[-0.02em]">Up next</p>
                {['Review editor prototype', 'Launch checklist', 'Architecture board'].map((t, i) => (
                  <motion.div
                    key={t}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.4 + i * 0.1, duration: 0.5, ease }}
                    className="mb-2.5 flex items-center gap-3 rounded-xl bg-[var(--surface-raised)] px-3.5 py-2.5"
                  >
                    <span className={`h-2 w-2 rounded-full ${i === 0 ? 'bg-[var(--gold)]' : 'bg-[var(--border-strong)]'}`} />
                    <span className="truncate text-[12px] font-medium">{t}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Marquee                                                             */
/* ------------------------------------------------------------------ */

const MARQUEE = ['Real-time documents', 'Kanban boards', 'Infinite whiteboards', 'In-browser IDE', 'Video meetings', 'AI assistant', 'Role-based sharing', 'Project invitations'];

const Marquee = () => (
  <div className="relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--surface-raised)] py-5 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
    <motion.div className="flex w-max gap-14" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 42, ease: 'linear', repeat: Infinity }}>
      {[...MARQUEE, ...MARQUEE].map((m, i) => (
        <span key={i} className="font-serif-display flex items-center gap-14 text-[22px] italic text-[var(--text-secondary)]">
          {m}
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
        </span>
      ))}
    </motion.div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Scroll-scrubbed statement                                           */
/* ------------------------------------------------------------------ */

const STATEMENT =
  "Great work doesn't happen inside one tool. It happens between them. ConvergeDesk puts the document, the plan, the canvas, the code and the conversation in one room.";
const HIGHLIGHT = ['between', 'one', 'room.'];

const ScrubWord = ({ word, progress, range }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const hl = HIGHLIGHT.includes(word);
  return (
    <motion.span style={{ opacity }} className={`mr-[0.26em] inline-block ${hl ? 'sx-serif-italic' : ''}`}>
      {word}
    </motion.span>
  );
};

const Statement = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const words = STATEMENT.split(' ');
  return (
    <section ref={ref} className={`${CONTAINER} ${SECTION}`}>
      <p className="sx-eyebrow mb-6">Why ConvergeDesk</p>
      <p className="font-serif-display max-w-[1020px] text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.18] tracking-[-0.03em]">
        {words.map((w, i) => {
          const start = i / words.length;
          return <ScrubWord key={i} word={w} progress={scrollYProgress} range={[start, Math.min(1, start + 1.6 / words.length)]} />;
        })}
      </p>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Bento visuals                                                       */
/* ------------------------------------------------------------------ */

const DocVisual = () => (
  <div className="relative mt-8 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5">
    {[88, 100, 72, 94].map((w, i) => (
      <motion.div key={i} initial={{ width: 0 }} whileInView={{ width: `${w}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.15 * i, ease }} className="h-2.5 rounded-full bg-[var(--border-strong)]" />
    ))}
    <motion.span animate={{ x: [0, 90, 40, 0], y: [0, 14, -10, 0] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-12 top-5 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-contrast)]">
      Maya
    </motion.span>
    <motion.span animate={{ x: [0, -70, -20, 0], y: [0, -8, 18, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} className="absolute right-28 top-14 rounded-md bg-[var(--gold)] px-2 py-0.5 text-[10px] font-bold text-white">
      Jon
    </motion.span>
  </div>
);

const KanbanVisual = () => (
  <div className="mt-8 grid grid-cols-3 gap-2.5">
    {[2, 3, 1].map((n, c) => (
      <div key={c} className="rounded-xl bg-[var(--surface-inset)] p-2">
        {Array.from({ length: n }).map((_, k) => (
          <motion.div key={k} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 * (c * 2 + k), duration: 0.5, ease }} className="mb-2 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)]" />
        ))}
      </div>
    ))}
  </div>
);

const CanvasVisual = () => (
  <svg viewBox="0 0 220 110" className="mt-8 w-full" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round">
    <motion.rect x="12" y="14" width="64" height="38" rx="8" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
    <motion.circle cx="160" cy="34" r="22" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.3 }} />
    <motion.path d="M76 33 C108 33 110 34 138 34" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.9 }} />
    <motion.path d="M44 52 C44 84 90 88 150 88" stroke="var(--gold)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 1.2 }} />
  </svg>
);

const CODE_LINES = [
  ['const', ' doc ', '= ', 'await ', 'openDoc()'],
  ['tasks', '.link(', 'doc', ')'],
  ['deploy', '()'],
];
const CodeVisual = () => (
  <div className="mt-8 rounded-2xl bg-[var(--deep-2)] p-5 font-mono text-[12px] leading-7 text-[var(--on-deep)]/80">
    {CODE_LINES.map((l, i) => (
      <motion.div key={i} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 * i, duration: 0.5 }}>
        <span className="mr-3 text-[var(--on-deep)]/25">{i + 1}</span>
        <span className="text-[#e0a272]">{l[0]}</span>
        {l.slice(1).join('')}
      </motion.div>
    ))}
    <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} className="ml-6 inline-block h-4 w-1.5 translate-y-0.5 bg-[#8dbb9c]" />
  </div>
);

const MeetVisual = () => (
  <div className="mt-8 flex items-center gap-4">
    <div className="flex -space-x-2.5">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.4 }} className="h-11 w-11 rounded-full border-2 border-[var(--surface)] bg-[var(--surface-inset)]" />
      ))}
    </div>
    <span className="flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--accent)]">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" /> In call
    </span>
  </div>
);

const AiVisual = () => (
  <div className="mt-8 max-w-lg space-y-2.5">
    <div className="ml-auto w-4/5 rounded-2xl rounded-br-md bg-[var(--surface-inset)] px-4 py-2.5 text-[12.5px] text-[var(--text-secondary)]">Summarize this week's decisions</div>
    <div className="w-[92%] rounded-2xl rounded-bl-md border border-[var(--border-subtle)] px-4 py-2.5 text-[12.5px] text-[var(--text-secondary)]">
      <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[var(--gold)]" />
      3 specs approved, 8 tasks moved to review.
    </div>
  </div>
);

const MODULES = [
  { icon: FileText, label: 'Documents', title: 'Writing that stays in the room', body: 'Specs, decisions and meeting notes live beside the work, edited together in real time.', visual: <DocVisual />, span: 'lg:col-span-4' },
  { icon: ListChecks, label: 'Tasks', title: 'A plan everyone can act on', body: 'Board or list, priority or deadline. No spreadsheets.', visual: <KanbanVisual />, span: 'lg:col-span-2' },
  { icon: Shapes, label: 'Whiteboards', title: 'Think before the ticket exists', body: 'Sketch the system, then turn the diagram into the thing you ship.', visual: <CanvasVisual />, span: 'lg:col-span-2' },
  { icon: Code2, label: 'Code', title: 'An IDE with the context attached', body: 'Files, tabs and a live editor next to the spec that explains why.', visual: <CodeVisual />, span: 'lg:col-span-2' },
  { icon: Video, label: 'Meetings', title: 'Talk without leaving the work', body: 'Start a call from any project and keep everything on screen.', visual: <MeetVisual />, span: 'lg:col-span-2' },
  { icon: Sparkles, label: 'AI assistant', title: 'Answers from your own workspace', body: 'Ask about projects, tasks and decisions in plain language.', visual: <AiVisual />, span: 'lg:col-span-6' },
];

/* ------------------------------------------------------------------ */
/* Sticky workflow                                                     */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Use cases + highlights (fills the space under the bento)            */
/* ------------------------------------------------------------------ */

const USE_CASES = [
  { who: 'Product teams', title: 'Specs that turn into plans', body: 'Write the spec, break it into tasks and track the release without leaving the page.', tags: ['Documents', 'Tasks'] },
  { who: 'Engineering', title: 'Code with the context attached', body: 'Open the editor beside the decision that explains it, and talk it through in a call.', tags: ['Code', 'Meetings'] },
  { who: 'Design & ops', title: 'Whiteboards that become work', body: 'Sketch the flow together, then drop the outcome straight onto the board.', tags: ['Whiteboards', 'AI assistant'] },
];

const HIGHLIGHTS = [
  ['Real-time sync', 'Edits appear for everyone as they happen.'],
  ['Role-based sharing', 'Owner, editor and viewer access per project.'],
  ['Invite by link', 'Bring teammates into a project in one click.'],
  ['Runs in the browser', 'Nothing to install, on any laptop.'],
];

const UseCases = () => (
  <section className={`${CONTAINER} pb-16 md:pb-24`}>
    <SectionHead eyebrow="Built for teams" title="One room, whatever your role." />
    <Stagger className="mt-12 grid gap-5 md:grid-cols-3" gap={0.1}>
      {USE_CASES.map((u) => (
        <StaggerItem key={u.who}>
          <SpotCard className="h-full p-8">
            <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.16em] text-[var(--gold)]">{u.who}</p>
            <h3 className="font-serif-display mt-4 text-[28px] leading-[1.1] tracking-[-0.03em]">{u.title}</h3>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">{u.body}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {u.tags.map((t) => (
                <span key={t} className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-display text-[12px] font-semibold text-[var(--accent)]">
                  {t}
                </span>
              ))}
            </div>
          </SpotCard>
        </StaggerItem>
      ))}
    </Stagger>
    <Stagger className="mt-12 grid gap-x-8 gap-y-8 border-t border-[var(--border-subtle)] pt-10 sm:grid-cols-2 lg:grid-cols-4" gap={0.08}>
      {HIGHLIGHTS.map(([t, b]) => (
        <StaggerItem key={t}>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]">
            <Check className="h-4 w-4" strokeWidth={3} />
          </span>
          <p className="mt-4 font-display text-[16px] font-bold tracking-[-0.02em]">{t}</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--text-muted)]">{b}</p>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

/* ------------------------------------------------------------------ */
/* Horizontal pinned workflow: 1px of scroll = 1px of sideways travel   */
/* ------------------------------------------------------------------ */

const CARD_W = 'min(88vw, 840px)';

const NoteChip = ({ children, rotate, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 14, rotate: 0 }}
    whileInView={{ opacity: 1, y: 0, rotate }}
    viewport={{ once: true }}
    transition={{ duration: 0.7, delay, ease }}
    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 text-[13px] font-medium shadow-[var(--shadow-sm)]"
  >
    {children}
  </motion.div>
);

const CaptureVisual = () => (
  <div className="flex h-full flex-col justify-center gap-3">
    <NoteChip rotate={-2.5}>💡 Idea: one shared inbox for requests</NoteChip>
    <div className="pl-6"><NoteChip rotate={1.8} delay={0.1}>❓ Who owns the launch checklist?</NoteChip></div>
    <NoteChip rotate={-1.2} delay={0.2}>✏️ Sketch: onboarding flow</NoteChip>
  </div>
);

const ShapeVisual = () => (
  <div className="relative flex h-full flex-col justify-center">
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
      <div className="mb-4 h-3.5 w-2/3 rounded-full bg-[var(--text-primary)]/80" />
      {[100, 92, 78, 96, 60].map((w, i) => (
        <div key={i} className="mb-2.5 h-2 rounded-full bg-[var(--border-strong)]" style={{ width: `${w}%` }} />
      ))}
    </div>
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -right-2 bottom-3 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-[12px] font-semibold text-[var(--accent-contrast)] shadow-[var(--shadow-lift)]"
    >
      Maya: Looks good, approve?
    </motion.div>
  </div>
);

const PlanVisual = () => (
  <div className="flex h-full flex-col justify-center gap-2.5">
    {[
      ['Write launch notes', 'High', true],
      ['Review editor prototype', 'Medium', false],
      ['QA the invite flow', 'Low', false],
    ].map(([t, pr, done], i) => (
      <div key={t} className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 shadow-[var(--shadow-xs)]">
        <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${done ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-[var(--border-strong)]'}`}>
          {done && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
        <span className={`flex-1 text-[13px] font-medium ${done ? 'text-[var(--text-muted)] line-through' : ''}`}>{t}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${i === 0 ? 'bg-[var(--error-soft)] text-[var(--error)]' : i === 1 ? 'bg-[var(--warning-soft)] text-[var(--warning)]' : 'bg-[var(--surface-inset)] text-[var(--text-muted)]'}`}>{pr}</span>
      </div>
    ))}
  </div>
);

const BuildVisual = () => (
  <div className="flex h-full flex-col justify-center">
    <div className="rounded-xl bg-[var(--deep-2)] p-5 font-mono text-[12.5px] leading-7 text-[var(--on-deep)]/80">
      <div><span className="mr-3 text-[var(--on-deep)]/25">1</span><span className="text-[#e0a272]">import</span> {'{ plan }'} <span className="text-[#e0a272]">from</span> './launch'</div>
      <div><span className="mr-3 text-[var(--on-deep)]/25">2</span><span className="text-[#e0a272]">await</span> plan.tasks.forEach(ship)</div>
      <div><span className="mr-3 text-[var(--on-deep)]/25">3</span>deploy(<span className="text-[#8dbb9c]">'v2.4'</span>)</div>
    </div>
    <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-[11.5px] font-bold text-[var(--accent)]">
      <FileText className="h-3.5 w-3.5" /> Linked to Launch plan.doc
    </div>
  </div>
);

const WORKFLOW_RAIL = [
  { n: '01', title: 'Capture', body: 'Start with the raw thought: a note, a canvas, a half-formed idea. No template required.', bullets: ['Quick notes and canvases', 'Everything lands in one place'], icon: FileText, visual: <CaptureVisual /> },
  { n: '02', title: 'Shape', body: 'Turn it into a document the team can read, comment on and trust.', bullets: ['Edit together in real time', 'Comment and approve in context'], icon: Shapes, visual: <ShapeVisual /> },
  { n: '03', title: 'Plan', body: 'Break the decision into tasks with owners, priorities and dates everyone can see.', bullets: ['Board or list views', 'Priorities and due dates'], icon: ListChecks, visual: <PlanVisual /> },
  { n: '04', title: 'Build', body: 'Move into the code workspace while the plan stays one click away.', bullets: ['In-browser editor', 'Specs linked to the code'], icon: Code2, visual: <BuildVisual /> },
];

const WorkflowRail = () => {
  const outer = useRef(null);
  const track = useRef(null);
  const [dims, setDims] = useState({ shift: 0, hold: 0 });
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });

  useEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDims({
        shift: Math.max(0, track.current.scrollWidth - window.innerWidth),
        hold: Math.round(window.innerHeight * 0.3),
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // travel finishes (last card centred) before the pinned section ends, then holds briefly
  const end = dims.shift / (dims.shift + dims.hold || 1);
  const x = useTransform(scrollYProgress, (v) => -Math.min(1, v / (end || 1)) * dims.shift);
  const barRaw = useTransform(scrollYProgress, (v) => Math.min(1, v / (end || 1)));
  const bar = useSpring(barRaw, { stiffness: 140, damping: 28 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const f = Math.min(1, v / (end || 1));
    setActive(Math.round(f * (WORKFLOW_RAIL.length - 1)));
  });

  return (
    <section
      id="workflow"
      ref={outer}
      className="relative border-y border-[var(--border-subtle)] bg-[var(--surface-raised)]"
      style={{ height: `calc(100vh + ${dims.shift + dims.hold}px)` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16">
        <div className={`${CONTAINER} mb-8 flex flex-wrap items-end justify-between gap-6`}>
          <div className="max-w-xl">
            <p className="sx-eyebrow">The workflow</p>
            <h2 className="sx-display-l mt-3 text-[clamp(2.1rem,4.2vw,3.4rem)]">From first thought to first release.</h2>
          </div>
          <span className="font-serif-display text-[44px] leading-none tracking-[-0.04em] tabular-nums">
            0{active + 1}
            <span className="text-[var(--text-muted)]">/0{WORKFLOW_RAIL.length}</span>
          </span>
        </div>

        <motion.div
          ref={track}
          style={{ x, paddingLeft: `calc(50vw - ${CARD_W} / 2)`, paddingRight: `calc(50vw - ${CARD_W} / 2)` }}
          className="flex w-max gap-7"
        >
          {WORKFLOW_RAIL.map((c, i) => {
            const Icon = c.icon;
            return (
              <div
                key={c.n}
                style={{ width: CARD_W }}
                className={`relative grid shrink-0 gap-8 overflow-hidden rounded-[32px] border p-8 transition-[border-color,box-shadow,background-color,opacity,transform] duration-500 sm:grid-cols-[1.05fr_1fr] sm:p-11 ${
                  i === active
                    ? 'border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-lift)]'
                    : 'scale-[0.97] border-[var(--border-subtle)] bg-[var(--surface)]/70 opacity-80'
                }`}
              >
                <div className="flex flex-col">
                  <div className="flex items-center justify-between">
                    <span className="font-serif-display text-[80px] leading-none tracking-[-0.05em] text-[var(--gold)]">{c.n}</span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-7 font-display text-[34px] font-bold tracking-[-0.045em]">{c.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-[var(--text-secondary)]">{c.body}</p>
                  <ul className="mt-6 space-y-2.5">
                    {c.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-3 text-[14.5px] font-medium">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="hidden min-h-[300px] rounded-2xl bg-[var(--surface-inset)] p-5 sm:block">{c.visual}</div>
              </div>
            );
          })}
        </motion.div>

        <div className={`${CONTAINER} mt-9 flex items-center gap-5`}>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--border-subtle)]">
            <motion.div style={{ scaleX: bar, transformOrigin: '0% 50%' }} className="h-full w-full rounded-full bg-[var(--accent)]" />
          </div>
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Keep scrolling <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQ = [
  ['What is ConvergeDesk?', 'A single workspace for documents, tasks, whiteboards, code and meetings, so a team can move from the first idea to implementation without switching tools.'],
  ['Can my whole team work at the same time?', 'Yes. Documents and whiteboards are collaborative in real time, and you can invite teammates to a project with the access level you choose.'],
  ['Do I need to install anything?', 'No. Everything runs in the browser, including the code workspace and video meetings.'],
  ['Is there a light and dark mode?', 'Yes. Switch at any time from the toggle in the top bar; your choice is remembered.'],
];

const FaqItem = ({ q, a, open, onToggle }) => (
  <div className="border-b border-[var(--border-subtle)]">
    <button onClick={onToggle} className="flex w-full cursor-pointer items-center justify-between gap-8 py-7 text-left">
      <span className="font-serif-display text-[22px] tracking-[-0.02em] sm:text-[25px]">{q}</span>
      <motion.span animate={{ rotate: open ? 45 : 0, backgroundColor: open ? 'var(--ink)' : 'rgba(0,0,0,0)', color: open ? 'var(--on-ink)' : 'var(--text-primary)' }} transition={spring.snappy} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)]">
        <Plus className="h-5 w-5" />
      </motion.span>
    </button>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
          <p className="max-w-2xl pb-8 text-[16.5px] leading-relaxed text-[var(--text-secondary)]">{a}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

const FOOTER_COLS = [
  ['Product', [['Platform', '#platform'], ['Workflow', '#workflow'], ['Live demo', '#demo'], ['FAQ', '#faq']]],
  ['Workspace', [['Documents', '#platform'], ['Tasks', '#platform'], ['Whiteboards', '#platform'], ['Code', '#platform']]],
  ['Account', [['Sign in', '/login'], ['Create account', '/signup']]],
];

const Footer = ({ navigate }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const markY = useTransform(scrollYProgress, [0, 1], ['35%', '0%']);
  const markOpacity = useTransform(scrollYProgress, [0, 0.7], [0, 1]);

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--surface-raised)]">
      <div className={`${CONTAINER} grid gap-12 pb-12 pt-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]`}>
        <div>
          <div className="flex items-center gap-3">
            <Mark size={38} />
            <span className="font-display text-[20px] font-bold tracking-[-0.04em]">ConvergeDesk</span>
          </div>
          <p className="font-serif-display mt-6 max-w-xs text-[26px] leading-[1.2] tracking-[-0.025em]">
            One workspace, <span className="sx-serif-italic">from idea to implementation.</span>
          </p>
          <div className="mt-8">
            <Button variant="brand" shape="pill" rightIcon={<ArrowUpRight className="h-4 w-4" />} onClick={() => navigate('/signup')}>
              Get started
            </Button>
          </div>
        </div>
        {FOOTER_COLS.map(([h, links]) => (
          <div key={h}>
            <p className="font-mono text-[11.5px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">{h}</p>
            <ul className="mt-6 space-y-3.5">
              {links.map(([l, href]) => (
                <li key={l}>
                  <a
                    href={href}
                    onClick={(e) => {
                      if (href.startsWith('/')) {
                        e.preventDefault();
                        navigate(href);
                      }
                    }}
                    className="group relative inline-block font-display text-[16px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {l}
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[var(--gold)] transition-transform duration-300 group-hover:scale-x-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={`${CONTAINER} flex items-center justify-between border-t border-[var(--border-subtle)] py-6`}>
        <p className="text-[13px] text-[var(--text-muted)]">© {new Date().getFullYear()} ConvergeDesk. All rights reserved.</p>
        <motion.button
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-4 font-display text-[13px] font-semibold hover:bg-[var(--surface-hover)]"
        >
          Back to top <ArrowUp className="h-4 w-4" />
        </motion.button>
      </div>

      <motion.div style={{ y: markY, opacity: markOpacity }} className="pointer-events-none select-none overflow-hidden px-4 pb-0 text-center">
        <p className="font-serif-display -mb-[0.2em] text-[clamp(4rem,17vw,16rem)] leading-[0.85] tracking-[-0.06em] text-[var(--text-primary)] opacity-[0.07]">
          ConvergeDesk
        </p>
      </motion.div>
    </footer>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Hero fillers: floating activity cards + tool dock                    */
/* ------------------------------------------------------------------ */

const FloatNote = ({ side, top, delay, depth, progress, rotate = 0, children }) => {
  const y = useTransform(progress, [0, 1], [0, depth]);
  return (
    <motion.div
      style={{ y, top, [side]: '3.5%' }}
      className="pointer-events-none absolute z-10 hidden xl:block"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotate: 0 }}
        animate={{ opacity: 1, scale: 1, rotate }}
        transition={{ duration: 0.9, delay, ease }}
      >
        <motion.div
          animate={{ y: [0, -9, 0] }}
          transition={{ duration: 6 + delay * 2, repeat: Infinity, ease: 'easeInOut', delay }}
          className="flex w-[218px] items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 shadow-[var(--shadow-lift)]"
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const NoteIcon = ({ children, tone = 'accent' }) => (
  <span
    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
      tone === 'gold' ? 'bg-[var(--gold-soft)] text-[var(--gold)]' : 'bg-[var(--accent-soft)] text-[var(--accent)]'
    }`}
  >
    {children}
  </span>
);

const HeroFloaters = ({ progress }) => (
  <>
    <FloatNote side="left" top="190px" delay={1.3} depth={-70} progress={progress} rotate={-3}>
      <NoteIcon><Check className="h-5 w-5" strokeWidth={2.6} /></NoteIcon>
      <span className="text-left">
        <span className="block font-display text-[13px] font-bold leading-tight">Spec approved</span>
        <span className="block text-[11.5px] text-[var(--text-muted)]">Synced to the board</span>
      </span>
    </FloatNote>
    <FloatNote side="left" top="360px" delay={1.55} depth={-130} progress={progress} rotate={2}>
      <NoteIcon tone="gold"><FileText className="h-5 w-5" /></NoteIcon>
      <span className="text-left">
        <span className="block font-display text-[13px] font-bold leading-tight">Maya is typing…</span>
        <span className="block text-[11.5px] text-[var(--text-muted)]">Launch plan.doc</span>
      </span>
    </FloatNote>
    <FloatNote side="right" top="170px" delay={1.4} depth={-100} progress={progress} rotate={3}>
      <NoteIcon tone="gold"><Video className="h-5 w-5" /></NoteIcon>
      <span className="text-left">
        <span className="block font-display text-[13px] font-bold leading-tight">Standup in 5 min</span>
        <span className="block text-[11.5px] text-[var(--text-muted)]">4 teammates joining</span>
      </span>
    </FloatNote>
    <FloatNote side="right" top="340px" delay={1.65} depth={-60} progress={progress} rotate={-2}>
      <NoteIcon><ListChecks className="h-5 w-5" /></NoteIcon>
      <span className="text-left">
        <span className="block font-display text-[13px] font-bold leading-tight">3 tasks in review</span>
        <span className="block text-[11.5px] text-[var(--text-muted)]">Release 2.4</span>
      </span>
    </FloatNote>
  </>
);

const DOCK = [
  [FileText, 'Documents'],
  [ListChecks, 'Tasks'],
  [Shapes, 'Whiteboards'],
  [Code2, 'Code'],
  [Video, 'Meetings'],
  [Sparkles, 'AI assistant'],
];

const ToolDock = () => (
  <motion.div
    initial="hidden"
    animate="show"
    variants={{ hidden: {}, show: { transition: { delayChildren: 1.6, staggerChildren: 0.07 } } }}
    className="mx-auto mt-10 flex max-w-[760px] flex-wrap items-center justify-center gap-3"
  >
    {DOCK.map(([Icon, label]) => (
      <motion.a
        key={label}
        href="#platform"
        variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
        whileHover={{ y: -3 }}
        className="group flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] py-2 pl-2.5 pr-4 font-display text-[13.5px] font-semibold shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--border-strong)]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-contrast)]">
          <Icon className="h-3.5 w-3.5" />
        </span>
        {label}
      </motion.a>
    ))}
  </motion.div>
);

export const PremiumLanding = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const heroRef = useRef(null);
  const [faqOpen, setFaqOpen] = useState(0);

  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const glowY = useTransform(heroP, [0, 1], [0, 180]);
  const heroFade = useTransform(heroP, [0, 0.6], [1, 0.2]);

  const [tasks, setTasks] = useState([
    { id: 1, text: 'Finalize the workspace spec', done: true },
    { id: 2, text: 'Review the editor prototype', done: false },
    { id: 3, text: 'Prep the launch checklist', done: false },
  ]);
  const [newTask, setNewTask] = useState('');
  const pct = tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : 0;

  useEffect(() => {
    document.title = 'ConvergeDesk — One workspace from idea to implementation';
  }, []);

  const start = () => navigate(isAuthenticated ? '/projects' : '/signup');
  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks((p) => [...p, { id: Date.now(), text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  return (
    <div className="no-select min-h-screen overflow-x-clip bg-[var(--canvas)] text-[var(--text-primary)]">
      <ScrollProgress />
      <Navbar onStart={start} isAuthenticated={isAuthenticated} />

      {/* ============ HERO ============ */}
      <section ref={heroRef} className="relative pb-14 pt-32 md:pt-40">
        <div className="sx-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[820px]" />
        <motion.div style={{ y: glowY, background: 'var(--glow-green)' }} className="pointer-events-none absolute left-1/2 top-12 h-[560px] w-[980px] -translate-x-1/2" aria-hidden="true" />

        <HeroFloaters progress={heroP} />

        <div className={`${CONTAINER} relative text-center`}>
          <motion.div style={{ opacity: heroFade }}>
            <motion.a
              href="#platform"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease }}
              className="group inline-flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] py-2 pl-2.5 pr-4 font-display text-[13.5px] font-semibold shadow-[var(--shadow-xs)]"
            >
              <span className="rounded-full bg-[var(--gold)] px-2.5 py-1 text-[11px] font-bold text-white">New</span>
              Docs, tasks, canvas, code and calls in one place
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </motion.a>

            <h1 className="sx-display-xl mx-auto mt-8 max-w-[980px] text-[clamp(3rem,8.4vw,6.6rem)]">
              <SplitWords text="One workspace for every stage of the work." delay={0.25} accent={[1, 7]} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1, ease }}
              className="mx-auto mt-7 max-w-[620px] text-[18px] leading-relaxed text-[var(--text-secondary)]"
            >
              Plan, write, sketch, build and meet without switching tools. ConvergeDesk keeps every decision connected to the work it started.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.15, ease }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4"
            >
              <Button size="xl" shape="pill" font="serif" rightIcon={<ArrowRight className="h-5 w-5" />} onClick={start}>
                {isAuthenticated ? 'Open your workspace' : 'Start for free'}
              </Button>
              <Button size="xl" shape="pill" variant="secondary" font="serif" onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}>
                Try the live demo
              </Button>
            </motion.div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} className="mt-6 font-mono text-[11.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              No credit card required · Works in your browser
            </motion.p>
            <ToolDock />
          </motion.div>

          <ProductMock />
        </div>
      </section>

      <Marquee />
      <Statement />

      {/* ============ PLATFORM ============ */}
      <section id="platform" className={`${CONTAINER} scroll-mt-20 pb-16 md:pb-24`}>
        <SectionHead eyebrow="The platform" title="Everything the work needs, in one place." body="Six tools that share one context, so every decision stays connected to the work it started." />
        <Stagger className="mt-12 grid gap-5 lg:grid-cols-6" gap={0.08}>
          {MODULES.map(({ icon: Icon, label, title, body, visual, span }) => (
            <StaggerItem key={label} className={span}>
              <SpotCard className="h-full p-8 sm:p-9">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="sx-eyebrow">{label}</span>
                </div>
                <h3 className="mt-7 font-display text-[24px] font-bold leading-[1.15] tracking-[-0.04em]">{title}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">{body}</p>
                {visual}
              </SpotCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <UseCases />

      {/* ============ WORKFLOW (horizontal) ============ */}
      <WorkflowRail />

      {/* ============ DEMO ============ */}
      <section id="demo" className={`${CONTAINER} ${SECTION} scroll-mt-20`}>
        <Reveal className="overflow-hidden rounded-[32px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
          <div className="grid items-stretch md:grid-cols-2">
            <div className="p-9 sm:p-14">
              <p className="sx-eyebrow">Try it now</p>
              <h2 className="sx-display-m mt-4 text-[clamp(2.1rem,3.8vw,3rem)]">Plan a release in ten seconds.</h2>
              <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-[var(--text-secondary)]">Check things off, add your own, and watch progress update. It feels like the real task board.</p>
              <div className="mt-9 max-w-sm">
                <div className="mb-3 flex items-end justify-between">
                  <span className="text-[13px] font-semibold text-[var(--text-muted)]">Release progress</span>
                  <span className="font-serif-display text-[48px] leading-none tracking-[-0.04em] tabular-nums">{pct}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-inset)]">
                  <motion.div className="h-full rounded-full bg-[var(--accent)]" animate={{ width: `${pct}%` }} transition={spring.soft} />
                </div>
              </div>
            </div>
            <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-raised)] p-7 sm:p-12 md:border-l md:border-t-0">
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {tasks.map((t) => (
                    <motion.li key={t.id} layout initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={spring.soft}>
                      <button
                        onClick={() => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                        className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4 text-left transition-colors hover:border-[var(--border-strong)]"
                      >
                        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${t.done ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-[var(--border-strong)]'}`}>
                          <motion.span initial={false} animate={{ scale: t.done ? 1 : 0 }} transition={spring.snappy}>
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          </motion.span>
                        </span>
                        <span className={`text-[15px] font-medium transition-colors ${t.done ? 'text-[var(--text-muted)] line-through' : ''}`}>{t.text}</span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <form onSubmit={addTask} className="mt-5 flex gap-3">
                <input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a task…"
                  className="neu-field h-[52px] min-w-0 flex-1 rounded-2xl border px-5 text-[15px] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <Button type="submit" size="lg" aria-label="Add task" className="!w-[52px] !rounded-2xl !px-0">
                  <Plus className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="mx-auto w-full max-w-[920px] scroll-mt-20 px-6 pb-16 sm:px-10 md:pb-24">
        <SectionHead eyebrow="FAQ" title="Questions, answered." center />
        <Reveal className="mt-10 border-t border-[var(--border-subtle)]">
          {FAQ.map(([q, a], i) => (
            <FaqItem key={q} q={q} a={a} open={faqOpen === i} onToggle={() => setFaqOpen(faqOpen === i ? -1 : i)} />
          ))}
        </Reveal>
      </section>

      {/* ============ CTA ============ */}
      <section className={`${CONTAINER} pb-16 md:pb-24`}>
        <Reveal className="relative overflow-hidden rounded-[40px] bg-[var(--deep)] px-8 py-16 text-center text-[var(--on-deep)] sm:px-16 sm:py-20">
          <div className="sx-dots pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,#000,transparent_75%)]" />
          <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.25, 0.4, 0.25] }} transition={{ duration: 9, repeat: Infinity }} className="pointer-events-none absolute left-1/4 top-0 h-80 w-[520px] rounded-full bg-[#4f8a68] blur-[120px]" />
          <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.28, 0.15] }} transition={{ duration: 11, repeat: Infinity }} className="pointer-events-none absolute -bottom-20 right-1/4 h-72 w-[420px] rounded-full bg-[#c27a45] blur-[120px]" />
          <h2 className="sx-display-l relative mx-auto max-w-3xl text-[clamp(2.4rem,5.6vw,4.4rem)] text-[var(--on-deep)]">
            Give your team one place to do its <span className="sx-serif-italic !text-[#e0a272]">best work.</span>
          </h2>
          <p className="relative mx-auto mt-6 max-w-md text-[17px] text-[var(--on-deep)]/65">Create a workspace in under a minute. No credit card required.</p>
          <div className="relative mt-9 flex flex-wrap justify-center gap-4">
            <Button size="xl" shape="pill" variant="accent" font="serif" rightIcon={<ArrowRight className="h-5 w-5" />} onClick={start}>
              {isAuthenticated ? 'Open workspace' : 'Create your workspace'}
            </Button>
          </div>
        </Reveal>
      </section>

      <Footer navigate={navigate} />
    </div>
  );
};
