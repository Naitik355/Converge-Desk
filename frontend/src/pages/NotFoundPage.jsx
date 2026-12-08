import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--accent)]">
        <Compass className="h-5 w-5" />
      </span>
      <p className="sx-eyebrow flex items-center gap-2.5">
        <span className="h-px w-4 bg-[var(--accent)]" aria-hidden="true" />
        Error 404
        <span className="h-px w-4 bg-[var(--accent)]" aria-hidden="true" />
      </p>
      <h1 className="mt-3 sx-display-m">This page doesn't exist.</h1>
      <p className="mt-2.5 max-w-sm text-[14px] leading-relaxed text-[var(--text-muted)]">
        The route may have moved, or the workspace it pointed to is no longer available.
      </p>
      <div className="mt-7 flex gap-2">
        <Button onClick={() => navigate('/')} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back to dashboard
        </Button>
        <Button variant="secondary" onClick={() => navigate('/projects')}>
          Browse projects
        </Button>
      </div>
    </div>
  );
};
