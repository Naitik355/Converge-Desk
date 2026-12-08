import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Check,
  CheckCheck,
  Code2,
  FileText,
  FolderKanban,
  ListChecks,
  Menu,
  Mic,
  Moon,
  PhoneOff,
  RotateCcw,
  Shapes,
  Sparkles,
  Sun,
  Users,
  Video,
  X,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BrandMark, BrandWord } from '../components/common/BrandMark';
import { Button } from '../components/common/Button';
import { useSpotlight } from '../components/common/Card';
import { Tilt } from '../components/common/Tilt';
import { CurvedCarousel } from '../components/common/CurvedCarousel';


const ease = [0.22, 1, 0.36, 1];
const CONTAINER = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8';

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const NAV = [
  ['Product', '#product'],
  ['How it works', '#workflow'],
  ['Try it', '#try'],
  ['FAQ', '#faq'],
];

const scrollToHash = (hash) => {
  const el = document.querySelector(hash);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const Reveal = ({ children, delay = 0, className = '', y = 24 }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-70px' }}
    transition={{ duration: 0.7, ease, delay }}
    className={className}
  >
    {children}
  </motion.div>
);

/** Words rise out of a mask, line by line, when scrolled into view. */
const MaskText = ({ text, delay = 0 }) => (
  <>
    {text.split(' ').map((w, i) => (
      <span key={i} className="mr-[0.24em] inline-block overflow-hidden pb-[0.12em] align-bottom">
        <motion.span
          className="inline-block"
          initial={{ y: '112%', rotate: 3 }}
          whileInView={{ y: 0, rotate: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.85, ease, delay: delay + i * 0.06 }}
        >
          {w}
        </motion.span>
      </span>
    ))}
  </>
);

const SectionHead = ({ title, body, className = '' }) => (
  <Reveal className={`max-w-[640px] ${className}`}>
    <h2 className="sx-display-l" aria-label={title}>
      <span aria-hidden="true">
        <MaskText text={title} />
      </span>
    </h2>
    {body && <p className="mt-5 text-[18px] leading-[1.6] text-[var(--text-secondary)]">{body}</p>}
  </Reveal>
);

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[var(--accent)]"
      aria-hidden="true"
    />
  );
};

/** A collaborator's pointer, drifting along a looping path. */
const Cursor = ({ name, color, x, y, duration = 8, delay = 0, className = '' }) => (
  <motion.div
    className={`pointer-events-none absolute z-20 ${className}`}
    initial={{ x: x[0], y: y[0] }}
    animate={{ x, y }}
    transition={{ duration, delay, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
  >
    <svg width="20" height="22" viewBox="0 0 20 22" fill={color} className="drop-shadow-md">
      <path d="M2 1.5l14.5 8.4-6.2 1.5-3 6.2L2 1.5z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
    <span
      className="-mt-1 ml-4 inline-block rounded-md px-2 py-0.5 text-[12.5px] font-semibold text-white shadow-md"
      style={{ background: color }}
    >
      {name}
    </span>
  </motion.div>
);

/* ------------------------------------------------------------------ */
/* Product panes (used by the hero stage and the workflow section)     */
/* ------------------------------------------------------------------ */

const DocPane = () => (
  <div className="relative h-full overflow-hidden p-6 sm:p-9">
    <div className="flex items-center gap-2 text-[14px] text-[var(--text-muted)]">
      <FileText className="h-4 w-4 text-[var(--m-doc)]" /> Launch plan
      <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[12.5px] font-semibold text-[var(--success)]">
        <Check className="h-3 w-3" /> Saved
      </span>
    </div>
    <motion.h3
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease }}
      className="mt-4 font-display text-[30px] font-bold tracking-[-0.035em] sm:text-[36px]"
    >
      Spring launch plan
    </motion.h3>
    <div className="mt-5 max-w-[560px] space-y-3 text-[17px] leading-[1.65] text-[var(--text-secondary)]">
      {[
        'Ship the collaborative editor to every team by the end of March.',
        'Whiteboard sessions feed straight into tasks, so nothing gets retyped.',
      ].map((line, i) => (
        <motion.p
          key={line}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 + i * 0.35, duration: 0.5, ease }}
        >
          {i === 0 ? (
            <>
              Ship the collaborative editor to{' '}
              <mark className="rounded-[5px] bg-[color-mix(in_srgb,var(--m-doc)_22%,transparent)] px-1 text-[var(--text-primary)]">
                every team
              </mark>{' '}
              by the end of March.
            </>
          ) : (
            line
          )}
        </motion.p>
      ))}
      <motion.ul
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { delayChildren: 1, staggerChildren: 0.18 } } }}
        className="space-y-2.5 pt-1"
      >
        {['Write the announcement', 'Review the rollout checklist', 'Book the demo call'].map((t, i) => (
          <motion.li
            key={t}
            variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }}
            className="flex items-center gap-3 text-[16px]"
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                i === 0 ? 'border-[var(--m-doc)] bg-[var(--m-doc)] text-white' : 'border-[var(--border-strong)]'
              }`}
            >
              {i === 0 && <Check className="h-3 w-3" strokeWidth={3.5} />}
            </span>
            <span className={i === 0 ? 'text-[var(--text-muted)] line-through' : ''}>{t}</span>
          </motion.li>
        ))}
      </motion.ul>
    </div>
    <Cursor name="Asha" color="var(--m-doc)" x={[420, 250, 330]} y={[70, 120, 160]} duration={7} className="left-0 top-0 hidden sm:block" />
    <Cursor name="Dev" color="var(--m-meet)" x={[120, 300, 180]} y={[200, 140, 230]} duration={9} delay={0.6} className="left-0 top-0 hidden sm:block" />
  </div>
);

const BOARD_SEED = [
  { id: 1, title: 'Design the invite flow', tag: 'Design', col: 0 },
  { id: 2, title: 'Wire up real-time sync', tag: 'Backend', col: 0 },
  { id: 3, title: 'Write onboarding copy', tag: 'Docs', col: 1 },
  { id: 4, title: 'Set up CI checks', tag: 'Infra', col: 1 },
  { id: 5, title: 'Draft the launch post', tag: 'Docs', col: 2 },
];
const COLS = ['To do', 'In progress', 'Done'];
const COL_HUE = ['var(--text-muted)', 'var(--m-task)', 'var(--m-code)'];

/**
 * A small kanban. `interactive`: click a card to push it forward.
 * Otherwise it plays itself, moving one card on every tick.
 */
const MiniBoard = ({ interactive = false, onFinish }) => {
  const [cards, setCards] = useState(BOARD_SEED);
  const reduce = useReducedMotion();

  const advance = useCallback((id) => {
    setCards((prev) => prev.map((c) => (c.id === id && c.col < 2 ? { ...c, col: c.col + 1 } : c)));
  }, []);

  useEffect(() => {
    if (interactive || reduce) return undefined;
    const t = setInterval(() => {
      setCards((prev) => {
        const next = prev.find((c) => c.col < 2);
        if (!next) return BOARD_SEED;
        return prev.map((c) => (c.id === next.id ? { ...c, col: c.col + 1 } : c));
      });
    }, 1700);
    return () => clearInterval(t);
  }, [interactive, reduce]);

  const done = cards.filter((c) => c.col === 2).length;
  useEffect(() => {
    if (interactive && done === cards.length) onFinish?.();
  }, [done, cards.length, interactive, onFinish]);

  return (
    <LayoutGroup id={interactive ? 'board-try' : 'board-demo'}>
      <div className={`h-full ${interactive ? '' : 'p-5 sm:p-7'}`}>
        <div className="grid h-full grid-cols-3 gap-3 sm:gap-4">
          {COLS.map((label, ci) => (
            <div key={label} className="flex min-w-0 flex-col rounded-[16px] bg-[var(--surface-inset)] p-2.5 sm:p-3">
              <div className="mb-3 flex items-center gap-2 px-1.5 pt-1">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COL_HUE[ci] }} />
                <span className="text-[14.5px] font-semibold">{label}</span>
                <span className="ml-auto rounded-full bg-[var(--surface)] px-2 text-[13px] font-semibold text-[var(--text-muted)] tnum">
                  {cards.filter((c) => c.col === ci).length}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2.5">
                {cards
                  .filter((c) => c.col === ci)
                  .map((c) => {
                    const Tag = interactive && c.col < 2 ? motion.button : motion.div;
                    return (
                      <Tag
                        key={c.id}
                        layout
                        layoutId={`card-${c.id}`}
                        onClick={interactive && c.col < 2 ? () => advance(c.id) : undefined}
                        whileHover={interactive && c.col < 2 ? { y: -3 } : undefined}
                        whileTap={interactive && c.col < 2 ? { scale: 0.97 } : undefined}
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className={`rounded-[13px] border border-[var(--border-subtle)] bg-[var(--surface)] p-3 text-left shadow-[var(--shadow-xs)] ${
                          interactive && c.col < 2 ? 'cursor-pointer hover:border-[var(--m-task)] hover:shadow-[var(--shadow-sm)]' : ''
                        }`}
                      >
                        <span className="flex items-start gap-2">
                          {c.col === 2 && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                              className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--m-code)] text-white"
                            >
                              <Check className="h-3 w-3" strokeWidth={3.5} />
                            </motion.span>
                          )}
                          <span
                            className={`text-[15px] font-medium leading-snug ${
                              c.col === 2 ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {c.title}
                          </span>
                        </span>
                        <span className="mt-2.5 inline-block rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[12.5px] font-semibold text-[var(--warning)]">
                          {c.tag}
                        </span>
                      </Tag>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </LayoutGroup>
  );
};

