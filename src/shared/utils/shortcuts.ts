/**
 * True when a key press belongs to a form field or carries Ctrl, Cmd or Alt, so
 * a page's shortcuts leave it alone. Shift is allowed: pages use it.
 */
export function isNotAShortcut(event: KeyboardEvent): boolean {
  return (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement ||
    event.target instanceof HTMLSelectElement ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  );
}
