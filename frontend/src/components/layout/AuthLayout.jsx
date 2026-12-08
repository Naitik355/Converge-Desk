import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, FileText, Moon, Sun, Video } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const EASE = [0.22, 1, 0.36, 1];

const Mark = ({ size = 36 }) => (
  <span
    className="flex items-center justify-center rounded-[11px] bg-[var(--ink)] text-[var(--on-ink)]"
    style={{ width: size, height: size }}
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 5.5h7.5M3 10.5h5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12.25" cy="10.5" r="1.7" fill="var(--gold)" />
    </svg>
  </span>
);

/* ---------- Floating cards on the art panel ---------- */

const Float = ({ children, className = '', delay = 0, rotate = 0, amp = 10, dur = 7 }) => (
  <motion.div
    initial={{ opacity: 0, y: 40, rotate: 0 }}
    animate={{ opacity: 1, y: 0, rotate }}
    transition={{ duration: 1, delay, ease: EASE }}
    className={`absolute ${className}`}
  >
    <motion.div
      animate={{ y: [0, -amp, 0] }}
      transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay: delay * 2 }}
    >
      {children}
    </motion.div>
  </motion.div>
);

const TaskCard = () => {
  const [n, setN] = useState(1);
  useEffect(() => {
    const id = setInterval(() => setN((v) => (v + 1) % 4), 1800);
    return () => clearInterval(id);
  }, []);
  const rows = ['Finalize the workspace spec', 'Review the editor prototype', 'Prep the launch checklist'];
  return (
    <div className="w-[300px] rounded-2xl bg-[#fffcf6] p-5 text-[#1f1a14] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
      <div className="mb-3.5 flex items-center justify-between">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#7a6f60]">Release 2.4</span>
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#2e5a43]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2e5a43] opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2e5a43]" />
          </span>
          Live
        </span>
      </div>
      <ul className="space-y-2">
        {rows.map((r, i) => {
          const done = i < n;
          return (
            <li key={r} className="flex items-center gap-3 rounded-lg bg-[#f4eddd] px-3 py-2.5">
              <motion.span
                animate={{ backgroundColor: done ? '#2e5a43' : 'rgba(0,0,0,0)', borderColor: done ? '#2e5a43' : 'rgba(60,42,18,0.3)' }}
                className="flex h-4 w-4 items-center justify-center rounded-full border"
              >
                <motion.span animate={{ scale: done ? 1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
                </motion.span>
              </motion.span>
              <span className={`text-[12.5px] font-medium ${done ? 'text-[#7a6f60] line-through' : ''}`}>{r}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const DocCard = () => (
  <div className="relative w-[250px] rounded-2xl bg-[#fffcf6] p-5 text-[#1f1a14] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
    <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold text-[#7a6f60]">
      <FileText className="h-3.5 w-3.5 text-[#2e5a43]" /> Launch plan.doc
    </div>
    {[100, 82, 92, 58].map((w, i) => (
      <motion.div
        key={i}
        initial={{ width: 0 }}
        animate={{ width: `${w}%` }}
        transition={{ duration: 1, delay: 1.2 + i * 0.15, ease: EASE }}
        className="mb-2 h-2 rounded-full bg-[#e6ddc9]"
      />
    ))}
    <motion.span
      animate={{ x: [0, 60, 20, 0], y: [0, 10, -4, 0] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute right-6 top-12 rounded-md bg-[#c27a45] px-1.5 py-0.5 text-[10px] font-bold text-white"
    >
      Maya
    </motion.span>
  </div>
);

const CallChip = () => (
  <div className="flex items-center gap-3 rounded-full bg-[#fffcf6]/95 py-2.5 pl-3 pr-5 text-[#1f1a14] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)]">
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2e5a43] text-white">
      <Video className="h-4 w-4" />
    </span>
    <span>
      <span className="block text-[12.5px] font-bold leading-tight">Standup</span>
      <span className="block text-[11px] text-[#7a6f60]">4 people · live</span>
    </span>
  </div>
);

const TABS = [
  ['/login', 'Sign in'],
  ['/signup', 'Create account'],
];

export const AuthLayout = ({ eyebrow, title, description, children }) => {
  const { isDark, cycleTheme } = useTheme();
  const { pathname } = useLocation();

  return (
    <div className="no-select min-h-screen bg-[var(--canvas)] p-3 text-[var(--text-primary)] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-3 lg:p-4">
      {/* ================= FORM SIDE ================= */}
      <main className="relative flex min-h-[calc(100vh-24px)] flex-col px-5 sm:px-10 lg:min-h-[calc(100vh-32px)] lg:px-14">
        <div className="flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <Mark />
            <span className="font-display text-[18px] font-bold tracking-[-0.04em]">ConvergeDesk</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/landing"
              className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 font-display text-[13px] font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] sm:flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to home
            </Link>
            <button
              onClick={cycleTheme}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
              aria-label="Toggle theme"
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="auth-form w-full max-w-[430px]">
            {/* Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="relative mb-9 grid grid-cols-2 rounded-full bg-[var(--surface-inset)] p-1.5"
            >
              {TABS.map(([to, label]) => {
                const active = pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`relative z-10 rounded-full py-3 text-center font-display text-[14px] font-semibold transition-colors ${
                      active ? 'text-[var(--on-ink)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--ink)] shadow-[var(--shadow-sm)]"
                      />
                    )}
                    {label}
                  </Link>
                );
              })}
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
              className="sx-eyebrow flex items-center gap-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
              {eyebrow}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
              className="font-serif-display mt-3 text-[clamp(2.1rem,4vw,2.9rem)] leading-[1.05] tracking-[-0.035em]"
            >
              {title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-3.5 text-[15px] leading-relaxed text-[var(--text-muted)]"
            >
              {description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
              className="mt-9"
            >
              {children}
            </motion.div>
          </div>
        </div>

        <p className="pb-6 text-center text-[12px] text-[var(--text-muted)]">
          © {new Date().getFullYear()} ConvergeDesk
        </p>
      </main>

      {/* ================= ART SIDE ================= */}
      <aside className="relative hidden overflow-hidden rounded-[32px] bg-[var(--deep)] text-[var(--on-deep)] lg:block">
        <div className="sx-dots pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000,transparent_80%)]" />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 50, -20, 0], y: [0, 40, 70, 0], scale: [1, 1.15, 0.95, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-20 top-1/4 h-[460px] w-[460px] rounded-full bg-[#4f8a68] opacity-[0.3] blur-[120px]"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -40, 20, 0], y: [0, -50, 20, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 right-0 h-[380px] w-[380px] rounded-full bg-[#c27a45] opacity-[0.22] blur-[120px]"
        />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--on-deep)]/55"
          >
            Docs · Tasks · Canvas · Code · Calls
          </motion.p>

          <div className="relative h-[430px]">
            <Float className="left-0 top-0" delay={0.5} rotate={-3} amp={9} dur={7}>
              <DocCard />
            </Float>
            <Float className="right-0 top-[110px]" delay={0.7} rotate={3} amp={12} dur={8}>
              <TaskCard />
            </Float>
            <Float className="bottom-2 left-8" delay={0.9} rotate={-1.5} amp={8} dur={6}>
              <CallChip />
            </Float>
          </div>

          <div>
            <h2 className="font-serif-display max-w-lg text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[1.04] tracking-[-0.035em] text-[var(--on-deep)]">
              {['Where', 'ideas', 'become'].map((w, i) => (
                <span key={w} className="mr-[0.22em] inline-block overflow-hidden align-bottom pb-[0.1em]">
                  <motion.span
                    className="inline-block"
                    initial={{ y: '115%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: EASE }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
              <span className="inline-block overflow-hidden align-bottom pb-[0.1em]">
                <motion.span
                  className="inline-block italic text-[#e0a272]"
                  initial={{ y: '115%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
                >
                  shipped work.
                </motion.span>
              </span>
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9, ease: EASE }}
              className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-[var(--on-deep)]/65"
            >
              One calm workspace for your whole team, from the first note to the final commit.
            </motion.p>
          </div>
        </div>
      </aside>
    </div>
  );
};