const draw = (delay) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: 0.9, delay, ease: 'easeInOut' },
});
const Box = ({ x, y, w = 130, h = 62, label, delay, hue }) => (
  <g>
    <motion.rect x={x} y={y} width={w} height={h} rx="14" fill="none" stroke={hue} strokeWidth="2.5" {...draw(delay)} />
    <motion.text
      x={x + w / 2}
      y={y + h / 2 + 6}
      textAnchor="middle"
      className="fill-[var(--text-primary)]"
      style={{ font: '600 17px var(--font-sans)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: delay + 0.6 }}
    >
      {label}
    </motion.text>
  </g>
);

const BoardPane = () => {
  return (
    <div className="relative h-full overflow-hidden">
      <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(var(--border-strong)_1px,transparent_1px)] [background-size:22px_22px]" />
      <svg viewBox="0 0 640 330" className="relative h-full w-full" preserveAspectRatio="xMidYMid meet">
        <Box x={40} y={60} label="Client" delay={0.1} hue="var(--m-board)" />
        <Box x={255} y={60} label="API" delay={0.5} hue="var(--m-project)" />
        <Box x={470} y={60} label="Database" delay={0.9} hue="var(--m-code)" />
        <motion.path d="M170 91h85" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arr)" {...draw(0.35)} />
        <motion.path d="M385 91h85" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" markerEnd="url(#arr)" {...draw(0.75)} />
        <motion.path d="M320 122v70q0 24 -24 24h-130" stroke="var(--m-board)" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" fill="none" {...draw(1.3)} />
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M1 1l8 4-8 4" fill="none" stroke="var(--text-muted)" strokeWidth="1.8" strokeLinecap="round" />
          </marker>
        </defs>
      </svg>
      <motion.div
        initial={{ opacity: 0, rotate: -9, y: 16 }}
        animate={{ opacity: 1, rotate: -4, y: 0 }}
        transition={{ delay: 1.5, type: 'spring', stiffness: 220, damping: 16 }}
        className="absolute bottom-6 left-6 w-[190px] rounded-[10px] bg-[color-mix(in_srgb,var(--m-task)_34%,white)] p-4 text-[15px] font-semibold leading-snug text-[var(--stage)] shadow-lg sm:bottom-9 sm:left-10"
      >
        Cache the invite lookups?
      </motion.div>
      <motion.div
        initial={{ opacity: 0, rotate: 8, y: 16 }}
        animate={{ opacity: 1, rotate: 3, y: 0 }}
        transition={{ delay: 1.9, type: 'spring', stiffness: 220, damping: 16 }}
        className="absolute bottom-10 right-6 w-[170px] rounded-[10px] bg-[color-mix(in_srgb,var(--m-board)_34%,white)] p-4 text-[15px] font-semibold leading-snug text-[var(--stage)] shadow-lg sm:right-12"
      >
        Needs rate limiting
      </motion.div>
      <Cursor name="Mira" color="var(--m-board)" x={[60, 360, 220]} y={[250, 170, 110]} duration={8} className="left-0 top-0 hidden sm:block" />
    </div>
  );
};

const CODE_LINES = [
  [['export ', 'k'], ['async function ', 'k'], ['inviteMember', 'f'], ['(project, email) {', '']],
  [['  const ', 'k'], ['invite = ', ''], ['await ', 'k'], ['createInvite', 'f'], ['({', '']],
  [['    project: ', ''], ['project.id', 'v'], [',', '']],
  [['    email, role: ', ''], ["'editor'", 's']],
  [['  })', '']],
  [['  return ', 'k'], ['sendLink', 'f'], ['(invite)', '']],
  [['}', '']],
];
const TOKEN = { k: 'text-[#c586c0]', f: 'text-[var(--m-doc)]', s: 'text-[#8fd7a0]', v: 'text-[#ffcf66]', '': 'text-[#d6dcff]' };

const CodePane = () => (
  <div className="relative flex h-full bg-[var(--stage-deep)] text-[#d6dcff]">
    <div className="hidden w-[170px] shrink-0 border-r border-white/10 p-4 text-[14px] sm:block">
      <p className="mb-3 font-semibold text-white/50">Files</p>
      {['invites.js', 'projects.js', 'auth.js', 'client.js'].map((f, i) => (
        <p key={f} className={`rounded-md px-2.5 py-1.5 ${i === 0 ? 'bg-white/10 text-white' : 'text-white/55'}`}>
          {f}
        </p>
      ))}
    </div>
    <div className="flex-1 overflow-hidden p-5 font-mono text-[14.5px] leading-[1.95] sm:p-7 sm:text-[15px]">
      {CODE_LINES.map((tokens, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 + i * 0.22, duration: 0.4, ease }}
          className="whitespace-pre"
        >
          <span className="mr-5 inline-block w-4 select-none text-right text-white/25">{i + 1}</span>
          {tokens.map(([t, k], j) => (
            <span key={j} className={TOKEN[k]}>
              {t}
            </span>
          ))}
          {i === CODE_LINES.length - 1 && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-[var(--m-doc)]"
            />
          )}
        </motion.div>
      ))}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.1, duration: 0.5, ease }}
        className="mt-5 flex items-center gap-2.5 rounded-[12px] bg-[var(--m-code)]/15 px-4 py-2.5 text-[14.5px] font-medium text-[color-mix(in_srgb,var(--m-code)_55%,white)]"
      >
        <CheckCheck className="h-4 w-4" /> 12 tests passed in 0.8s
      </motion.div>
    </div>
    <Cursor name="Sam" color="var(--m-code)" x={[300, 180, 380]} y={[40, 130, 90]} duration={9} className="left-[170px] top-0 hidden sm:block" />
  </div>
);

const PEOPLE = [
  { n: 'Asha', c: 'var(--m-doc)' },
  { n: 'Dev', c: 'var(--m-meet)' },
  { n: 'Mira', c: 'var(--m-board)' },
  { n: 'Sam', c: 'var(--m-code)' },
];

const MeetPane = () => {
  const [speaker, setSpeaker] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSpeaker((s) => (s + 1) % PEOPLE.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex h-full flex-col p-5 sm:p-7">
      <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4">
        {PEOPLE.map((p, i) => (
          <motion.div
            key={p.n}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1, duration: 0.5, ease }}
            className="relative flex items-center justify-center rounded-[18px] bg-[var(--surface-inset)]"
            style={{ boxShadow: speaker === i ? `inset 0 0 0 3px ${p.c}` : 'inset 0 0 0 1px var(--border-subtle)', transition: 'box-shadow .25s' }}
          >
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full font-display text-[26px] font-bold text-white sm:h-20 sm:w-20" style={{ background: p.c }}>
              {speaker === i && (
                <motion.span
                  className="absolute inset-0 rounded-full"
                  style={{ border: `2px solid ${p.c}` }}
                  animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                />
              )}
              {p.n[0]}
            </span>
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/55 px-2.5 py-1 text-[13px] font-semibold text-white">{p.n}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        {[Mic, Video, Shapes].map((Icon, i) => (
          <span key={i} className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-inset)] text-[var(--text-secondary)]">
            <Icon className="h-5 w-5" />
          </span>
        ))}
        <span className="flex h-11 items-center gap-2 rounded-full bg-[var(--error)] px-5 text-[14.5px] font-semibold text-white">
          <PhoneOff className="h-4 w-4" /> Leave
        </span>
      </div>
    </div>
  );
};

const STAGES = [
  { key: 'doc', label: 'Documents', icon: FileText, hue: 'var(--m-doc)', Pane: DocPane },
  { key: 'task', label: 'Tasks', icon: ListChecks, hue: 'var(--m-task)', Pane: () => <MiniBoard /> },
  { key: 'board', label: 'Whiteboards', icon: Shapes, hue: 'var(--m-board)', Pane: BoardPane },
  { key: 'code', label: 'Code', icon: Code2, hue: 'var(--m-code)', Pane: CodePane },
  { key: 'meet', label: 'Meetings', icon: Video, hue: 'var(--m-meet)', Pane: MeetPane },
];

const WindowFrame = ({ stage, children, className = '' }) => (
  <div className={`overflow-hidden rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-lift)] ${className}`}>
    <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-raised)] px-5 py-3.5">
      <div className="flex gap-1.5">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <span key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />
        ))}
      </div>
      <div className="mx-auto flex items-center gap-2 rounded-full bg-[var(--surface-inset)] px-4 py-1 text-[13.5px] font-medium text-[var(--text-muted)]">
        <FolderKanban className="h-3.5 w-3.5" style={{ color: stage?.hue }} /> Spring launch
      </div>
      <div className="flex -space-x-2">
        {PEOPLE.slice(0, 3).map((p) => (
          <span key={p.n} className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold text-white ring-2 ring-[var(--surface-raised)]" style={{ background: p.c }}>
            {p.n[0]}
          </span>
        ))}
      </div>
    </div>
    <div className="h-[400px] sm:h-[430px]">{children}</div>
  </div>
);

