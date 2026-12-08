import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { listProjects } from '../api/projects';
import { getProjectTasks, updateTask } from '../api/tasks';
import { getProjectBoards } from '../api/boards';
import { ProjectCard, projectHue } from '../components/projects/ProjectCard';
import { CreateProjectModal } from '../components/projects/CreateProjectModal';
import { EditProjectModal } from '../components/projects/EditProjectModal';
import { DeleteProjectDialog } from '../components/projects/DeleteProjectDialog';
import { ProgressRing } from '../components/dashboard/ProgressRing';
import { Button } from '../components/common/Button';
import { Card, Panel } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { CardSkeleton, StatSkeleton } from '../components/common/LoadingSkeleton';
import { PriorityBadge } from '../components/common/Badge';
import { StatTile } from '../components/common/StatTile';
import {
  FolderKanban,
  ListChecks,
  Shapes,
  Plus,
  ArrowRight,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
  Code2,
  Video,
  FileText,
  CalendarClock,
  CheckCheck,
  Flame,
} from 'lucide-react';

const ease = [0.22, 1, 0.36, 1];

/* One orchestrated entrance: sections rise in sequence, once. */
const page = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.04 } } };
const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

const QUICK_ACTIONS = [
  { title: 'Documents', note: 'Write together in real time', path: '/documents', icon: FileText, module: 'doc' },
  { title: 'Code workspace', note: 'Open the browser IDE', path: '/code', icon: Code2, module: 'code' },
  { title: 'Whiteboards', note: 'Sketch the architecture', path: '/whiteboards', icon: Shapes, module: 'board' },
  { title: 'Team & meetings', note: 'Start a huddle', path: '/meetings', icon: Video, module: 'meet' },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'high', label: 'High priority' },
  { key: 'soon', label: 'Due soon' },
  { key: 'progress', label: 'In progress' },
];

const DAY = 86400000;
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const daysUntil = (iso) => Math.round((new Date(iso).setHours(0, 0, 0, 0) - startOfToday()) / DAY);

const dueLabel = (iso) => {
  if (!iso) return { text: 'No date', tone: 'muted' };
  const d = daysUntil(iso);
  const short = new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (d < 0) return { text: `Overdue · ${short}`, tone: 'error' };
  if (d === 0) return { text: 'Due today', tone: 'warning' };
  if (d === 1) return { text: 'Due tomorrow', tone: 'warning' };
  if (d <= 3) return { text: short, tone: 'warning' };
  return { text: short, tone: 'muted' };
};

const TONE = {
  error: 'text-[var(--error)] font-semibold',
  warning: 'text-[var(--warning)] font-semibold',
  muted: 'text-[var(--text-muted)]',
};

/* Animated check: the ring fills, then the tick draws itself. */
const TaskCheck = ({ done, onClick, label }) => (
  <motion.button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    whileHover={{ scale: 1.12 }}
    whileTap={{ scale: 0.82 }}
    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
    aria-label={label}
    aria-pressed={done}
    className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
  >
    <motion.span
      className="absolute inset-0 rounded-full border-2"
      animate={{
        backgroundColor: done ? 'var(--m-code)' : 'rgba(0,0,0,0)',
        borderColor: done ? 'var(--m-code)' : 'var(--border-strong)',
      }}
      transition={{ duration: 0.2 }}
    />
    <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={false}
        animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </svg>
  </motion.button>
);

