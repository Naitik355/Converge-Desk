import { request } from './client';

/** Extensions that are executed server-side through Judge0. */
export const JUDGE0_EXTENSIONS = ['cpp', 'cc', 'cxx', 'py', 'java'];

export function fileExtension(path = '') {
  return path.split('.').pop()?.toLowerCase() || '';
}

export function isJudge0Runnable(path) {
  return JUDGE0_EXTENSIONS.includes(fileExtension(path));
}

export async function runCode({ path, sourceCode, stdin = '' }) {
  return request('/code/run/', {
    method: 'POST',
    body: JSON.stringify({ path, source_code: sourceCode, stdin }),
  });
}

/** Turns the backend payload into the console lines the editors render. */
export function formatRunOutput(payload) {
  const result = payload?.result || {};
  const lines = [];
  const accepted = result.status_id === 3;

  if (result.compile_output) {
    lines.push('--- compiler ---', result.compile_output.trimEnd());
  }
  if (result.stdout) {
    lines.push(result.stdout.trimEnd());
  }
  if (result.stderr) {
    lines.push('--- stderr ---', result.stderr.trimEnd());
  }
  if (result.message && !result.stderr) {
    lines.push(result.message.trimEnd());
  }

  const meta = [];
  if (payload?.language) meta.push(payload.language);
  if (!accepted && result.status) meta.push(result.status);
  if (result.time) meta.push(`${result.time}s`);
  if (result.memory) meta.push(`${Math.round(result.memory / 1024)} MB`);

  if (meta.length) {
    lines.push('', meta.join(' · '));
  }

  if (lines.length === 0) {
    lines.push('Program finished with no output.');
  }

  return lines;
}
