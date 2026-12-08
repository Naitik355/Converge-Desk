import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listProjects } from '../api/projects';
import { getProjectBoards, deleteBoard } from '../api/boards';
import { BoardCard } from '../components/boards/BoardCard';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import { PageHeader } from '../components/common/PageHeader';
import { StatTile } from '../components/common/StatTile';
import { Shapes, Search, RefreshCw, FolderKanban, Users, Layers, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const WhiteboardsPage = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [boards, setBoards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      try {
        const data = await listProjects();
        if (cancelled) return;
        setProjects(data);
        if (data.length > 0) setSelectedProjectId(String(data[0].id));
      } catch {
        if (!cancelled) {
          setProjects([]);
          toastError('Could not load projects', 'Please try again.');
        }
      }
    };

    loadProjects();
    return () => {
      cancelled = true;
    };
  }, [toastError]);

  const loadProjectBoards = useCallback(async () => {
    if (!selectedProjectId) {
      setBoards([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const project = projects.find((p) => String(p.id) === selectedProjectId);
      const projectBoards = await getProjectBoards(selectedProjectId);
      setBoards(
        projectBoards.map((b) => ({
          ...b,
          project_id: Number(selectedProjectId),
          projectName: project?.name || 'Project',
        }))
      );
    } catch {
      setBoards([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedProjectId, projects]);

  useEffect(() => {
    loadProjectBoards();
  }, [loadProjectBoards]);

  const handleDeleteBoard = async (boardId) => {
    if (!confirm('Are you sure you want to delete this whiteboard?')) return;
    try {
      await deleteBoard(boardId);
      success('Board deleted', 'Whiteboard removed.');
      loadProjectBoards();
    } catch (err) {
      toastError('Delete failed', err?.message || 'Could not delete board.');
    }
  };

  const activeProject = projects.find((p) => String(p.id) === selectedProjectId);
  const filteredBoards = boards.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-5 text-[var(--text-primary)] md:p-8">
      <PageHeader
        eyebrow="Studio"
        title="Whiteboards"
        description="Shared canvases for the thinking that doesn't fit in a ticket — architecture, flows and rough sketches."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={loadProjectBoards}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
          >
            Refresh canvases
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile label="Canvases" value={boards.length} hint="In this project" icon={Shapes} accent="accent" />
        <StatTile label="Project" value={activeProject?.name || '—'} hint="Selected project" icon={Layers} />
        <StatTile label="Collaboration" value="Live" hint="Real-time presence" icon={Users} accent="success" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-col gap-3 sm:max-w-lg sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-[210px] sm:shrink-0">
            <FolderKanban className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] pl-9 pr-3 text-[13px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              aria-label="Project"
            >
              {projects.length === 0 && <option value="">No projects</option>}
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search canvases…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] pl-9 pr-9 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-[3px] focus:ring-[var(--accent-soft)]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-muted)]">
          New canvases are created inside a project.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredBoards.length === 0 ? (
        <EmptyState
          icon={<Shapes className="h-5 w-5" />}
          title={
            search
              ? 'No matching canvases'
              : projects.length === 0
                ? 'No projects yet'
                : 'No whiteboards in this project'
          }
          description={
            projects.length === 0
              ? 'Create a project first, then add canvases to it.'
              : 'Open this project to create its first canvas for diagrams, flows and wireframes.'
          }
          action={
            <Button variant="outline" size="sm" onClick={() => navigate('/projects')}>
              Browse projects
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredBoards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              projectId={board.project_id || 0}
              onDelete={handleDeleteBoard}
            />
          ))}
        </div>
      )}
    </div>
  );
};
