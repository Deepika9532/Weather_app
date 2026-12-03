/** Skeleton that mirrors the dashboard layout to avoid layout shift. */
export function LoadingSkeleton() {
  return (
    <div className="dashboard-grid" role="status" aria-live="polite" aria-label="Loading weather">
      <div className="card glass skeleton sk-current" />
      <div className="card glass skeleton sk-details" />
      <div className="card glass skeleton sk-hourly" />
      <div className="card glass skeleton sk-daily" />
      <span className="sr-only">Loading weather…</span>
    </div>
  );
}
