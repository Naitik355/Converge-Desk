import React, { useState } from 'react';
import { askConvergeAI } from '../../api/assistant';
import { Panel } from '../common/Card';
import { Button } from '../common/Button';
import { Sparkles, Send, FileText, Loader2, AlertCircle } from 'lucide-react';

const SUGGESTIONS = [
  'Summarize the documents in this project.',
  'What decisions did we make in our last meeting?',
  'What are the open questions across our notes?',
];

export const ConvergeAIPanel = ({ projectId }) => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  const ask = async (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed || isAsking) return;

    setMessages((previous) => [
      ...previous,
      { role: 'user', content: trimmed },
    ]);
    setQuestion('');
    setIsAsking(true);

    try {
      const data = await askConvergeAI(projectId, trimmed);
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: 'error',
          content:
            error?.message || 'Converge AI could not answer right now.',
        },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    ask(question);
  };

  return (
    <Panel
      eyebrow="Project knowledge"
      title="Converge AI"
      description="Answers are grounded in this project's documents."
      actions={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--text-muted)]">
          <Sparkles className="h-3 w-3" /> RAG
        </span>
      }
      bodyClassName="p-0"
      flush
    >
      <div className="flex min-h-[420px] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">
                Ask about anything written in this project&apos;s documents.
                If it is not written down, Converge AI will say so instead of
                guessing.
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3 py-1.5 text-left text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-2.5 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role !== 'user' && (
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                  {message.role === 'error' ? (
                    <AlertCircle className="h-3.5 w-3.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </span>
              )}

              <div
                className={`max-w-[85%] rounded-[12px] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap ${
                  message.role === 'user'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast,white)]'
                    : message.role === 'error'
                      ? 'border border-[var(--error)]/30 bg-[var(--error-soft)] text-[var(--error)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--text-primary)]'
                }`}
              >
                {message.content}

                {message.sources?.length > 0 && (
                  <div className="mt-2.5 space-y-1 border-t border-[var(--border-subtle)] pt-2">
                    <p className="sx-eyebrow">Sources</p>
                    {message.sources.map((source) => (
                      <p
                        key={source.document_id}
                        className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]"
                      >
                        <FileText className="h-3 w-3 shrink-0" />
                        <span className="truncate">{source.title}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isAsking && (
            <p className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Searching project documents…
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-raised)] p-3"
        >
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about this project…"
            maxLength={2000}
            className="min-w-0 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-2 text-[12.5px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
          />
          <Button
            type="submit"
            size="sm"
            variant="primary"
            disabled={!question.trim() || isAsking}
            leftIcon={
              isAsking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )
            }
          >
            Ask
          </Button>
        </form>
      </div>
    </Panel>
  );
};
