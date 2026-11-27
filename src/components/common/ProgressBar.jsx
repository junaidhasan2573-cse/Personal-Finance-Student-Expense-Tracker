export default function ProgressBar({
  value = 0,
  tone = 'green', // 'green' | 'amber' | 'red' | 'light'
  trackVariant = 'default', // 'default' | 'mint' | 'dark'
  height = 8,
  ariaLabel = 'Progress',
}) {
  const numericValue = Number(value) || 0;
  const clampedWidth = Math.max(0, Math.min(100, numericValue));

  const trackClasses = [
    'progress-track',
    trackVariant === 'mint' ? 'progress-track-mint' : '',
    trackVariant === 'dark' ? 'progress-track-dark' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={trackClasses}
      style={{ height: `${height}px` }}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={Math.round(numericValue)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`progress-fill progress-fill-${tone}`}
        style={{ width: `${clampedWidth}%` }}
      />
    </div>
  );
}