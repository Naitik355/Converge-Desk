import { useCallback, useEffect, useRef, useState } from 'react';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { applyTextToModel, diffText } from '../utils/collabText';

/**
 * Binds a Monaco editor to a Hocuspocus room.
 *
 * - Joins `roomName` with a signed token from `tokenFactory`.
 * - Seeds the shared document from `initialContent` only when the room is empty.
 * - Mirrors remote changes into Monaco with minimal edits so cursors survive.
 * - Exposes `applyLocalChange` so the editor's onChange can push only the diff.
 */
export function useHocuspocusMonaco({
  editor,
  editorFileId,
  fileId,
  roomName,
  tokenFactory,
  initialContent,
  onContentChange,
  userName,
  enabled = true,
}) {
  const [status, setStatus] = useState('disconnected');
  const [peerCount, setPeerCount] = useState(0);
  const [error, setError] = useState(null);

  const yTextRef = useRef(null);
  const applyingRemoteRef = useRef(false);
  const initialContentRef = useRef(initialContent);
  const onContentChangeRef = useRef(onContentChange);
  const userNameRef = useRef(userName);

  useEffect(() => {
    initialContentRef.current = initialContent;
  }, [initialContent]);

  useEffect(() => {
    onContentChangeRef.current = onContentChange;
  }, [onContentChange]);

  useEffect(() => {
    userNameRef.current = userName;
  }, [userName]);

  useEffect(() => {
    if (!enabled || !editor || !fileId || !roomName) return;
    // The Monaco instance may still belong to the previous file for one render.
    if (String(editorFileId) !== String(fileId)) return;

    const model = editor.getModel();
    if (!model) return;

    let disposed = false;
    const ydoc = new Y.Doc();
    const provider = new HocuspocusProvider({
      url: import.meta.env.VITE_COLLAB_WS_URL || 'ws://localhost:1234',
      name: roomName,
      document: ydoc,
      token: tokenFactory,
    });

    const ytext = ydoc.getText('content');
    yTextRef.current = ytext;
    let seeded = false;

    const publish = () => {
      if (disposed) return;
      const text = ytext.toString();

      applyingRemoteRef.current = true;
      try {
        applyTextToModel(model, text);
      } finally {
        applyingRemoteRef.current = false;
      }

      onContentChangeRef.current?.(text);
    };

    const seed = () => {
      if (seeded || disposed) return;
      seeded = true;

      const initial = initialContentRef.current;
      if (ytext.length === 0 && initial) {
        ydoc.transact(() => {
          ytext.insert(0, initial);
        });
      }

      publish();
    };

    const handleStatus = ({ status: nextStatus }) => {
      if (disposed) return;
      setStatus(nextStatus);
      if (nextStatus === 'connected') setError(null);
    };

    const handleSynced = ({ state }) => {
      if (!disposed && state) seed();
    };

    const handleAuthenticationFailed = () => {
      if (disposed) return;
      setStatus('auth_failed');
      setError('You are not authorized to edit this file.');
    };

    const handleAwareness = () => {
      if (disposed) return;
      let peers = 0;
      provider.awareness.getStates().forEach((state) => {
        if (state?.user) peers += 1;
      });
      setPeerCount(peers);
    };

    ytext.observe(publish);
    provider.on('status', handleStatus);
    provider.on('synced', handleSynced);
    provider.on('authenticationFailed', handleAuthenticationFailed);
    provider.awareness.on('change', handleAwareness);
    provider.awareness.setLocalStateField('user', {
      name: userNameRef.current || 'Collaborator',
    });

    return () => {
      disposed = true;
      ytext.unobserve(publish);
      provider.awareness.off('change', handleAwareness);
      provider.off('status', handleStatus);
      provider.off('synced', handleSynced);
      provider.off('authenticationFailed', handleAuthenticationFailed);
      provider.destroy();
      ydoc.destroy();

      if (yTextRef.current === ytext) yTextRef.current = null;
      setStatus('disconnected');
      setPeerCount(0);
    };
  }, [editor, editorFileId, fileId, roomName, tokenFactory, enabled]);

  const applyLocalChange = useCallback((nextText) => {
    if (applyingRemoteRef.current) return false;

    const ytext = yTextRef.current;
    if (!ytext) return true; // Not connected yet; the caller keeps local state.

    const sharedText = ytext.toString();
    if (sharedText === nextText) return true;

    const { start, removed, inserted } = diffText(sharedText, nextText);
    ytext.doc.transact(() => {
      if (removed > 0) ytext.delete(start, removed);
      if (inserted) ytext.insert(start, inserted);
    });

    return true;
  }, []);

  return { status, peerCount, error, applyLocalChange };
}