const HeroStage = () => {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-20% 0px' });
  const running = auto && inView && !reduce;

  useEffect(() => {
    if (!running) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % STAGES.length), 6500);
    return () => clearTimeout(t);
  }, [running, active]);

  // Subtle pointer tilt (fine pointers only).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [3, -3]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), { stiffness: 120, damping: 20 });
  const onMove = (e) => {
    if (reduce || e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const stage = STAGES[active];
  const Pane = stage.Pane;

  return (
    <div ref={ref} className="relative">
      {/* The glow takes the colour of whichever module is on screen. */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-x-6 -top-8 bottom-[-40px] -z-10 rounded-[48px] blur-3xl"
        animate={{ backgroundColor: stage.hue, opacity: 0.2 }}
        transition={{ duration: 0.8 }}
      />

      <LayoutGroup id="stage-tabs">
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Product tour">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const selected = i === active;
            return (
              <button
                key={s.key}
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActive(i);
                  setAuto(false);
                }}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-full px-5 py-3 text-[15.5px] font-semibold transition-colors ${
                  selected ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="stage-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] shadow-[var(--shadow-sm)]"
                  />
                )}
                <Icon className="relative h-[18px] w-[18px]" style={{ color: s.hue }} strokeWidth={2.2} />
                <span className="relative">{s.label}</span>
                {selected && running && (
                  <motion.span
                    key={`p-${active}`}
                    className="absolute bottom-0 left-4 right-4 h-[3px] origin-left rounded-full"
                    style={{ background: s.hue }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 6.5, ease: 'linear' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <div style={{ perspective: 1400 }} onPointerMove={onMove} onPointerLeave={onLeave}>
        <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}>
          <WindowFrame stage={stage}>
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.key}
                className="h-full"
                initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.38, ease }}
              >
                <Pane />
              </motion.div>
            </AnimatePresence>
          </WindowFrame>
        </motion.div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Intro curtain (once per session)                                    */
/* ------------------------------------------------------------------ */

const Intro = () => {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !reduce && !sessionStorage.getItem('cd-intro');
    } catch {
      return false;
    }
  });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!show) return undefined;
    document.body.style.overflow = 'hidden';
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min((now - start) / 1300, 1);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else
        setTimeout(() => {
          setShow(false);
          try {
            sessionStorage.setItem('cd-intro', '1');
          } catch {
            /* storage unavailable */
          }
        }, 250);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = '';
    };
  }, [show]);

  return (
    <AnimatePresence onExitComplete={() => { document.body.style.overflow = ''; }}>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] flex items-end justify-between bg-[var(--stage)] p-6 text-white sm:p-12"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          role="status"
          aria-label="Loading ConvergeDesk"
        >
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex items-center gap-4">
            <BrandMark size={54} tile={false} className="text-white" />
            <span className="font-display text-[28px] font-bold tracking-[-0.04em] text-white">ConvergeDesk</span>
          </motion.div>
          <span className="font-display text-[clamp(4rem,14vw,10rem)] font-bold leading-[0.8] tracking-[-0.06em] tnum text-white">
            {String(count).padStart(2, '0')}
          </span>
          <motion.span
            className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white"
            style={{ scaleX: count / 100 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

const Navbar = ({ isAuthenticated, onStart, onLogin }) => {
  const { isDark, cycleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 400) setActive(null);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the link for the section currently under the middle of the screen.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const els = NAV.map(([, h]) => document.querySelector(h)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && window.scrollY > 400 && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const ringMask = {
    padding: 1.5,
    WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 160, damping: 20, delay: 0.1 }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-5 sm:pt-4"
    >
      <motion.nav
        animate={{ maxWidth: scrolled ? 920 : 1180 }}
        transition={{ type: 'spring', stiffness: 220, damping: 30 }}
        className={`relative w-full rounded-full px-3 py-2.5 transition-[background-color,box-shadow] duration-300 sm:px-4 ${
          scrolled ? 'bg-[var(--surface-glass)] shadow-[0_18px_50px_-18px_rgba(20,23,58,0.35)] backdrop-blur-xl' : 'bg-transparent'
        } ${open ? '!rounded-[28px]' : ''}`}
      >
        {/* Slowly turning rainbow edge that appears once you scroll. */}
        <span
          aria-hidden="true"
          style={ringMask}
          className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] transition-opacity duration-500 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        >
          <motion.span
            className="block h-[1100px] w-[1100px] flex-none"
            style={{ background: 'conic-gradient(from 0deg, transparent 0 55%, var(--m-project), var(--m-meet), var(--m-doc), transparent 95%)' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 7, ease: 'linear', repeat: Infinity }}
          />
        </span>
        <span aria-hidden="true" className={`pointer-events-none absolute inset-0 rounded-[inherit] border border-[var(--border-subtle)] transition-opacity duration-500 ${scrolled ? 'opacity-100' : 'opacity-0'}`} />

        <div className="relative flex items-center justify-between gap-3">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="group flex items-center gap-2.5 pl-1.5">
            <motion.span whileHover={{ rotate: 90 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="block">
              <BrandMark size={34} />
            </motion.span>
            <BrandWord size="sm" />
          </a>

          <ul className="hidden items-center md:flex" onMouseLeave={() => setHover(null)}>
            {NAV.map(([label, href]) => (
              <li key={label}>
                <a
                  href={href}
                  onClick={(e) => { e.preventDefault(); scrollToHash(href); }}
                  onMouseEnter={() => setHover(label)}
                  className={`relative block rounded-full px-4 py-2 text-[15.5px] font-medium transition-colors ${
                    active === href ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {hover === label && (
                    <motion.span layoutId="nav-hover" transition={{ type: 'spring', stiffness: 500, damping: 38 }} className="absolute inset-0 rounded-full bg-[var(--surface-inset)]" />
                  )}
                  <span className="relative">{label}</span>
                  {active === href && (
                    <motion.span
                      layoutId="nav-dot"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--accent)]"
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <motion.button
              whileHover={{ scale: 1.08, rotate: 15 }}
              whileTap={{ scale: 0.9 }}
              onClick={cycleTheme}
              aria-label="Toggle color theme"
              className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-inset)] sm:flex"
            >
              {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </motion.button>
            {!isAuthenticated && (
              <Button variant="ghost" size="sm" shape="pill" onClick={onLogin} className="hidden sm:inline-flex">
                Sign in
              </Button>
            )}
            <Button variant="primary" size="sm" shape="pill" onClick={onStart} rightIcon={<ArrowRight className="h-4 w-4" />}>
              {isAuthenticated ? 'Open workspace' : 'Get started'}
            </Button>
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-inset)] md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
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
              className="relative overflow-hidden md:hidden"
            >
              <ul className="space-y-1 px-2 pb-3 pt-3">
                {NAV.map(([label, href], i) => (
                  <motion.li key={label} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05, ease }}>
                    <a
                      href={href}
                      onClick={(e) => { e.preventDefault(); setOpen(false); scrollToHash(href); }}
                      className="block rounded-2xl px-4 py-3.5 text-[17px] font-semibold hover:bg-[var(--surface-inset)]"
                    >
                      {label}
                    </a>
                  </motion.li>
                ))}
                {!isAuthenticated && (
                  <li>
                    <button onClick={onLogin} className="block w-full cursor-pointer rounded-2xl px-4 py-3.5 text-left text-[17px] font-semibold hover:bg-[var(--surface-inset)]">
                      Sign in
                    </button>
                  </li>
                )}
                <li>
                  <button onClick={cycleTheme} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-[17px] font-semibold hover:bg-[var(--surface-inset)]">
                    {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />} {isDark ? 'Dark theme' : 'Light theme'}
                  </button>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </motion.header>
  );
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const HEADLINE = [['Idea', 'to', 'implementation,'], ['in', 'one', 'shared', 'room.']];

/** Flattens from a steep perspective tilt to flat as it scrolls into place. */
const ScrollTilt = ({ children }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.2'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  return (
    <div ref={ref} style={{ perspective: 1600 }}>
      <motion.div style={{ rotateX, scale, transformOrigin: '50% 0%' }}>{children}</motion.div>
    </div>
  );
};

/** Deterministic pseudo-random in [0,1) so renders stay stable. */
const rnd = (i, salt = 1) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** One letter: falls from above with a springy bounce, then dodges the pointer. */
const FallLetter = ({ ch, i, delay, still, register }) => {
  const wrap = useRef(null);
  const sx = useSpring(useMotionValue(0), { stiffness: 170, damping: 13, mass: 0.6 });
  const sy = useSpring(useMotionValue(0), { stiffness: 170, damping: 13, mass: 0.6 });
  const sr = useSpring(useMotionValue(0), { stiffness: 140, damping: 12, mass: 0.6 });
  useEffect(() => register(i, { wrap, sx, sy, sr }), [i, register, sx, sy, sr]);
  const fromY = -(520 + rnd(i) * 520);
  const fromR = (rnd(i, 2) - 0.5) * 140;
  return (
    <span ref={wrap} className="inline-block">
      <motion.span
        className="inline-block"
        initial={still ? false : { y: fromY, rotate: fromR, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{
          y: { type: 'spring', stiffness: 130, damping: 9.5, mass: 1.1, delay },
          rotate: { type: 'spring', stiffness: 90, damping: 8, delay },
          opacity: { duration: 0.15, delay },
        }}
      >
        <motion.span className="inline-block" style={{ x: sx, y: sy, rotate: sr }}>
          {ch}
        </motion.span>
      </motion.span>
    </span>
  );
};

/** Headline made of falling letters. Letters scatter away from the cursor. */
const FallingHeadline = ({ lines, baseDelay, still }) => {
  const reg = useRef(new Map());
  const register = useCallback((i, v) => {
    reg.current.set(i, v);
    return () => reg.current.delete(i);
  }, []);
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    reg.current.forEach(({ wrap, sx, sy, sr }) => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - e.clientX;
      const dy = r.top + r.height / 2 - e.clientY;
      const d = Math.hypot(dx, dy);
      const R = 150;
      if (d < R && d > 0.1) {
        const f = (1 - d / R) ** 2;
        sx.set((dx / d) * f * 70);
        sy.set((dy / d) * f * 60 - f * 18);
        sr.set((dx / d) * f * 28);
      } else {
        sx.set(0);
        sy.set(0);
        sr.set(0);
      }
    });
  };
  const onLeave = () =>
    reg.current.forEach(({ sx, sy, sr }) => {
      sx.set(0);
      sy.set(0);
      sr.set(0);
    });

  let idx = 0;
  let word = 0;
  return (
    <span onPointerMove={onMove} onPointerLeave={onLeave} className="block">
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden="true">
          {line.map((w) => {
            const wi = word++;
            return (
              <span key={w + wi} className="mr-[0.22em] inline-block whitespace-nowrap">
                {[...w].map((ch) => {
                  const i = idx++;
                  return <FallLetter key={i} ch={ch} i={i} still={still} register={register} delay={baseDelay + i * 0.045} />;
                })}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
};

const PILE = [
  { Icon: FileText, hue: 'var(--m-doc)', x: 6, r: -14, rest: 0 },
  { Icon: ListChecks, hue: 'var(--m-task)', x: 74, r: 9, rest: 6 },
  { Icon: Shapes, hue: 'var(--m-board)', x: 142, r: -6, rest: 0 },
  { Icon: Code2, hue: 'var(--m-code)', x: 210, r: 16, rest: 8 },
  { Icon: Video, hue: 'var(--m-meet)', x: 38, r: 7, rest: 64 },
  { Icon: FolderKanban, hue: 'var(--m-project)', x: 112, r: -11, rest: 70 },
  { Icon: Bot, hue: 'var(--m-meet)', x: 180, r: 5, rest: 62 },
];

/** Tool chips that drop in and pile up. Drag them around. */
const FallingPile = ({ baseDelay, still }) => (
  <div className="pointer-events-none relative hidden h-[150px] w-[290px] lg:block" aria-hidden="true">
    {PILE.map(({ Icon, hue, x, r, rest }, i) => (
      <motion.div
        key={i}
        drag
        dragMomentum
        dragElastic={0.35}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 14 }}
        dragConstraints={{ left: -260, right: 120, top: -60, bottom: 0 }}
        whileHover={{ scale: 1.14, rotate: 0 }}
        whileDrag={{ scale: 1.2, cursor: 'grabbing' }}
        initial={still ? false : { y: -560 - i * 70, rotate: r * 6, opacity: 0 }}
        animate={{ y: 0, rotate: r, opacity: 1 }}
        transition={{
          y: { type: 'spring', stiffness: 120, damping: 8, mass: 1.2, delay: baseDelay + 0.5 + i * 0.12 },
          rotate: { type: 'spring', stiffness: 80, damping: 9, delay: baseDelay + 0.5 + i * 0.12 },
          opacity: { duration: 0.15, delay: baseDelay + 0.5 + i * 0.12 },
        }}
        style={{ left: x, top: rest, background: hue, touchAction: 'none' }}
        className="pointer-events-auto absolute flex h-[58px] w-[58px] cursor-grab items-center justify-center rounded-[18px] text-[var(--on-ink)] shadow-[0_14px_30px_-10px_rgba(20,23,58,0.45)]"
      >
        <Icon className="h-6 w-6" strokeWidth={2.1} />
      </motion.div>
    ))}
  </div>
);

const Hero = ({ onStart, isAuthenticated }) => {
  const reduce = useReducedMotion();
  const [baseDelay] = useState(() => {
    try {
      return sessionStorage.getItem('cd-intro') ? 0.2 : 2.3;
    } catch {
      return 0.2;
    }
  });
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  return (
    <section ref={heroRef} id="top" className="relative overflow-x-clip pt-32 sm:pt-40">
      <motion.div style={{ y: gridY }} className="pointer-events-none absolute inset-0 -z-10 sx-grid-bg opacity-60" aria-hidden="true" />
      <div className={`${CONTAINER}`}>
        <motion.div style={{ y: copyY }} className="grid items-end gap-10 lg:grid-cols-12">
          <h1 className="font-display text-[clamp(2.8rem,6.3vw,5.2rem)] font-bold leading-[0.98] tracking-[-0.045em] lg:col-span-7" aria-label="Idea to implementation, in one shared room.">
            <FallingHeadline lines={HEADLINE} baseDelay={baseDelay} still={!!reduce} />
          </h1>

          <div className="lg:col-span-5 lg:pb-3 lg:pl-10">
            <div className="mb-8 flex justify-end"><FallingPile baseDelay={baseDelay} still={!!reduce} /></div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: baseDelay + 1.6 }}
            className=""
          >
            <p className="text-[18px] leading-[1.6] text-[var(--text-secondary)]">
              Documents, tasks, whiteboards, code and video calls live together, so your team stops switching tabs and starts shipping.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="primary" shape="pill" onClick={onStart} rightIcon={<ArrowRight className="h-5 w-5" />}>
                {isAuthenticated ? 'Open workspace' : 'Start a project'}
              </Button>
              <Button size="lg" variant="secondary" shape="pill" onClick={() => scrollToHash('#workflow')}>
                See how it works
              </Button>
            </div>
          </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease, delay: baseDelay + 1.2 }}
          className="relative mt-14 pb-4 sm:mt-16"
        >
          <ScrollTilt>
            <HeroStage />
          </ScrollTilt>
          <div className="mt-8 flex flex-col items-center gap-3 text-[14.5px] font-medium text-[var(--text-muted)]" aria-hidden="true">
            <span>Scroll down to explore</span>
            <span className="relative block h-12 w-px overflow-hidden bg-[var(--border-strong)]">
              <motion.span
                className="absolute inset-x-0 top-0 h-5 bg-[var(--accent)]"
                animate={{ y: [-20, 48] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Scroll-scrubbed statement                                           */
/* ------------------------------------------------------------------ */

const STATEMENT = 'Most teams run six tools to do one job. Every switch costs a little context, and the context is where the work lives.';

const ScrubWord = ({ word, progress, range }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const y = useTransform(progress, range, [10, 0]);
  return (
    <motion.span style={{ opacity, y }} className="mr-[0.26em] inline-block">
      {word}
    </motion.span>
  );
};

const Statement = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  const words = STATEMENT.split(' ');
  return (
    <section ref={ref} className={`${CONTAINER} py-14 sm:py-20`}>
      <p className="max-w-[26ch] font-display text-[clamp(2rem,4.6vw,3.7rem)] font-semibold leading-[1.14] tracking-[-0.04em] sm:max-w-[30ch]">
        {words.map((w, i) => (
          <ScrubWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, Math.min((i + 2.2) / words.length, 1)]} />
        ))}
      </p>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Platform layers: an isometric stack that separates on scroll        */
/* ------------------------------------------------------------------ */

const LAYERS = [
  { key: 'code', label: 'Code', icon: Code2, hue: 'var(--m-code)', title: 'Build', body: 'Open the project files in a full editor and ship from the same place.' },
  { key: 'board', label: 'Whiteboards', icon: Shapes, hue: 'var(--m-board)', title: 'Sketch', body: 'Map the architecture on an infinite canvas the whole team can edit.' },
  { key: 'task', label: 'Tasks', icon: ListChecks, hue: 'var(--m-task)', title: 'Plan', body: 'Turn decisions into tasks with owners, priorities and due dates.' },
  { key: 'doc', label: 'Documents', icon: FileText, hue: 'var(--m-doc)', title: 'Write', body: 'Keep the plan, the decisions and the open questions in one shared doc.' },
];

const LayerFace = ({ layer, active }) => {
  const Icon = layer.icon;
  return (
    <div
      className="h-full w-full rounded-[22px] border p-5 transition-[background-color,border-color,box-shadow] duration-500"
      style={{
        background: active ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)',
        borderColor: active ? layer.hue : 'rgba(255,255,255,0.18)',
        boxShadow: active ? `0 0 0 1px ${layer.hue}, 0 30px 60px -20px color-mix(in srgb, ${layer.hue} 40%, transparent)` : '0 20px 40px -24px rgba(0,0,0,0.6)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-[11px] text-[var(--on-ink)]" style={{ background: layer.hue }}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </span>
        <span className="text-[15px] font-semibold text-white">{layer.label}</span>
        <span className="ml-auto flex gap-1.5">
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-2 w-2 rounded-full bg-white/25" />
          ))}
        </span>
      </div>
      <div className="mt-5 space-y-2.5">
        {[88, 64, 76, 48].map((w, i) => (
          <span
            key={i}
            className="block h-2.5 rounded-full"
            style={{ width: `${w}%`, background: i === 0 ? layer.hue : 'rgba(255,255,255,0.16)', opacity: i === 0 ? 0.9 : 1 }}
          />
        ))}
      </div>
    </div>
  );
};

const StackLayer = ({ layer, index, progress, active }) => {
  // Each layer drops in from above and lands on the one below it, bottom first.
  const start = 0.03 + index * 0.2;
  const end = start + 0.3;
  const z = useTransform(progress, [start, end], [index * 80 + 900, index * 80], { ease: (t) => Math.pow(t, 1.5) });
  const opacity = useTransform(progress, [start, start + 0.06], [0, 1]);
  return (
    <motion.div style={{ z, opacity, transformStyle: 'preserve-3d' }} className="absolute inset-0">
      <LayerFace layer={layer} active={active} />
    </motion.div>
  );
};

const OrbSection = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const fixed = useMotionValue(0.9);
  const progress = reduce ? fixed : scrollYProgress;
  const [active, setActive] = useState(-1);
  useMotionValueEvent(progress, 'change', (v) => {
    const next = v < 0.03 ? -1 : Math.min(Math.floor((v - 0.03) / 0.2), LAYERS.length - 1);
    setActive((cur) => (cur === next ? cur : next));
  });
  const stackY = useTransform(progress, [0, 0.7], [70, 90]);
  const bar = useSpring(progress, { stiffness: 120, damping: 28 });
  const floaty = useSpring(progress, { stiffness: 45, damping: 24, mass: 1.2 });
  const shown = reduce ? LAYERS.length - 1 : active;

  return (
    <section ref={ref} className="relative h-[560vh]" aria-label="How the parts of ConvergeDesk stack into one project">
      <div className="sticky top-0 h-screen py-4 sm:py-5">
      <div className={`${CONTAINER} h-full`}>
        <div className="relative flex h-full flex-col overflow-hidden rounded-[24px] bg-[var(--stage)] pb-14 pt-24 text-white sm:rounded-[28px] sm:pb-16 lg:flex-row lg:items-center">
          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_70%_at_60%_50%,#000_30%,transparent_80%)]" aria-hidden="true" />

          <div className="relative z-10 px-6 sm:px-12 lg:w-[42%]">
            <h2 className="max-w-[14ch] font-display text-[clamp(1.9rem,min(4vw,6.4vh),3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-white">
              One project, four layers, no handoffs.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.6] text-white/70">
              Scroll to pull the stack apart. Each layer is a full tool, and they all share the same members and permissions.
            </p>
            <ol className="mt-6 hidden space-y-2 lg:block">
              {[...LAYERS].reverse().map((l) => {
                const idx = LAYERS.indexOf(l);
                const on = shown === idx;
                return (
                  <li
                    key={l.key}
                    className="flex items-start gap-4 rounded-2xl border px-5 py-3.5 transition-all duration-500"
                    style={{
                      borderColor: on ? l.hue : 'rgba(255,255,255,0.1)',
                      background: on ? 'rgba(255,255,255,0.08)' : 'transparent',
                      opacity: shown >= 0 && !on ? 0.5 : 1,
                    }}
                  >
                    <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: l.hue }} />
                    <span>
                      <span className="block font-display text-[19px] font-semibold tracking-[-0.02em] text-white">{l.title} <span className="font-sans text-[15px] font-medium text-white/55">· {l.label}</span></span>
                      <motion.span
                        initial={false}
                        animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0 }}
                        transition={{ duration: 0.4, ease }}
                        className="block overflow-hidden text-[15.5px] leading-[1.5] text-white/70"
                      >
                        <span className="block pt-1.5">{l.body}</span>
                      </motion.span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center lg:self-stretch" style={{ perspective: 2200, clipPath: 'inset(0 -100vw -100vw -100vw)' }}>
            <motion.div
              style={{ y: stackY, rotateX: 58, rotateZ: -36, transformStyle: 'preserve-3d' }}
              className="relative h-[210px] w-[330px] scale-[0.78] sm:h-[240px] sm:w-[380px] sm:scale-100 lg:h-[270px] lg:w-[430px] lg:scale-100"
            >
              {LAYERS.map((layer, i) => (
                <StackLayer key={layer.key} layer={layer} index={i} progress={reduce ? progress : floaty} active={shown === i} />
              ))}
            </motion.div>
          </div>

          <div className="relative z-10 min-h-[92px] px-6 text-center lg:hidden" aria-live="polite">
            {shown >= 0 && (
              <p className="mx-auto max-w-[36ch] text-[15.5px] leading-[1.5] text-white/75">
                <span className="font-display text-[19px] font-semibold text-white">{LAYERS[shown].title}</span>
                <span className="text-white/50"> · {LAYERS[shown].label}</span>
                <span className="mt-1 block">{LAYERS[shown].body}</span>
              </p>
            )}
          </div>

          <div className="absolute inset-x-6 bottom-6 h-[3px] overflow-hidden rounded-full bg-white/15 sm:inset-x-12 sm:bottom-9" aria-hidden="true">
            <motion.div style={{ scaleX: bar }} className="h-full origin-left rounded-full bg-white" />
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Product bento                                                       */
/* ------------------------------------------------------------------ */

const BentoCard = ({ module, icon: Icon, title, body, className = '', children }) => {
  const onMove = useSpotlight();
  return (
    <motion.article
      data-module={module}
      onMouseMove={onMove}
      initial={{ opacity: 0, y: 40, clipPath: 'inset(0 0 100% 0 round 24px)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 24px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, ease }}
      whileHover={{ y: -4 }}
      style={{ '--spot': 'var(--mod-soft)', '--spot-line': 'var(--mod)' }}
      className={`fx-spot group flex flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] p-7 shadow-[var(--shadow-xs)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lift)] ${className}`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[var(--mod-soft)] text-[var(--mod-ink)] ring-1 ring-inset ring-[var(--mod-line)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <Icon className="h-6 w-6" strokeWidth={2} />
      </span>
      <h3 className="mt-5 font-display text-[24px] font-semibold tracking-[-0.03em]">{title}</h3>
      <p className="mt-2 max-w-[44ch] text-[16.5px] leading-[1.6] text-[var(--text-secondary)]">{body}</p>
      <div className="mt-auto pt-7">{children}</div>
    </motion.article>
  );
};

const Line = ({ w, delay = 0, hue }) => (
  <motion.span
    initial={{ scaleX: 0 }}
    whileInView={{ scaleX: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay, ease }}
    style={{ width: w, background: hue || 'color-mix(in srgb, var(--text-muted) 30%, transparent)' }}
    className="block h-3 origin-left rounded-full"
  />
);

const Bento = () => (
  <section id="product" className={`${CONTAINER} scroll-mt-24 py-24 sm:py-32`}>
    <SectionHead
      title="Everything a project needs, already connected."
      body="Each tool has its own colour, and they all share one project, one member list and one set of permissions."
    />
    <div className="mt-14 grid gap-5 lg:grid-cols-6">
      <BentoCard module="doc" icon={FileText} title="Documents that edit together" body="Write with your team in real time. Cursors, comments and history stay in sync, and imports from Word and PDF work out of the box." className="lg:col-span-4">
        <div className="relative space-y-3 rounded-[16px] bg-[var(--surface-inset)] p-5">
          <Line w="55%" hue="var(--m-doc)" />
          <Line w="92%" delay={0.1} />
          <Line w="78%" delay={0.2} />
          <Line w="86%" delay={0.3} />
          <Cursor name="Asha" color="var(--m-doc)" x={[170, 330, 240]} y={[-10, 30, 56]} duration={6} className="left-0 top-0" />
          <Cursor name="Dev" color="var(--m-meet)" x={[420, 260, 360]} y={[60, 10, 30]} duration={7.5} delay={0.4} className="left-0 top-0 hidden sm:block" />
        </div>
      </BentoCard>

      <BentoCard module="task" icon={ListChecks} title="Tasks with real status" body="Boards, priorities, due dates and dependencies." className="lg:col-span-2">
        <div className="space-y-2.5">
          {[['Ship invite flow', 'High', true], ['Review copy', 'Medium', false], ['Fix sync bug', 'Low', false]].map(([t, p, d], i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.5, ease }}
              className="flex items-center gap-3 rounded-[12px] bg-[var(--surface-inset)] px-3.5 py-3"
            >
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${d ? 'border-[var(--m-code)] bg-[var(--m-code)] text-white' : 'border-[var(--border-strong)]'}`}>
                {d && <Check className="h-3 w-3" strokeWidth={3.5} />}
              </span>
              <span className={`flex-1 text-[15px] font-medium ${d ? 'text-[var(--text-muted)] line-through' : ''}`}>{t}</span>
              <span className="text-[13px] font-semibold text-[var(--text-muted)]">{p}</span>
            </motion.div>
          ))}
        </div>
      </BentoCard>

      <BentoCard module="board" icon={Shapes} title="Whiteboards" body="An infinite canvas for architecture and brainstorms." className="lg:col-span-2">
        <svg viewBox="0 0 260 110" className="w-full overflow-visible">
          {[[10, 14, 'var(--m-board)'], [150, 14, 'var(--m-project)'], [80, 68, 'var(--m-code)']].map(([x, y, c], i) => (
            <motion.rect key={i} x={x} y={y} width="100" height="34" rx="10" fill="none" stroke={c} strokeWidth="2.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.2 + i * 0.25 }} />
          ))}
          <motion.path d="M110 31h40M200 48q0 20 -20 24M130 68q-20 -6 -20 -20" fill="none" stroke="var(--text-muted)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 6" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.9 }} />
        </svg>
      </BentoCard>

      <BentoCard module="code" icon={Code2} title="A code workspace in the browser" body="Open the project's files in a full editor next to the doc that describes them. No clone, no setup." className="lg:col-span-4">
        <div className="rounded-[16px] bg-[var(--stage-deep)] p-5 font-mono text-[14.5px] leading-[1.9] text-[#d6dcff]">
          {[
            [['const ', 'k'], ['room = ', ''], ['await ', 'k'], ['openProject', 'f'], ['(id)', '']],
            [['room.', ''], ['on', 'f'], ["('join', ", ''], ['greet', 'v'], [')', '']],
          ].map((tokens, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.25, duration: 0.5, ease }} className="whitespace-pre">
              {tokens.map(([t, k], j) => (
                <span key={j} className={TOKEN[k]}>{t}</span>
              ))}
            </motion.div>
          ))}
          <div className="flex items-center gap-2 text-[color-mix(in_srgb,var(--m-code)_55%,white)]">
            <span>✓ Connected</span>
            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} className="inline-block h-[1.1em] w-[2px] bg-[var(--m-doc)]" />
          </div>
        </div>
      </BentoCard>

      <BentoCard module="meet" icon={Video} title="Meetings without the link hunt" body="Start a call from the project and keep the board on screen." className="lg:col-span-2">
        <div className="flex items-center">
          <div className="flex -space-x-3">
            {PEOPLE.map((p, i) => (
              <motion.span key={p.n} animate={{ y: [0, -4, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.25 }} className="flex h-12 w-12 items-center justify-center rounded-full font-display text-[18px] font-bold text-white ring-[3px] ring-[var(--surface)]" style={{ background: p.c }}>
                {p.n[0]}
              </motion.span>
            ))}
          </div>
          <span className="ml-4 inline-flex items-center gap-2 rounded-full bg-[var(--mod-soft)] px-3 py-1.5 text-[14px] font-semibold text-[var(--mod-ink)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--mod)]" /> Live
          </span>
        </div>
      </BentoCard>

      <BentoCard module="project" icon={Bot} title="An assistant that has read your project" body="Ask about decisions, find a spec, or turn a sketch into starter code." className="lg:col-span-2">
        <div className="space-y-2.5 text-[15px]">
          <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="ml-auto w-fit max-w-[80%] rounded-[16px] rounded-br-[5px] bg-[var(--accent)] px-4 py-2.5 font-medium text-[var(--accent-contrast)]">
            What did we decide about invites?
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.7 }} className="w-fit max-w-[88%] rounded-[16px] rounded-bl-[5px] bg-[var(--surface-inset)] px-4 py-2.5 text-[var(--text-secondary)]">
            <Sparkles className="mr-1.5 inline h-4 w-4 text-[var(--accent)]" />
            Links expire after 7 days and join as editors, per the launch plan.
          </motion.div>
        </div>
      </BentoCard>

      <BentoCard module="project" icon={ShieldCheck} title="Roles that keep work safe" body="Owners, editors and viewers, set per project and enforced everywhere." className="lg:col-span-2">
        <div className="flex flex-wrap gap-2.5">
          {[['Owner', 'var(--m-task)'], ['Editor', 'var(--m-project)'], ['Viewer', 'var(--text-muted)']].map(([r, c], i) => (
            <motion.span key={r} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 300, damping: 18 }} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-inset)] px-4 py-2 text-[15px] font-semibold">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} /> {r}
            </motion.span>
          ))}
          <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-[var(--border-strong)] px-4 py-2 text-[15px] font-medium text-[var(--text-muted)]">
            <Plus className="h-4 w-4" /> Invite by link
          </span>
        </div>
      </BentoCard>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Workflow: sticky visual, scrolling steps                            */
