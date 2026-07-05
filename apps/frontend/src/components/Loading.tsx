export function Loading() {
  return (
    <div className="loading-shell" role="status" aria-label="Loading">
      <div className="loading-line wide" />
      <div className="loading-grid">
        <div className="loading-card" />
        <div className="loading-card" />
        <div className="loading-card" />
      </div>
      <div className="loading-line" />
      <div className="loading-line short" />
    </div>
  );
}
