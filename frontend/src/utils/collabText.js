/**
 * Helpers for binding a plain-text Yjs document to a Monaco model without
 * replacing the whole buffer on every change.
 */

export function diffText(previous, next) {
  let start = 0;
  const shortest = Math.min(previous.length, next.length);
  while (start < shortest && previous[start] === next[start]) start += 1;

  let endPrevious = previous.length;
  let endNext = next.length;
  while (
    endPrevious > start &&
    endNext > start &&
    previous[endPrevious - 1] === next[endNext - 1]
  ) {
    endPrevious -= 1;
    endNext -= 1;
  }

  return {
    start,
    removed: endPrevious - start,
    inserted: next.slice(start, endNext),
  };
}

/**
 * Applies the smallest edit that turns the model text into `nextText`.
 * Returns true when the model changed.
 */
export function applyTextToModel(model, nextText) {
  const currentText = model.getValue();
  if (currentText === nextText) return false;

  const { start, removed, inserted } = diffText(currentText, nextText);
  const startPosition = model.getPositionAt(start);
  const endPosition = model.getPositionAt(start + removed);

  model.applyEdits([
    {
      range: {
        startLineNumber: startPosition.lineNumber,
        startColumn: startPosition.column,
        endLineNumber: endPosition.lineNumber,
        endColumn: endPosition.column,
      },
      text: inserted,
      forceMoveMarkers: true,
    },
  ]);

  return true;
}
