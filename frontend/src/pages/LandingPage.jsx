import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, FileText,
  LayoutDashboard, ListChecks, Menu, Moon, Play, Shapes, Sparkles, Sun, Users,
  WandSparkles, X,
} from 'lucide-react';

const features = [
  { icon: BookOpen, title: 'Plan lessons together', text: 'Turn a good idea into a clear lesson plan your whole team can build on.' },
  { icon: FileText, title: 'Keep resources close', text: 'Share notes, handouts and decisions right beside the work they support.' },
  { icon: ListChecks, title: 'See what needs doing', text: 'Give every task an owner and a due date. Know what is ready at a glance.' },
  { icon: Shapes, title: 'Make ideas visible', text: 'Map a unit, sketch a concept and think together on a shared canvas.' },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isDark, cycleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const go = (path) => navigate(path);
  const startPath = isAuthenticated ? '/projects' : '/signup';

  return (
    <div className="landing-page min-h-screen overflow-hidden bg-[var(--canvas)] text-[var(--text-primary)]">
      <header className="landing-nav sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--surface-glass)] backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <button onClick={() => go('/')} className="flex items-center gap-3" aria-label="ConvergeDesk home">
            <span className="brand-mark flex h-10 w-10 items-center justify-center rounded-[14px] bg-[var(--accent)] text-[var(--accent-contrast)] shadow-lg"><BookOpen size={19} /></span>
            <span className="text-left"><span className="block font-display text-[16px] font-bold tracking-[-.04em]">Converge<span className="text-[var(--accent)]">Desk</span></span><span className="block text-[10px] font-semibold uppercase tracking-[.16em] text-[var(--text-muted)]">Classroom, connected</span></span>
          </button>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#how-it-works" className="landing-link">How it works</a><a href="#features" className="landing-link">For your team</a><a href="#about" className="landing-link">Our approach</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={cycleTheme} className="icon-button" aria-label="Toggle color theme">{isDark ? <Moon size={17} /> : <Sun size={17} />}</button>
            <button onClick={() => go('/login')} className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] sm:inline-flex">Sign in</button>
            <button onClick={() => go(startPath)} className="hidden items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-md shadow-[var(--accent)]/20 transition hover:-translate-y-0.5 hover:bg-[var(--accent-strong)] sm:inline-flex">Get started <ArrowRight size={15} /></button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="icon-button md:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
          </div>
        </div>
        {menuOpen && <div className="mobile-nav md:hidden"><a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a href="#features" onClick={() => setMenuOpen(false)}>For your team</a><button onClick={() => go(startPath)}>Get started <ArrowRight size={16} /></button></div>}
      </header>

      <main>
        <section className="hero-section relative mx-auto max-w-[1240px] px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
          <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[.92fr_1.08fr] lg:gap-10">
            <div className="hero-copy relative z-10 mx-auto max-w-[600px] text-center lg:mx-0 lg:text-left">
              <div className="eyebrow-pill mx-auto mb-6 w-fit lg:mx-0"><Sparkles size={14} /> A calmer way to work together</div>
              <h1 className="font-display text-[clamp(3rem,7vw,5.6rem)] font-bold leading-[.99] tracking-[-.065em]">More time for <span className="hero-highlight">the moments<br className="hidden sm:block" /> that matter.</span></h1>
              <p className="mx-auto mt-6 max-w-[510px] text-[17px] leading-[1.75] text-[var(--text-secondary)] lg:mx-0">Bring lesson planning, shared resources and team conversations into one welcoming space—so the important work feels easier to see and do.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <button onClick={() => go(startPath)} className="primary-cta">Create your workspace <ArrowRight size={17} /></button>
                <a href="#how-it-works" className="secondary-cta"><span className="play-icon"><Play size={13} fill="currentColor" /></span> Take a quick look</a>
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12px] font-medium text-[var(--text-muted)] lg:justify-start">{['Easy to get started', 'Made for teamwork', 'Everything in one place'].map((x) => <span key={x} className="inline-flex items-center gap-1.5"><Check size={14} className="text-[var(--success)]" />{x}</span>)}</div>
            </div>

            <div id="how-it-works" className="hero-visual relative mx-auto w-full max-w-[600px] lg:mr-0">
              <div className="visual-glow" />
              <div className="workspace-preview relative overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface)] shadow-[var(--shadow-menu)]">
                <div className="flex h-12 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 sm:px-5"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[var(--ink)]"/><span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]"/><span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-soft)]"/></div><span className="rounded-full bg-[var(--surface)] px-3 py-1 text-[10px] font-medium text-[var(--text-muted)]">Grade 5 · Science unit</span><span className="h-7 w-7 rounded-full bg-[var(--cta-action)] text-center text-[11px] font-bold leading-7 text-[var(--cta-text)]">M</span></div>
                <div className="grid min-h-[350px] sm:grid-cols-[145px_1fr]">
                  <aside className="hidden border-r border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3 sm:block"><div className="mb-4 flex items-center gap-2 px-2 py-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]"><BookOpen size={14}/></span><span className="text-[11px] font-bold">My classroom</span></div>{[['Overview',LayoutDashboard],['Lesson plans',BookOpen],['Resources',FileText],['Team tasks',ListChecks]].map(([label,Icon],i)=><div key={label} className={`mb-1 flex items-center gap-2 rounded-lg px-2 py-2 text-[10px] font-medium ${i===1?'bg-[var(--accent-soft)] text-[var(--accent)]':'text-[var(--text-muted)]'}`}><Icon size={13}/>{label}</div>)}<div className="mt-6 rounded-xl bg-[var(--warning-soft)] p-3 text-[10px] leading-relaxed text-[var(--text-primary)]"><Sparkles size={13} className="mb-2"/><b>Small steps count.</b><br/>Your team is 3 of 4 lessons ready.</div></aside>
                  <div className="p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3"><div><div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[var(--accent)]">Tuesday, October 14</div><h2 className="mt-1 font-display text-[20px] font-bold tracking-[-.04em] sm:text-[24px]">Good morning, Maya <span className="inline-block origin-bottom animate-wave">☀️</span></h2><p className="mt-1 text-[11px] text-[var(--text-muted)]">Here’s what your team is working on.</p></div><span className="hidden items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--success)] sm:inline-flex"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current"/>Team is active</span></div>
                    <div className="mt-5 grid grid-cols-3 gap-2.5">{[['4','Lessons this week','var(--surface-raised)'],['3','Ready to teach','var(--success-soft)'],['2','Need a review','var(--warning-soft)']].map(([n,label,bg])=><div key={label} className="rounded-xl border border-[var(--border-subtle)] p-3" style={{background:bg}}><div className="font-display text-[22px] font-bold tracking-[-.05em]">{n}</div><div className="mt-1 text-[9px] font-medium text-[var(--text-secondary)] sm:text-[10px]">{label}</div></div>)}</div>
                    <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3.5 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-[11px] font-bold">Up next</p><p className="mt-0.5 text-[9px] text-[var(--text-muted)]">A shared plan your team can shape</p></div><span className="rounded-lg bg-[var(--info-soft)] px-2 py-1 text-[9px] font-semibold text-[var(--text-primary)]">Science</span></div><div className="mt-3 flex items-center gap-3 rounded-xl bg-[var(--surface-raised)] p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"><WandSparkles size={18}/></span><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-bold">How do plants grow?</p><p className="mt-1 text-[9px] text-[var(--text-muted)]">Explore · Observe · Share</p></div><div className="flex -space-x-2"><span className="avatar-dot">A</span><span className="avatar-dot">J</span><span className="avatar-dot">M</span></div></div><div className="mt-3 flex items-center gap-2 text-[9px] text-[var(--text-muted)]"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-inset)]"><span className="block h-full w-3/4 rounded-full bg-[var(--accent)]"/></span>3 of 4 steps ready</div></div>
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] px-3 py-2.5"><span className="flex items-center gap-2 text-[10px] font-semibold"><span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]"><Users size={13}/></span>Team check-in</span><span className="text-[9px] text-[var(--text-muted)]">Today, 2:30 PM <ChevronRight size={12} className="inline"/></span></div>
                  </div>
                </div>
              </div>
              <div className="float-card float-card-top"><span className="float-icon"><Check size={15}/></span><span><b>Plan ready</b><small>Your team is all set</small></span></div>
              <div className="float-card float-card-bottom"><span className="float-icon"><CircleHelp size={15}/></span><span><b>One shared space</b><small>Less searching, more teaching</small></span></div>
            </div>
          </div>
        </section>

        <section id="features" className="feature-section px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-[1240px]"><div className="mx-auto max-w-[650px] text-center"><span className="section-kicker">A little less juggling</span><h2 className="section-title">Your team’s work, <span>all in rhythm.</span></h2><p className="mt-4 text-[15px] leading-7 text-[var(--text-secondary)]">The pieces teachers use every day belong together. ConvergeDesk gives your team a shared place to plan, prepare and follow through.</p></div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(({icon:Icon,title,text},i)=><article key={title} className="feature-card" style={{'--stagger':`${i*90}ms`}}><span className={`feature-icon feature-icon-${i}`}><Icon size={20}/></span><h3>{title}</h3><p>{text}</p><span className="feature-arrow"><ArrowRight size={15}/></span></article>)}</div>
          </div>
        </section>

        <section id="about" className="mx-auto grid max-w-[1240px] items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24"><div className="relative mx-auto w-full max-w-[520px]"><div className="note-board"><span className="section-kicker">The work behind a great day</span><div className="mt-5 space-y-3"><div className="note-row"><span className="note-check checked"><Check size={13}/></span><span><b>Share the lesson outline</b><small>With the grade 5 team</small></span><span className="note-tag tag-green">Ready</span></div><div className="note-row"><span className="note-check"><span/></span><span><b>Gather the class materials</b><small>Worksheet and activity cards</small></span><span className="note-tag tag-lilac">In progress</span></div><div className="note-row"><span className="note-check"><span/></span><span><b>Leave notes for tomorrow</b><small>Two quick reflections</small></span><span className="note-tag tag-peach">Next up</span></div></div><div className="mt-5 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-4 text-[11px] text-[var(--text-muted)]"><Users size={15} className="text-[var(--accent)]"/> Shared with your teaching team</div></div></div><div><span className="section-kicker">Built around real teamwork</span><h2 className="section-title text-left">A clearer plan.<br/><span>A more present you.</span></h2><p className="mt-5 max-w-[490px] text-[15px] leading-7 text-[var(--text-secondary)]">Good teaching takes a lot of behind-the-scenes coordination. Keep the plans, small details and team handoffs together, so your attention can stay where it matters.</p><button onClick={() => go(startPath)} className="primary-cta mt-7">Bring your team together <ArrowRight size={17}/></button></div></section>

        <section className="bottom-cta mx-5 mb-16 rounded-[28px] px-6 py-14 text-center sm:mx-8 sm:px-10 sm:py-16"><span className="cta-spark"><Sparkles size={17}/></span><h2 className="mx-auto mt-4 max-w-[650px] font-display text-[clamp(2rem,4vw,3.3rem)] font-bold leading-[1.08] tracking-[-.055em]">Make room for the work<br className="hidden sm:block"/> that makes a difference.</h2><p className="mx-auto mt-4 max-w-[470px] text-sm leading-6 text-[var(--accent-contrast)]/75">Start with one team, one plan and a little more breathing room in your day.</p><button onClick={() => go(startPath)} className="cta-light-button mt-7">Get started with ConvergeDesk <ArrowRight size={16}/></button></section>
      </main>
      <footer className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-4 border-t border-[var(--border-subtle)] px-5 py-7 text-xs text-[var(--text-muted)] sm:flex-row sm:px-8"><span className="flex items-center gap-2 font-semibold text-[var(--text-secondary)]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)]"><BookOpen size={14}/></span>ConvergeDesk</span><span>A little more room for great teaching.</span><div className="flex gap-4"><button onClick={() => go('/login')} className="hover:text-[var(--text-primary)]">Sign in</button><button onClick={() => go('/signup')} className="hover:text-[var(--text-primary)]">Get started</button></div></footer>
    </div>
  );
};
