function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={fullScreen ? 'spinner-fullscreen' : 'spinner-inline'}
      role="status"
      aria-busy="true"
    >
      <div className="spinner-ring" aria-hidden="true" />
      {label ? <span className="spinner-label">{label}</span> : null}
    </div>
  );
}

export default LoadingSpinner;
