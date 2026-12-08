import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RoleBadge } from '../common/Badge';
import { MoreVertical, Edit2, Trash2, ArrowUpRight } from 'lucide-react';

export const ProjectCard = ({ project, onEdit, onDelete, index }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const formattedDate = project.created_at
    ? new Date(project.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const serial = String(index ?? project.id ?? 1).padStart(2, '0');

  return (
    <div
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 transition-all duration-200 hover:-translate-y-[2px] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-lift)]"
    >
      <span
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-x-100"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-mono text-[10.5px] tabular-nums text-[var(--border-strong)]">
            {serial}
          </span>
          <span className="h-3 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
          <RoleBadge role={project.role} />
        </div>

        {(onEdit || onDelete) && (
          <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="-mr-1 -mt-1 cursor-pointer rounded-[3px] p-1 text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] focus:opacity-100 group-hover:opacity-100"
              aria-label="Project actions"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-40 mt-1 w-40 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-1 shadow-[var(--shadow-menu)]">
                  {onEdit && project.role !== 'viewer' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(false);
                        onEdit(project);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-left text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit project
                    </button>
                  )}
                  {onDelete && project.role === 'owner' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpen(false);
                        onDelete(project);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[4px] px-2.5 py-1.5 text-left text-[13px] font-medium text-[var(--error)] transition-colors hover:bg-[var(--error-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete project
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <h3 className="mt-4 line-clamp-1 font-display text-[14.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-strong)]">
        {project.name}
      </h3>
      <p className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-[12px] leading-relaxed text-[var(--text-muted)]">
        {project.description || 'No description yet — open the project to add context.'}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
          {formattedDate || 'Active'}
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--border-strong)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
      </div>
    </div>
  );
};