const FilterTabs = ({ value, onChange, counts }) => (
  <LayoutGroup id="task-filters">
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter tasks">
      {FILTERS.map((f) => {
        const selected = value === f.key;
        return (
          <button
            key={f.key}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(f.key)}
            className={`relative cursor-pointer rounded-full px-4 py-2 text-[14.5px] font-semibold transition-colors ${
              selected ? 'text-[var(--on-ink)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="filter-pill"
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                className="absolute inset-0 rounded-full bg-[var(--ink)]"
              />
            )}
            <span className="relative flex items-center gap-2">
              {f.label}
              <span
                className={`rounded-full px-1.5 text-[12.5px] tnum ${
                  selected ? 'bg-white/20' : 'bg-[var(--surface-inset)] text-[var(--text-muted)]'
                }`}
              >
                {counts[f.key]}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  </LayoutGroup>
);

export const DashboardPage = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [boardsCount, setBoardsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [justCompleted, setJustCompleted] = useState(() => new Set());

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const projectList = await listProjects();
      setProjects(projectList);

      const allTasks = [];
      let totalBoards = 0;

      await Promise.all(
        projectList.slice(0, 8).map(async (p) => {
          try {
            const [projectTasks, projectBoards] = await Promise.all([
              getProjectTasks(p.id).catch(() => []),
              getProjectBoards(p.id).catch(() => []),
            ]);
            projectTasks.forEach((t) =>
              allTasks.push({ ...t, projectId: p.id, projectName: p.name, hue: projectHue(p) })
            );
            totalBoards += projectBoards.length;
          } catch {
            /* keep the rest of the dashboard usable */
          }
        })
      );

      setTasks(allTasks);
      setBoardsCount(totalBoards);
    } catch (err) {
      setError(
        err?.status === 401
          ? 'Please sign in to access your projects and workspace.'
          : err?.message || 'Failed to connect to backend service.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) setIsLoading(false);
      else fetchDashboardData();
    }
  }, [authLoading, isAuthenticated, fetchDashboardData]);

  /* Mark a task done: optimistic, then persisted; reverts with a message on failure. */
  const completeTask = useCallback(
    async (task) => {
      setJustCompleted((prev) => new Set(prev).add(task.id));
      window.setTimeout(() => {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: 'done' } : t)));
        setJustCompleted((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
      }, 650);
      try {
        await updateTask(task.id, { status: 'done' });
      } catch (err) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)));
        setJustCompleted((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
        toast.error('Could not complete task', err?.message || 'Try again in a moment.');
      }
    },
    [toast]
  );

  const derived = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'done');
    const open = tasks.filter((t) => t.status !== 'done');
    const byStatus = (s) => tasks.filter((t) => t.status === s).length;
    const dueSoon = open.filter((t) => t.due_date && daysUntil(t.due_date) <= 3);
    const dueWeek = open.filter((t) => t.due_date && daysUntil(t.due_date) <= 7);
    const statsByProject = {};
    tasks.forEach((t) => {
      const s = (statsByProject[t.projectId] ||= { done: 0, total: 0 });
      s.total += 1;
      if (t.status === 'done') s.done += 1;
    });
    const upcoming = open
      .filter((t) => t.due_date)
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
    return {
      done,
      open,
      dueSoon,
      dueWeek,
      upcoming,
      statsByProject,
      counts: {
        todo: byStatus('todo'),
        progress: byStatus('in_progress'),
        review: byStatus('review'),
        done: done.length,
      },
      completion: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0,
    };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const rank = { high: 0, medium: 1, low: 2 };
    const pool = derived.open.filter((t) => {
      if (filter === 'high') return t.priority === 'high';
      if (filter === 'soon') return t.due_date && daysUntil(t.due_date) <= 3;
      if (filter === 'progress') return t.status === 'in_progress';
      return true;
    });
    return [...pool]
      .sort((a, b) => {
        const ad = a.due_date ? new Date(a.due_date).getTime() : Infinity;
        const bd = b.due_date ? new Date(b.due_date).getTime() : Infinity;
        return (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3) || ad - bd;
      })
      .slice(0, 7);
  }, [derived.open, filter]);

  const filterCounts = useMemo(
    () => ({
      all: derived.open.length,
      high: derived.open.filter((t) => t.priority === 'high').length,
      soon: derived.dueSoon.length,
      progress: derived.counts.progress,
    }),
    [derived]
  );

  if (!authLoading && !isAuthenticated) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const summary = isLoading
    ? null
    : tasks.length === 0
      ? 'Create a project and add a few tasks to see your progress here.'
      : `${derived.open.length} open ${derived.open.length === 1 ? 'task' : 'tasks'} across ${projects.length} ${
          projects.length === 1 ? 'project' : 'projects'
        }${derived.dueWeek.length ? `, ${derived.dueWeek.length} due within a week` : ''}.`;

  const ringSegments = [
    { key: 'done', label: 'Completed', value: derived.counts.done, color: 'var(--m-code)' },
    { key: 'review', label: 'In review', value: derived.counts.review, color: 'var(--m-meet)' },
    { key: 'progress', label: 'In progress', value: derived.counts.progress, color: 'var(--m-task)' },
    { key: 'todo', label: 'To do', value: derived.counts.todo, color: 'var(--border-strong)' },
  ];

  return (
    <motion.div
      variants={page}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1400px] space-y-7 p-5 text-[var(--text-primary)] md:p-8"
    >
      {/* Hero: greeting + progress */}
      <motion.section variants={rise} className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        <div className="flex flex-col justify-center xl:col-span-6">
          <p className="text-[16px] font-medium text-[var(--text-muted)]">{today}</p>
          <h1 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-bold leading-[1.05] tracking-[-0.04em]">
            {greeting}, {user?.username || 'builder'}
          </h1>
          <div className="mt-3 min-h-[28px] max-w-xl">
            {summary ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[17px] leading-relaxed text-[var(--text-secondary)]"
              >
                {summary}
              </motion.p>
            ) : (
              <div className="sx-skeleton h-6 w-3/4 rounded-lg" />
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              size="md"
              variant="primary"
              onClick={() => setIsCreateOpen(true)}
              leftIcon={<Plus className="h-[18px] w-[18px]" strokeWidth={2.4} />}
            >
              New project
            </Button>
            <Button
              size="md"
              variant="secondary"
              onClick={fetchDashboardData}
              leftIcon={<RefreshCw className={`h-[18px] w-[18px] ${isLoading ? 'animate-spin' : ''}`} />}
            >
              Refresh
            </Button>
          </div>
        </div>

        <Card data-module="task" className="p-6 sm:p-7 xl:col-span-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em]">Sprint progress</h2>
              <p className="mt-0.5 text-[14.5px] text-[var(--text-muted)]">
                {tasks.length
                  ? `${derived.counts.done} of ${tasks.length} tasks complete. Hover to focus a status.`
                  : 'Tasks from all your projects, by status.'}
              </p>
            </div>
            <Button size="xs" variant="ghost" onClick={() => navigate('/tasks')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Board
            </Button>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-8">
              <div className="sx-skeleton h-[184px] w-[184px] rounded-full" />
              <div className="flex-1 space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="sx-skeleton h-8 w-full rounded-lg" />
                ))}
              </div>
            </div>
          ) : (
            <ProgressRing
              segments={ringSegments}
              centerValue={derived.completion}
              centerLabel="complete"
            />
          )}
        </Card>
      </motion.section>

      {error && (
        <motion.div
          variants={rise}
          className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--error)]/30 bg-[var(--error-soft)] p-4 text-[var(--error)]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <span className="text-[15px] font-medium">{error}</span>
            <Button size="sm" variant="outline" onClick={fetchDashboardData}>
              Retry
            </Button>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <motion.div variants={rise} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <StatTile
              module="project"
              label="Projects"
              value={projects.length}
              hint="Shared workspaces"
              icon={FolderKanban}
              footer={
                projects.length > 0 && (
                  <div className="flex items-center">
                    <div className="flex -space-x-2">
                      {projects.slice(0, 4).map((p) => (
                        <span
                          key={p.id}
                          data-module={projectHue(p)}
                          title={p.name}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--mod)] text-[13px] font-bold text-white ring-2 ring-[var(--surface)]"
                        >
                          {(p.name?.[0] || 'P').toUpperCase()}
                        </span>
                      ))}
                    </div>
                    {projects.length > 4 && (
                      <span className="ml-2.5 text-[13.5px] font-medium text-[var(--text-muted)]">+{projects.length - 4}</span>
                    )}
                  </div>
                )
              }
            />
            <StatTile
              module="task"
              label="Open tasks"
              value={derived.open.length}
              hint={`${derived.counts.done} completed`}
              icon={ListChecks}
              footer={
                derived.open.length > 0 && (
                  <div className="flex h-2 gap-1 overflow-hidden rounded-full">
                    {[
                      ['var(--border-strong)', derived.counts.todo],
                      ['var(--m-task)', derived.counts.progress],
                      ['var(--m-meet)', derived.counts.review],
                    ].map(([c, n], i) =>
                      n ? (
                        <motion.span
                          key={i}
                          style={{ background: c, flexGrow: n }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.7, ease, delay: 0.3 + i * 0.1 }}
                          className="origin-left rounded-full"
                        />
                      ) : null
                    )}
                  </div>
                )
              }
            />
            <StatTile module="board" label="Whiteboards" value={boardsCount} hint="Live canvases" icon={Shapes} />
            <StatTile
              module="meet"
              label="Due this week"
              value={derived.dueWeek.length}
              hint={
                derived.upcoming[0]
                  ? `Next: ${derived.upcoming[0].title}`
                  : 'Nothing scheduled'
              }
              icon={CalendarClock}
            />
          </>
        )}
      </motion.div>

      {/* Projects + quick launch */}
      <motion.div variants={rise} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Panel
          module="project"
          icon={FolderKanban}
          title="Your projects"
          description="Jump back into an active workspace."
          className="xl:col-span-8"
          bodyClassName="px-5 pb-5"
          actions={
            <Button size="xs" variant="ghost" onClick={() => navigate('/projects')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              View all
            </Button>
          }
        >
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : projects.length === 0 ? (
            <EmptyState
              module="project"
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first workspace to bring tasks, documents and canvases together."
              actionLabel="Create project"
              actionIcon={Plus}
              onAction={() => setIsCreateOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {projects.slice(0, 4).map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  stats={derived.statsByProject[project.id]}
                  onEdit={(p) => setEditingProject(p)}
                  onDelete={(p) => setDeletingProject(p)}
                />
              ))}
            </div>
          )}
        </Panel>

        <Panel
          module="project"
          title="Jump to"
          description="Open any part of the workspace."
          className="xl:col-span-4"
          bodyClassName="px-3 pb-3"
        >
          <div className="grid gap-1.5">
            {QUICK_ACTIONS.map((action) => (
              <motion.button
                key={action.path}
                data-module={action.module}
                onClick={() => navigate(action.path)}
                whileHover="hover"
                whileTap={{ scale: 0.98 }}
                className="group flex w-full cursor-pointer items-center gap-4 rounded-[14px] p-3 text-left transition-colors hover:bg-[var(--mod-soft)]"
              >
                <motion.span
                  variants={{ hover: { rotate: -8, scale: 1.08 } }}
                  transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[var(--mod-soft)] text-[var(--mod-ink)] ring-1 ring-inset ring-[var(--mod-line)] transition-colors group-hover:bg-[var(--mod)] group-hover:text-white"
                >
                  <action.icon className="h-[22px] w-[22px]" strokeWidth={2} />
                </motion.span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold text-[var(--text-primary)]">{action.title}</span>
                  <span className="block text-[14px] text-[var(--text-muted)]">{action.note}</span>
                </span>
                <motion.span variants={{ hover: { x: 4 } }} className="text-[var(--text-muted)] group-hover:text-[var(--mod-ink)]">
                  <ArrowRight className="h-5 w-5" />
                </motion.span>
              </motion.button>
            ))}
          </div>
        </Panel>
      </motion.div>

      {/* Tasks + deadlines */}
      <motion.div variants={rise} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Panel
          flush
          module="task"
          icon={Flame}
          title="Needs attention"
          description="Check a task to close it out."
          className="xl:col-span-8"
          bodyClassName="p-0"
          actions={
            <Button size="xs" variant="ghost" onClick={() => navigate('/tasks')} rightIcon={<ArrowRight className="h-4 w-4" />}>
              Task board
            </Button>
          }
        >
          <div className="border-y border-[var(--border-subtle)] px-5 py-3">
            <FilterTabs value={filter} onChange={setFilter} counts={filterCounts} />
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="sx-skeleton h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : visibleTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center px-6 py-14 text-center"
            >
              <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-[16px] bg-[var(--success-soft)] text-[var(--success)]">
                <CheckCheck className="h-7 w-7" />
              </span>
              <p className="font-display text-[19px] font-semibold">
                {filter === 'all' ? 'Everything is closed out' : 'Nothing matches this filter'}
              </p>
              <p className="mt-1.5 text-[15px] text-[var(--text-muted)]">
                {filter === 'all'
                  ? 'New tasks from your projects will surface here.'
                  : 'Try another filter, or head to the task board.'}
              </p>
            </motion.div>
          ) : (
            <ul>
              <AnimatePresence initial={false} mode="popLayout">
                {visibleTasks.map((task) => {
                  const done = justCompleted.has(task.id);
                  const due = dueLabel(task.due_date);
                  return (
                    <motion.li
                      key={task.id}
                      layout
                      data-module={task.hue}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      onClick={() => navigate('/tasks')}
                      className="group flex cursor-pointer items-center gap-4 border-b border-[var(--border-subtle)] px-5 py-3.5 transition-colors last:border-b-0 hover:bg-[var(--surface-hover)]"
                    >
                      <TaskCheck done={done} label={`Mark "${task.title}" as done`} onClick={() => !done && completeTask(task)} />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-[16px] font-medium transition-colors ${
                            done ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-2 truncate text-[14px] text-[var(--text-muted)]">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--mod)]" />
                          {task.projectName}
                        </p>
                      </div>
                      <div className="hidden items-center gap-4 sm:flex">
                        <PriorityBadge priority={task.priority} />
                        <span className={`w-[112px] text-right text-[14px] ${TONE[due.tone]}`}>{due.text}</span>
                      </div>
                      <ArrowUpRight className="h-[18px] w-[18px] text-[var(--text-muted)] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </Panel>

        <Panel
          module="meet"
          icon={CalendarClock}
          title="Coming up"
          description="Next deadlines across projects."
          className="xl:col-span-4"
          bodyClassName="px-5 pb-6"
        >
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="sx-skeleton h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : derived.upcoming.length === 0 ? (
            <p className="rounded-[14px] bg-[var(--surface-inset)] px-4 py-5 text-[15px] leading-relaxed text-[var(--text-muted)]">
              No deadlines yet. Add a due date to a task and it will show up here.
            </p>
          ) : (
            <ol className="relative">
              <span className="absolute bottom-3 left-[26px] top-3 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
              {derived.upcoming.map((item, i) => {
                const due = new Date(item.due_date);
                const d = daysUntil(item.due_date);
                const hot = d <= 2;
                return (
                  <motion.li
                    key={item.id}
                    data-module={item.hue}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.07, duration: 0.45, ease }}
                    whileHover={{ x: 3 }}
                    className="relative flex cursor-pointer items-center gap-4 py-2.5"
                    onClick={() => navigate('/tasks')}
                  >
                    <span
                      className={`relative z-10 flex h-[54px] w-[54px] shrink-0 flex-col items-center justify-center rounded-[14px] border ${
                        hot
                          ? 'border-[var(--warning-strong)]/40 bg-[var(--warning-soft)] text-[var(--warning)]'
                          : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="font-display text-[19px] font-bold leading-none tnum">{due.getDate()}</span>
                      <span className="mt-0.5 text-[12px] font-semibold leading-none">
                        {due.toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15.5px] font-semibold text-[var(--text-primary)]">{item.title}</span>
                      <span className="mt-0.5 flex items-center gap-2 truncate text-[13.5px] text-[var(--text-muted)]">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--mod)]" />
                        {item.projectName}
                      </span>
                    </span>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </Panel>
      </motion.div>

      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => {
          setIsCreateOpen(false);
          fetchDashboardData();
        }}
      />

      {editingProject && (
        <EditProjectModal
          isOpen={!!editingProject}
          onClose={() => setEditingProject(null)}
          project={editingProject}
          onUpdated={() => {
            setEditingProject(null);
            fetchDashboardData();
          }}
        />
      )}

      {deletingProject && (
        <DeleteProjectDialog
          isOpen={!!deletingProject}
          onClose={() => setDeletingProject(null)}
          project={deletingProject}
          onDeleted={() => {
            setDeletingProject(null);
            fetchDashboardData();
          }}
        />
      )}
    </motion.div>
  );
};