/* ------------------------------------------------------------------ */

const STEPS = [
  { title: 'Capture', body: 'Start loose. Sketch the idea on a whiteboard while everyone is in the room, notes and arrows included.', stage: 'board', Pane: BoardPane, hue: 'var(--m-board)', icon: Shapes },
  { title: 'Shape', body: 'Turn the sketch into a written plan. Decisions, open questions and owners all sit in one shared document.', stage: 'doc', Pane: DocPane, hue: 'var(--m-doc)', icon: FileText },
  { title: 'Plan', body: 'Break the plan into tasks with priorities and due dates. The board shows what is blocked and what is next.', stage: 'task', Pane: () => <MiniBoard />, hue: 'var(--m-task)', icon: ListChecks },
  { title: 'Build', body: 'Open the files, write the code and talk it through on a call, all without leaving the project.', stage: 'code', Pane: CodePane, hue: 'var(--m-code)', icon: Code2 },
];

const WHEEL_R = 158;
const STEP_ANGLE = 90;

const WheelNode = ({ s, i, spin, on }) => {
  const Icon = s.icon;
  const x = useTransform(spin, (v) => Math.cos(((i * STEP_ANGLE + v) * Math.PI) / 180) * WHEEL_R);
  const y = useTransform(spin, (v) => Math.sin(((i * STEP_ANGLE + v) * Math.PI) / 180) * WHEEL_R);
  return (
    <motion.div
      data-module={s.stage}
      style={{ x, y }}
      className="absolute left-1/2 top-1/2 -ml-[34px] -mt-[34px]"
      aria-hidden="true"
    >
      <motion.div
        animate={{ scale: on ? 1.22 : 0.86 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className={`flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 transition-colors duration-300 ${
          on ? 'border-[var(--mod)] bg-[var(--mod)] text-[var(--on-ink)] shadow-[0_14px_30px_-10px_var(--mod)]' : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-muted)]'
        }`}
      >
        <Icon className="h-7 w-7" strokeWidth={2} />
      </motion.div>
    </motion.div>
  );
};

const Workflow = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, [0.06, 0.94], [0, -(STEP_ANGLE * (STEPS.length - 1))]);
  const spin = useSpring(raw, { stiffness: 70, damping: 20, mass: 0.8 });
  const ringRot = useTransform(spin, (v) => v);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const n = Math.max(0, Math.min(STEPS.length - 1, Math.round(((v - 0.06) / 0.88) * (STEPS.length - 1))));
    setStep((c) => (c === n ? c : n));
  });
  const current = STEPS[step];
  const Pane = current.Pane;
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section id="workflow" className="scroll-mt-20 border-y border-[var(--border-subtle)] bg-[var(--surface-raised)] pt-24 sm:pt-32">
      <div className={CONTAINER}>
        <SectionHead title="From first sketch to first release." body="Four moments, one place. Scroll and the wheel turns a feature from an idea into shipped code." />
      </div>

      {/* Phones and tablets: plain list of the same four steps. */}
      <div className={`${CONTAINER} mt-12 grid gap-4 pb-24 lg:hidden`}>
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.title} data-module={s.stage} className="rounded-[24px] border border-[var(--mod-line)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--mod)] text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-[15px] font-semibold text-[var(--text-muted)] tnum">Step {i + 1} of {STEPS.length}</span>
              </div>
              <h3 className="mt-4 font-display text-[28px] font-bold tracking-[-0.035em]">{s.title}</h3>
              <p className="mt-2 text-[17px] leading-[1.6] text-[var(--text-secondary)]">{s.body}</p>
            </div>
          );
        })}
      </div>

      {/* Desktop: pinned wheel that turns with scroll. */}
      <div ref={ref} className="relative hidden h-[460vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center">
          <div className={`${CONTAINER} grid grid-cols-12 items-center gap-12`}>
            <div className="col-span-5">
              <div className="relative mx-auto h-[420px] w-[420px]" role="img" aria-label={`Wheel showing step ${step + 1} of ${STEPS.length}: ${current.title}`}>
                <motion.div style={{ rotate: reduce ? 0 : ringRot }} className="absolute inset-[34px] rounded-full border-2 border-dashed border-[var(--border-strong)]" aria-hidden="true" />
                <div className="absolute inset-[96px] rounded-full border border-[var(--border-subtle)]" aria-hidden="true" />
                {STEPS.map((s, i) => (
                  <WheelNode key={s.title} s={s} i={i} spin={spin} on={i === step} />
                ))}
                <div data-module={current.stage} className="absolute left-1/2 top-1/2 flex h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-[var(--surface)] text-center shadow-[var(--shadow-lift)] ring-1 ring-[var(--mod-line)]">
                  <AnimatePresence mode="wait">
                    <motion.div key={current.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                      <span className="block text-[13.5px] font-semibold text-[var(--text-muted)] tnum">Step {step + 1} of {STEPS.length}</span>
                      <span className="mt-1 block font-display text-[28px] font-bold tracking-[-0.035em] text-[var(--mod-ink)]">{current.title}</span>
                    </motion.div>
                  </AnimatePresence>
                </div>
                {/* pointer toward the window */}
                <span className="absolute -right-3 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[11px] border-l-[16px] border-y-transparent border-l-[var(--accent)]" aria-hidden="true" />
              </div>
              <div className="mt-8 min-h-[110px]">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={current.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease }}
                    className="mx-auto max-w-[44ch] text-center text-[17.5px] leading-[1.6] text-[var(--text-secondary)]"
                  >
                    {current.body}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="col-span-7">
              <WindowFrame stage={{ hue: current.hue }}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.stage}
                    className="h-full"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <Pane />
                  </motion.div>
                </AnimatePresence>
              </WindowFrame>
              <div className="mx-auto mt-6 h-[3px] w-48 overflow-hidden rounded-full bg-[var(--border-subtle)]" aria-hidden="true">
                <motion.div style={{ scaleX: bar }} className="h-full origin-left rounded-full bg-[var(--accent)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Try it                                                              */
