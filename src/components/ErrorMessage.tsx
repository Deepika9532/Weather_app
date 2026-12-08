export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card glass error-card" role="alert">
      <span className="error-icon" aria-hidden>⚠︎</span>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
