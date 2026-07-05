interface ErrorPanelProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorPanel({ title = "Request failed", message, onRetry }: ErrorPanelProps) {
  return (
    <div className="error-panel" role="alert">
      <div>
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
      {onRetry ? (
        <button className="secondary-button" onClick={onRetry} type="button">
          Retry
        </button>
      ) : null}
    </div>
  );
}
