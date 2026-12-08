import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { getBoardCollabToken } from '../../api/boards';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

// Warm earth palette for collaborator cursors, matching document presence.
const USER_COLORS = [
  '#b2502a', '#8a7324', '#8f5b40', '#ae5618',
  '#a63a22', '#c08a6e', '#7c5a3a', '#d8a83e',
];

function getRandomColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length];
}

// Excalidraw bumps version/versionNonce on every local edit, so this pair is
// enough to tell "this element changed" apart from "this element was re-sent".
function signature(element) {
  return `${element.version}:${element.versionNonce}`;
}

function clone(element) {
  return JSON.parse(JSON.stringify(element));
}

// Images travel with the drawing; anything oversized stays local to the author.
const MAX_SYNCED_FILE_BYTES = 1_500_000;

/**
 * Excalidraw whiteboard shared through the project's Hocuspocus server.
 *
 * Elements live in a Y.Map keyed by element id (one conflict domain per shape)
 * and pointer presence rides on the Yjs awareness channel.
 */
export const ExcalidrawCanvas = ({ boardId, onApiReady, onStatusChange }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const apiRef = useRef(null);
  const ydocRef = useRef(null);
  const providerRef = useRef(null);
  const seenElementsRef = useRef(new Map());
  const seenFilesRef = useRef(new Set());
  const syncedRef = useRef(false);
  const [error, setError] = useState(null);

  const reportStatus = useCallback(
    (nextStatus, isSynced) => {
      syncedRef.current = isSynced;
      onStatusChange?.({ status: nextStatus, synced: isSynced });
    },
    [onStatusChange]
  );

  const applyRemoteFiles = useCallback((filesMap) => {
    const api = apiRef.current;
    if (!api) return;

    const incoming = [];
    filesMap.forEach((file) => {
      if (file?.id && !seenFilesRef.current.has(file.id)) {
        seenFilesRef.current.add(file.id);
        incoming.push(file);
      }
    });

    if (incoming.length) {
      api.addFiles(incoming);
    }
  }, []);

  const applyRemoteScene = useCallback(() => {
    const ydoc = ydocRef.current;
    if (!ydoc) return;

    const elements = [];
    ydoc.getMap('elements').forEach((element) => {
      if (element?.id) elements.push(element);
    });

    // Refresh the local snapshot first so the onChange that follows this
    // updateScene is recognised as "already saved" and writes nothing back.
    seenElementsRef.current = new Map(
      elements.map((element) => [element.id, signature(element)])
    );

    applyRemoteFiles(ydoc.getMap('files'));

    apiRef.current?.updateScene({ elements });
  }, [applyRemoteFiles]);

  const handleChange = useCallback((elements, _appState, files) => {
    const ydoc = ydocRef.current;
    if (!ydoc) return;

    const yElements = ydoc.getMap('elements');
    const yFiles = ydoc.getMap('files');
    const previous = seenElementsRef.current;
    const next = new Map();
    const byId = new Map();

    for (const element of elements) {
      next.set(element.id, signature(element));
      byId.set(element.id, element);
    }

    ydoc.transact(() => {
      for (const [id, sig] of next) {
        if (previous.get(id) === sig) continue;
        yElements.set(id, clone(byId.get(id)));
      }

      for (const id of previous.keys()) {
        if (!next.has(id)) yElements.delete(id);
      }

      if (files) {
        for (const file of Object.values(files)) {
          if (!file?.id || seenFilesRef.current.has(file.id)) continue;
          if (!file.dataURL || file.dataURL.length > MAX_SYNCED_FILE_BYTES) continue;
          seenFilesRef.current.add(file.id);
          yFiles.set(file.id, {
            id: file.id,
            mimeType: file.mimeType,
            dataURL: file.dataURL,
            created: file.created,
          });
        }
      }
    });

    seenElementsRef.current = next;
  }, []);

  useEffect(() => {
    if (!boardId) return;

    const ydoc = new Y.Doc();
    ydocRef.current = ydoc;

    const wsUrl = import.meta.env.VITE_COLLAB_WS_URL || 'ws://localhost:1234';
    const provider = new HocuspocusProvider({
      url: wsUrl,
      name: `convergedesk-board-${boardId}`,
      document: ydoc,
      token: async () => {
        const { token } = await getBoardCollabToken(boardId);
        return token;
      },
    });
    providerRef.current = provider;

    const userColor = getRandomColor(user?.username || 'Guest');
    provider.awareness.setLocalStateField('user', {
      name: user?.username || 'Collaborator',
      color: userColor,
    });

    const updateCollaborators = () => {
      const api = apiRef.current;
      if (!api) return;

      const collaborators = new Map();
      provider.awareness.getStates().forEach((state, clientId) => {
        if (clientId === provider.awareness.clientID || !state?.user) return;

        collaborators.set(String(clientId), {
          pointer: state.pointer
            ? { x: state.pointer.x, y: state.pointer.y, tool: 'pointer' }
            : undefined,
          button: state.button || 'up',
          color: {
            background: state.user.color || '#b2502a',
            stroke: state.user.color || '#b2502a',
          },
          username: state.user.name || 'Collaborator',
          selectedElementIds: {},
        });
      });

      api.updateScene({ collaborators });
    };

    const handleStatus = ({ status: providerStatus }) => {
      reportStatus(providerStatus, providerStatus === 'connected' && syncedRef.current);
      if (providerStatus === 'connected') setError(null);
    };

    const handleSynced = ({ state }) => {
      reportStatus('connected', Boolean(state));
      if (state) {
        applyRemoteScene();
        updateCollaborators();
      }
    };

    const handleAuthFailed = () => {
      reportStatus('auth_failed', false);
      setError('Access denied: you are not a member of this project.');
    };

    const handleClose = () => {
      reportStatus('disconnected', false);
    };

    // Local edits are already in the shared maps; only remote transactions
    // need to be pushed back into the Excalidraw scene.
    const observer = (_events, transaction) => {
      if (transaction.local) return;
      applyRemoteScene();
      updateCollaborators();
    };

    ydoc.getMap('elements').observeDeep(observer);
    ydoc.getMap('files').observe(observer);
    provider.awareness.on('change', updateCollaborators);
    provider.on('status', handleStatus);
    provider.on('synced', handleSynced);
    provider.on('authenticationFailed', handleAuthFailed);
    provider.on('close', handleClose);

    return () => {
      ydoc.getMap('elements').unobserveDeep(observer);
      ydoc.getMap('files').unobserve(observer);
      provider.awareness.off('change', updateCollaborators);
      provider.off('status', handleStatus);
      provider.off('synced', handleSynced);
      provider.off('authenticationFailed', handleAuthFailed);
      provider.off('close', handleClose);

      provider.destroy();
      ydoc.destroy();
      ydocRef.current = null;
      providerRef.current = null;
      seenElementsRef.current = new Map();
      seenFilesRef.current = new Set();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, user?.username]);

  const handleApiMount = useCallback(
    (api) => {
      apiRef.current = api;
      onApiReady?.(api);

      // The provider may have synced before Excalidraw mounted.
      if (providerRef.current) {
        applyRemoteScene();
      }
    },
    [onApiReady, applyRemoteScene]
  );

  const handlePointerUpdate = useCallback(({ pointer, button }) => {
    const awareness = providerRef.current?.awareness;
    if (!awareness || !pointer) return;
    awareness.setLocalStateField('pointer', {
      x: pointer.x,
      y: pointer.y,
      tool: 'pointer',
    });
    awareness.setLocalStateField('button', button || 'up');
  }, []);

  return (
    <div className="relative h-full w-full bg-white">
      {error && (
        <div className="absolute inset-x-0 top-14 z-20 mx-auto w-fit max-w-[90%] rounded-full border border-[var(--error)]/30 bg-[var(--error-soft)] px-3 py-1.5 text-[11px] font-medium text-[var(--error)]">
          {error}
        </div>
      )}
      <Excalidraw
        excalidrawAPI={handleApiMount}
        theme={isDark ? 'dark' : 'light'}
        onChange={handleChange}
        onPointerUpdate={handlePointerUpdate}
        UIOptions={{ canvasActions: { loadScene: false } }}
        initialData={{ elements: [], appState: { viewBackgroundColor: '#ffffff' } }}
      />
    </div>
  );
};
