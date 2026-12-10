/**
 * Spinner and message shown while a page's code loads.
 *
 * `role="status"` with `aria-live` announces the message to screen readers.
 */
export function LoadingFallback({ message }: { message: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center p-6"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div
        className="animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 dark:border-gray-600 dark:border-t-blue-400 w-8 h-8"
        aria-hidden="true"
      />
      <span className="text-gray-600 dark:text-gray-300 mt-2 text-sm">{message}</span>
    </div>
  );
}
