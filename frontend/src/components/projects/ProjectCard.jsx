import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { RoleBadge } from '../common/Badge';
import { Card } from '../common/Card';
import { MoreVertical, Edit2, Trash2, ArrowUpRight, CalendarDays } from 'lucide-react';

// Each project borrows one of the module hues so it is recognisable at a glance.
const HUES = ['project', 'doc', 'code', 'meet', 'board', 'task'];

export const projectHue = (project) => HUES[(Number(project?.id) || 0) % HUES.length];

export const ProjectCard = ({ project, onEdit, onDelete, stats }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const hue = projectHue(project);

  const formattedDate = project.created_at
    ? new Date(project.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const pct = stats && stats.total ? Math.round((stats.done / stats.total) * 100) : null;

  return (
    <Card
      hoverable
      module={hue}
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group flex flex-col justify-between p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <motion.span
              whileHover={{ rotate: -6, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 400, damping: 16 }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[var(--mod)] font-display text-[20px] font-bold text-white shadow-[0_8px_18px_-8px_var(--mod)]"
            >
              {(project.name?.[0] || 'P').toUpperCase()}
            </motion.span>
            <RoleBadge role={project.role} />
          </div>

          {(onEdit || onDelete) && (
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="cursor-pointer rounded-[10px] p-2 text-[var(--text-muted)] opacity-0 transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] focus:opacity-100 group-hover:opacity-100"
                aria-label="Project actions"
              >
                <MoreVertical className="h-[18px] w-[18px]" />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: -4 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-0 z-40 mt-1.5 w-48 overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-menu)]"
                    >
                      {onEdit && project.role !== 'viewer' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(false);
                            onEdit(project);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                        >
                          <Edit2 className="h-4 w-4" /> Edit project
                        </button>
                      )}
                      {onDelete && project.role === 'owner' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpen(false);
                            onDelete(project);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-[var(--error)] transition-colors hover:bg-[var(--error-soft)]"
                        >
                          <Trash2 className="h-4 w-4" /> Delete project
                        </button>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <h3 className="mt-5 line-clamp-1 font-display text-[19px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
          {project.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 min-h-[44px] text-[14.5px] leading-[1.55] text-[var(--text-muted)]">
          {project.description || 'No description yet. Open the project to add context.'}
        </p>
      </div>

      <div className="mt-5">
        {pct !== null && (
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between text-[13px]">
              <span className="font-medium text-[var(--text-secondary)]">
                {stats.done} of {stats.total} tasks done
              </span>
              <span className="font-semibold text-[var(--mod-ink)] tnum">{pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--mod-soft)]">
              <motion.div
                className="h-full rounded-full bg-[var(--mod)]"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              />
            </div>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
          <span className="flex items-center gap-2 text-[13.5px] text-[var(--text-muted)]">
            <CalendarDays className="h-4 w-4" />
            {formattedDate ? formattedDate : 'Active workspace'}
          </span>
          <span className="flex items-center gap-1 text-[14.5px] font-semibold text-[var(--text-secondary)] transition-colors group-hover:text-[var(--mod-ink)]">
            Open
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Card>
  );
};
