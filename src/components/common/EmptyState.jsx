import { Link } from 'react-router-dom';
import Button from './Button';

export default function EmptyState({
  symbol = '৳',
  title = 'No transactions yet',
  description = 'Add your first income or expense to start tracking your money, budgets and savings.',
  primaryLabel = 'Add First Transaction',
  onPrimaryClick,
  secondaryLabel = 'Back to Dashboard',
  secondaryTo = '/',
  onSecondaryClick,
}) {
  return (
    <section className="card empty-state-card" aria-label={title}>
      <div className="empty-state-ring" aria-hidden="true">
        <div className="empty-state-inner">{symbol}</div>
      </div>

      <h2 className="empty-state-title">{title}</h2>
      <p className="empty-state-desc">{description}</p>

      <div className="empty-state-actions">
        {primaryLabel && onPrimaryClick && (
          <Button variant="primary" size="lg" onClick={onPrimaryClick}>
            {primaryLabel}
          </Button>
        )}

        {secondaryLabel &&
          (onSecondaryClick ? (
            <button
              type="button"
              className="empty-state-secondary-link"
              onClick={onSecondaryClick}
            >
              {secondaryLabel}
            </button>
          ) : (
            <Link to={secondaryTo} className="empty-state-secondary-link">
              {secondaryLabel}
            </Link>
          ))}
      </div>
    </section>
  );
}