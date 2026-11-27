import { CATEGORY_META, STATUS_META } from '../../utils/formatters';

export default function Badge({
  children,
  category,
  status,
  variant = 'muted',
  showDot = false,
  dotColor,
  className = '',
}) {
  if (category) {
    const meta = CATEGORY_META[category] || {
      shortLabel: category,
      color: '#747C76',
      textColor: '#252B28',
      bgColor: '#F1F3F0',
    };

    return (
      <span
        className={`badge ${className}`.trim()}
        style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      >
        <span
          className="badge-dot"
          style={{ backgroundColor: meta.color }}
          aria-hidden="true"
        />
        {children || meta.shortLabel}
      </span>
    );
  }

  if (status) {
    const meta = STATUS_META[status] || {
      label: status,
      color: '#747C76',
      textColor: '#252B28',
      bgColor: '#F1F3F0',
    };

    return (
      <span
        className={`badge ${className}`.trim()}
        style={{ backgroundColor: meta.bgColor, color: meta.textColor }}
      >
        <span
          className="badge-dot"
          style={{ backgroundColor: meta.color }}
          aria-hidden="true"
        />
        {children || meta.label}
      </span>
    );
  }

  return (
    <span className={`badge badge-${variant} ${className}`.trim()}>
      {showDot && (
        <span
          className="badge-dot"
          style={{ backgroundColor: dotColor || 'currentColor' }}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}