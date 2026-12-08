import React, { useState } from 'react';
import { Copy, Check, Sparkles, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { ExcalidrawCanvas } from './ExcalidrawCanvas';

const STATUS_LABELS = {
  connected: 'Live room',
  connecting: 'Connecting…',
  disconnected: 'Reconnecting…',
  auth_failed: 'Access denied',
};

/** Collaborative Excalidraw whiteboard shared over the project's sync server. */
export const ExcalidrawWrapper = ({ board, onOpenAiAssistant }) => {
  const [copied, setCopied] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [excalidrawApi, setExcalidrawApi] = useState(null);
  const [connection, setConnection] = useState({ status: 'connecting', synced: false });
  const { success } = useToast();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      success('Invite link copied', 'Share this whiteboard URL with collaborators.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      success('Copy failed', 'Your browser did not allow copying the invite link.');
    }
  };

  const statusLabel =
    connection.status === 'connected' && !connection.synced
      ? 'Syncing…'
      : STATUS_LABELS[connection.status] || 'Connecting…';

  return (
    <div
      className={`relative flex flex-col overflow-hidden bg-[var(--surface)] ${
        isFullScreen
          ? 'fixed inset-0 z-50'
          : 'm-4 mt-0 flex-1 rounded-[var(--radius-card)] border border-[var(--border-subtle)] sm:m-5 sm:mt-0'
      }`}
    >
      {/* Sits above the canvas: Excalidraw owns the top edge of its own surface. */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              connection.status === 'connected' ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
            }`}
          />
          <span className="shrink-0 font-display text-[11px] font-semibold text-[var(--text-secondary)]">
            {statusLabel}
          </span>
          <span className="hidden h-3 w-px shrink-0 bg-[var(--border-subtle)] sm:block" />
          <span className="hidden min-w-0 truncate font-mono text-[11px] text-[var(--text-muted)] sm:block">
            {board.room_id}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenAiAssistant && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => onOpenAiAssistant?.(excalidrawApi)}
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
            >
              <span className="hidden sm:inline">Draw to code</span>
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={handleCopyLink}
            leftIcon={copied ? <Check className="h-3.5 w-3.5 text-[var(--success)]" /> : <Copy className="h-3.5 w-3.5" />}
          >
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Invite'}</span>
          </Button>
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            title={isFullScreen ? 'Exit full screen' : 'Full screen canvas'}
          >
            {isFullScreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-white">
        <ExcalidrawCanvas
          boardId={board.id}
          onApiReady={setExcalidrawApi}
          onStatusChange={setConnection}
        />
      </div>
    </div>
  );
};