/* ------------------------------------------------------------------ */

const TryIt = () => {
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(0);
  const onFinish = useCallback(() => setFinished(true), []);

  return (
    <section id="try" className={`${CONTAINER} scroll-mt-20 py-24 sm:py-32`}>
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <h2 className="sx-display-l">Try the board. Click a card to move it on.</h2>
          <p className="mt-5 text-[18px] leading-[1.6] text-[var(--text-secondary)]">
            This is the same task board your team will use. Push every card to Done and watch the loop close.
          </p>
          <div className="mt-7 flex items-center gap-3">
            <AnimatePresence mode="wait">
              {finished ? (
                <motion.span key="ok" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2 rounded-full bg-[var(--success-soft)] px-4 py-2.5 text-[15.5px] font-semibold text-[var(--success)]">
                  <CheckCheck className="h-5 w-5" /> Shipped. That is the whole loop.
                </motion.span>
              ) : (
                <motion.span key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[15.5px] text-[var(--text-muted)]">
                  Tip: Tab to a card and press Enter works too.
                </motion.span>
              )}
            </AnimatePresence>
            <Button variant="secondary" size="sm" shape="pill" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => { setFinished(false); setRound((r) => r + 1); }}>
              Reset
            </Button>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-8" delay={0.1}>
          <div className="relative rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-[var(--shadow-lift)] sm:p-6">
            <div className="h-[420px] sm:h-[400px]">
              <MiniBoard key={round} interactive onFinish={onFinish} />
            </div>
            <AnimatePresence>
              {finished && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]" aria-hidden="true">
                  {Array.from({ length: 22 }).map((_, i) => (
                    <motion.span
                      key={i}
                      initial={{ x: '50%', y: '55%', opacity: 1, scale: 0.4 }}
                      animate={{ x: `${50 + Math.cos(i * 0.9) * (30 + (i % 4) * 9)}%`, y: `${55 + Math.sin(i * 0.9) * (34 + (i % 3) * 10)}%`, opacity: 0, scale: 1, rotate: i * 40 }}
                      transition={{ duration: 1.3, ease: 'easeOut' }}
                      className="absolute h-3 w-3 rounded-[3px]"
                      style={{ background: ['var(--m-project)', 'var(--m-task)', 'var(--m-code)', 'var(--m-board)', 'var(--m-doc)', 'var(--m-meet)'][i % 6] }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Audience                                                            */
/* ------------------------------------------------------------------ */

const AUDIENCE = [
  { module: 'doc', icon: Users, title: 'Student teams', body: 'Split a capstone into tasks, write the report together and keep every file in one project, even when schedules never line up.' },
  { module: 'task', icon: FolderKanban, title: 'Product squads', body: 'Keep roadmap, specs and sprint work side by side, and let viewers follow along without editing a thing.' },
  { module: 'code', icon: Code2, title: 'Remote engineers', body: 'Review a diagram on the whiteboard, jump into the code, and talk it through on a call in the same window.' },
];

const Audience = () => (
  <section className={`${CONTAINER} pb-24 sm:pb-32`}>
    <SectionHead title="Built for people who build together." />
    <div className="mt-12 grid gap-5 md:grid-cols-3">
      {AUDIENCE.map((a, i) => {
        const Icon = a.icon;
        return (
          <Reveal key={a.title} delay={i * 0.1}>
            <Tilt rotationFactor={7} isReverse className="h-full">
            <div
              data-module={a.module}
              className="h-full rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] p-8 shadow-[var(--shadow-xs)] transition-[border-color,box-shadow] duration-300 hover:border-[var(--mod-line)] hover:shadow-[var(--shadow-lift)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--mod-soft)] text-[var(--mod-ink)]">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-6 font-display text-[26px] font-semibold tracking-[-0.03em]">{a.title}</h3>
              <p className="mt-3 text-[17px] leading-[1.6] text-[var(--text-secondary)]">{a.body}</p>
            </div>
            </Tilt>
          </Reveal>
        );
      })}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

const FAQ = [
  ['Do I need to install anything?', 'No. ConvergeDesk runs in the browser, including the code editor and video meetings.', 'code'],
  ['Can several people edit the same document at once?', 'Yes. Edits, cursors and selections sync in real time, and the same goes for whiteboards.', 'doc'],
  ['How do I add my team?', 'Invite people to a project by link or email and pick a role for each: owner, editor or viewer.', 'project'],
  ['What can the AI assistant do?', 'It answers questions using your project documents and can turn a whiteboard sketch into starter code.', 'meet'],
  ['Can I bring in existing documents?', 'Word and PDF files can be imported straight into a project, so nothing gets retyped.', 'task'],
  ['Who can see my project?', 'Only the people you invite. Roles decide who can edit and who can only read along.', 'board'],
  ['Does it work on a phone?', 'Yes. The layouts adapt to small screens, so you can check the board or join a call on the move.', 'doc'],
].map(([title, body, module], id) => ({ id, title, body, module }));

const Faq = () => (
  <section id="faq" className="scroll-mt-20 pb-24 sm:pb-32">
    <div className={CONTAINER}>
      <SectionHead title="Questions, answered." body="Drag the cards, use the arrow keys, or let them drift." />
    </div>
    <Reveal className="mx-auto mt-12 w-full max-w-[1500px] px-2 sm:px-6" delay={0.1}>
      <CurvedCarousel items={FAQ} label="Frequently asked questions" curve={0.55} />
    </Reveal>
  </section>
);

/* ------------------------------------------------------------------ */
/* Closing CTA + footer                                                */
/* ------------------------------------------------------------------ */

const MARQUEE = ['Sketch', 'Plan', 'Write', 'Build', 'Ship'];

const OutlineMarquee = ({ reverse = false, className = '' }) => {
  const row = (k) => (
    <div key={k} className="flex shrink-0 items-center gap-10 pr-10">
      {[...MARQUEE, ...MARQUEE].map((w, i) => (
        <React.Fragment key={i}>
          <span
            className="font-display text-[clamp(4rem,11vw,9rem)] font-bold leading-none tracking-[-0.04em] text-transparent"
            style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.14)' }}
          >
            {w}
          </span>
          <span className="h-4 w-4 shrink-0 rounded-full bg-white/20" />
        </React.Fragment>
      ))}
    </div>
  );
  return (
    <div className={`flex overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        className="flex shrink-0"
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 40, ease: 'linear', repeat: Infinity }}
      >
        {row(0)}
        {row(1)}
      </motion.div>
    </div>
  );
};

/** Pulls its child toward the cursor, with pulsing rings behind it. */
const Magnetic = ({ children, strength = 0.32 }) => {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14, mass: 0.4 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="relative inline-block p-6">
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full border border-white/50"
          animate={{ scale: [1, 1.55], opacity: [0.5, 0] }}
          transition={{ duration: 2.4, ease: 'easeOut', repeat: Infinity, delay: i * 1.2 }}
        />
      ))}
      <motion.div style={{ x, y }} className="relative">
        {children}
      </motion.div>
    </div>
  );
};

const FloatChip = ({ Icon, hue, pos, depth, px, py, i }) => {
  const x = useTransform(px, [0, 1], [-depth, depth]);
  const y = useTransform(py, [0, 1], [-depth, depth]);
  return (
    <motion.div style={{ ...pos, x, y }} className="pointer-events-none absolute hidden sm:block" aria-hidden="true">
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [0, i % 2 ? 6 : -6, 0] }}
        transition={{ duration: 4 + i * 0.7, ease: 'easeInOut', repeat: Infinity }}
        className="flex h-16 w-16 items-center justify-center rounded-[20px] text-[var(--on-ink)] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/25"
        style={{ background: hue }}
      >
        <Icon className="h-7 w-7" strokeWidth={2.1} />
      </motion.div>
    </motion.div>
  );
};

const CHIPS = [
  { Icon: FileText, hue: 'var(--m-doc)', pos: { left: '6%', top: '14%' }, depth: 40 },
  { Icon: ListChecks, hue: 'var(--m-task)', pos: { right: '7%', top: '12%' }, depth: 28 },
  { Icon: Shapes, hue: 'var(--m-board)', pos: { left: '13%', bottom: '17%' }, depth: 55 },
  { Icon: Code2, hue: 'var(--m-code)', pos: { right: '12%', bottom: '19%' }, depth: 36 },
  { Icon: Video, hue: 'var(--m-meet)', pos: { left: '44%', top: '5%' }, depth: 22 },
];

const CtaPanel = ({ onStart, onLogin, isAuthenticated }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });
  const sx = useTransform(px, (v) => `${v * 100}%`);
  const sy = useTransform(py, (v) => `${v * 100}%`);
  const spot = useMotionTemplate`radial-gradient(560px circle at ${sx} ${sy}, rgba(255,255,255,0.16), transparent 62%)`;
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  const blob = (color, size, pos, path, dur) => (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute rounded-full opacity-45 blur-[90px]"
      style={{ background: color, width: size, height: size, ...pos }}
      animate={reduce ? undefined : { x: path[0], y: path[1], scale: [1, 1.25, 1] }}
      transition={{ duration: dur, ease: 'easeInOut', repeat: Infinity }}
    />
  );

  return (
    <div ref={ref} onPointerMove={onMove} className="relative isolate overflow-hidden rounded-[40px] bg-[linear-gradient(135deg,var(--cta-from),var(--cta-to))] px-6 py-24 text-center text-white sm:px-14 sm:py-36">
      {blob('#ffffff', 520, { left: '-8%', top: '-30%' }, [[0, 120, -40, 0], [0, 60, 120, 0]], 14)}
      {blob('var(--m-board)', 420, { right: '-6%', top: '10%' }, [[0, -140, -30, 0], [0, 80, -60, 0]], 17)}
      {blob('var(--m-doc)', 380, { left: '30%', bottom: '-35%' }, [[0, 160, -120, 0], [0, -50, 20, 0]], 19)}

      <OutlineMarquee className="pointer-events-none absolute inset-x-0 top-[8%]" />
      <OutlineMarquee reverse className="pointer-events-none absolute inset-x-0 bottom-[12%]" />

      {/* Retro floor grid rushing toward you */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] [mask-image:linear-gradient(to_top,#000_10%,transparent)]" style={{ perspective: 420 }}>
        <motion.div
          className="absolute inset-x-[-60%] bottom-0 h-[220%] origin-bottom"
          style={{
            rotateX: 66,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.28) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
          animate={reduce ? undefined : { backgroundPositionY: ['0px', '72px'] }}
          transition={{ duration: 2.4, ease: 'linear', repeat: Infinity }}
        />
      </div>

      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: spot }} />
      {CHIPS.map((c, i) => (
        <FloatChip key={i} {...c} px={px} py={py} i={i} />
      ))}

      <div className="relative z-10">
        <Reveal>
          <motion.h2
            className="mx-auto max-w-[14ch] font-display text-[clamp(2.8rem,7vw,6rem)] font-bold leading-[0.98] tracking-[-0.05em]"
            style={{
              color: 'transparent',
              WebkitTextFillColor: 'transparent',
              backgroundImage: 'linear-gradient(100deg, #fff 25%, color-mix(in srgb, var(--m-doc) 14%, white) 40%, color-mix(in srgb, var(--m-board) 14%, white) 50%, color-mix(in srgb, var(--m-doc) 14%, white) 60%, #fff 75%)',
              backgroundSize: '260% 100%',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
            }}
            animate={reduce ? undefined : { backgroundPosition: ['100% 0%', '0% 0%'] }}
            transition={{ duration: 7, ease: 'linear', repeat: Infinity }}
          >
            Bring the whole build into one room.
          </motion.h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-6 max-w-[48ch] text-[18px] leading-[1.6] text-white/75">
            Create a project, invite your team and start working together in minutes.
          </p>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <Magnetic>
              <Button size="xl" shape="pill" onClick={onStart} className="!bg-white !text-[#3345c9] hover:!bg-white/90" rightIcon={<ArrowRight className="h-5 w-5" />}>
                {isAuthenticated ? 'Open workspace' : 'Create your workspace'}
              </Button>
            </Magnetic>
            {!isAuthenticated && (
              <Button size="lg" shape="pill" variant="outline" onClick={onLogin} className="!border-white/30 !text-white hover:!bg-white/10">
                Sign in
              </Button>
            )}
          </div>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-[14.5px] font-medium text-white/75">
            {['No install', 'Real-time sync', 'Role-based access'].map((t) => (
              <li key={t} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 ring-1 ring-white/15">
                <Check className="h-4 w-4 text-[color-mix(in_srgb,var(--m-code)_55%,white)]" strokeWidth={2.6} /> {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
};

const YEAR = new Date().getFullYear();
const WORD_HUES = ['var(--m-project)', 'var(--m-task)', 'var(--m-doc)', 'var(--m-board)', 'var(--m-code)', 'var(--m-meet)'];
const SERIF = { fontFamily: "'Playfair Display', Georgia, serif" };

/** Giant serif wordmark, cropped by the page edge. Letters lift and light up on hover. */
const Wordmark = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -5% 0px' });
  return (
    <div ref={ref} className={`${CONTAINER} select-none overflow-hidden pt-10`} style={{ height: 'clamp(5.5rem, 9.6vw, 9rem)' }} aria-hidden="true">
      <div className="flex justify-center font-extrabold" style={{ ...SERIF, letterSpacing: '-0.03em', fontSize: 'min(12.6vw, 10.2rem)', lineHeight: 0.9 }}>
        {[...'ConvergeDesk'].map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block cursor-default"
            style={{ color: 'rgba(255,255,255,0.11)' }}
            animate={inView ? { y: [0, -24, 0] } : { y: 0 }}
            transition={{ duration: 0.9, ease, delay: i * 0.05 }}
            whileHover={{ y: -18, color: WORD_HUES[i % WORD_HUES.length], transition: { type: 'spring', stiffness: 300, damping: 12 } }}
          >
            {ch}
          </motion.span>
        ))}
      </div>
    </div>
  );
};

const FOOT_COLS = [
  ['Product', [['Platform', '#product'], ['Workflow', '#workflow'], ['Live demo', '#try'], ['FAQ', '#faq']]],
  ['Workspace', [['Documents', '#product'], ['Tasks', '#product'], ['Whiteboards', '#product'], ['Code', '#product']]],
];

const CtaFooter = ({ onStart, onLogin, isAuthenticated }) => {
  const linkCls = 'inline-block cursor-pointer text-[17px] font-medium text-white/85 transition-colors hover:text-white';
  const labelCls = 'font-mono text-[12.5px] font-medium uppercase tracking-[0.18em] text-white/45';
  return (
    <>
      <section className={`${CONTAINER} pb-6`}>
        <CtaPanel onStart={onStart} onLogin={onLogin} isAuthenticated={isAuthenticated} />
      </section>

      <footer className="mt-10 bg-[var(--stage-deep)] text-white">
        <div className={`${CONTAINER} grid gap-12 pb-14 pt-16 md:grid-cols-12`}>
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark size={42} />
              <span className="font-display text-[22px] font-bold tracking-[-0.03em] text-white">ConvergeDesk</span>
            </div>
            <p className="mt-6 max-w-[21ch] text-[clamp(1.7rem,2.6vw,2.2rem)] font-bold leading-[1.15] text-white" style={SERIF}>
              One workspace, <em className="font-semibold text-[var(--m-task)]">from idea to implementation.</em>
            </p>
            <button
              onClick={onStart}
              className="mt-7 inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--m-code)] px-6 text-[16px] font-semibold text-[var(--stage-deep)] transition-transform hover:-translate-y-0.5"
            >
              {isAuthenticated ? 'Open workspace' : 'Get started'}
              <ArrowRight className="h-4 w-4 -rotate-45" />
            </button>
          </div>

          {FOOT_COLS.map(([title, links]) => (
            <div key={title} className="md:col-span-2">
              <h3 className={labelCls}>{title}</h3>
              <ul className="mt-6 space-y-4">
                {links.map(([l, h]) => (
                  <li key={l}>
                    <a href={h} onClick={(e) => { e.preventDefault(); scrollToHash(h); }} className={linkCls}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="md:col-span-3">
            <h3 className={labelCls}>Account</h3>
            <ul className="mt-6 space-y-4">
              {!isAuthenticated && (
                <li>
                  <button onClick={onLogin} className={linkCls}>Sign in</button>
                </li>
              )}
              <li>
                <button onClick={onStart} className={linkCls}>{isAuthenticated ? 'Open workspace' : 'Create account'}</button>
              </li>
            </ul>
          </div>
        </div>

        <div className={CONTAINER}>
          <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-7 sm:flex-row sm:items-center">
            <p className="text-[15px] text-white/55">&copy; {YEAR} ConvergeDesk. All rights reserved.</p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/20 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              Back to top <ArrowRight className="h-4 w-4 -rotate-90" />
            </button>
          </div>
        </div>

        <Wordmark />
      </footer>
    </>
  );
};

/* ------------------------------------------------------------------ */

export const PremiumLanding = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const start = useCallback(() => navigate(isAuthenticated ? '/dashboard' : '/signup'), [navigate, isAuthenticated]);
  const login = useCallback(() => navigate('/login'), [navigate]);

  useEffect(() => {
    const prev = document.title;
    document.title = 'ConvergeDesk — One workspace from idea to implementation';
    return () => {
      document.title = prev;
    };
  }, []);

  const props = useMemo(() => ({ onStart: start, onLogin: login, isAuthenticated }), [start, login, isAuthenticated]);

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent text-[var(--text-primary)]">
      <Intro />
      <ScrollProgress />
      <Navbar {...props} />
      <main>
        <Hero onStart={start} isAuthenticated={isAuthenticated} />
        <Statement />
        <OrbSection />
        <Bento />
        <Workflow />
        <TryIt />
        <Audience />
        <Faq />
      </main>
      <CtaFooter {...props} />
    </div>
  );
};
