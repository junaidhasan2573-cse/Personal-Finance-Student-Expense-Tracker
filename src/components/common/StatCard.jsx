import { TrendingDown, TrendingUp } from 'lucide-react';

export default function StatCard({
  label,
  value,
  icon: Icon,
  badgeText,
  badgeTone = 'success', // 'success' | 'error' | 'warning' | 'on-dark'
  trendDirection = 'up', // 'up' | 'down' | null
  metaText,
  featured = false,
}) {
  const badgeClass = featured ? 'badge-on-dark' : `badge-${badgeTone}`;

  return (
    <article className={`card stat-card ${featured ? 'card-dark' : ''}`.trim()}>
      <div className="stat-card-top">
        {Icon && (
          <div className="stat-icon-box" aria-hidden="true">
            <Icon size={17} strokeWidth={2} />
          </div>
        )}
        <span className="stat-label">{label}</span>
      </div>

      <div className="stat-value tabular-nums">{value}</div>

      {(badgeText || metaText) && (
        <div className="stat-footer">
          {badgeText && (
            <span className={`badge ${badgeClass} stat-trend-pill`}>
              {trendDirection === 'up' && (
                <TrendingUp size={12} strokeWidth={2.2} aria-hidden="true" />
              )}
              {trendDirection === 'down' && (
                <TrendingDown size={12} strokeWidth={2.2} aria-hidden="true" />
              )}
              <span>{badgeText}</span>
            </span>
          )}
          {metaText && <span className="stat-meta">{metaText}</span>}
        </div>
      )}
    </article>
  );
}