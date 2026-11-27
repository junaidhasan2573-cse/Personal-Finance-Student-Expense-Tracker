import { useState } from 'react';
import { Info, Pencil } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import CategoryIcon from '../components/common/CategoryIcon';
import ProgressBar from '../components/common/ProgressBar';
import Modal from '../components/common/Modal';
import { formatCurrency, getCurrencySymbol } from '../utils/formatters';

export default function Budget() {
  const {
    preferences,
    analytics,
    openAddTransactionModal,
    updateBudgetLimit,
  } = useFinance();

  const { currency } = preferences;
  const hideBalances = preferences.security.hideBalances;
  const currencySymbol = getCurrencySymbol(currency);

  const [searchQuery, setSearchQuery] = useState('');
  const [editingBudget, setEditingBudget] = useState(null);
  const [limitInput, setLimitInput] = useState('');
  const [limitError, setLimitError] = useState('');

  const fmt = (amount, extraOptions = {}) =>
    formatCurrency(amount, {
      currency,
      hideBalances,
      ...extraOptions,
    });

  const { budgetOverview, currentMonthSummary } = analytics;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const visibleBudgets = trimmedQuery
    ? budgetOverview.items.filter(
        (item) =>
          item.title.toLowerCase().includes(trimmedQuery) ||
          item.category.toLowerCase().includes(trimmedQuery) ||
          item.status.label.toLowerCase().includes(trimmedQuery)
      )
    : budgetOverview.items;

  // Dynamic banner status summary (e.g. "2 categories near limit · 1 over budget")
  const bannerStatusParts = [];
  if (budgetOverview.nearLimitCount > 0) {
    bannerStatusParts.push(
      `${budgetOverview.nearLimitCount} ${
        budgetOverview.nearLimitCount === 1 ? 'category' : 'categories'
      } near limit`
    );
  }
  if (budgetOverview.overBudgetCount > 0) {
    bannerStatusParts.push(`${budgetOverview.overBudgetCount} over budget`);
  }
  const bannerStatusText =
    bannerStatusParts.length > 0
      ? bannerStatusParts.join(' · ')
      : 'All categories within monthly limits';

  const bannerBarTone =
    budgetOverview.usagePercent > 100
      ? 'red'
      : budgetOverview.usagePercent >= 85
      ? 'amber'
      : 'light';

  const subtitleText =
    budgetOverview.remaining >= 0
      ? `November 2026 · ${fmt(budgetOverview.remaining)} left to spend across ${
          budgetOverview.items.length
        } categories`
      : `November 2026 · ${fmt(Math.abs(budgetOverview.remaining))} over budget across ${
          budgetOverview.items.length
        } categories`;

  const openEditModal = (budgetItem) => {
    setEditingBudget(budgetItem);
    setLimitInput(String(budgetItem.limit));
    setLimitError('');
  };

  const closeEditModal = () => {
    setEditingBudget(null);
    setLimitInput('');
    setLimitError('');
  };

  const handleSaveBudget = (event) => {
    event.preventDefault();
    const numeric = Number(limitInput);
    if (!limitInput || Number.isNaN(numeric) || numeric < 100) {
      setLimitError(`Please enter a monthly limit of at least ${currencySymbol}100`);
      return;
    }

    updateBudgetLimit(editingBudget.id, numeric);
    closeEditModal();
  };

  return (
    <>
      <Header
        title="Budget Management"
        subtitle={subtitleText}
        showSearch
        searchPlaceholder="Search transactions, budgets..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        ctaLabel="Add Transaction"
        onCtaClick={() => openAddTransactionModal('default')}
      />

      {/* Dark Forest-Green Monthly Summary Banner */}
      <section className="budget-banner" aria-label="Monthly budget overview">
        <div className="budget-banner-grid">
          <div className="budget-banner-col">
            <span className="budget-banner-label">Total monthly budget</span>
            <span className="budget-banner-value tabular-nums">
              {fmt(budgetOverview.totalBudget)}
            </span>
            <span className="budget-banner-sub">
              {budgetOverview.items.length} categories
            </span>
          </div>

          <div className="budget-banner-col">
            <span className="budget-banner-label">Total spent</span>
            <span className="budget-banner-value tabular-nums">
              {fmt(budgetOverview.totalSpent)}
            </span>
            <span className="budget-banner-sub">
              {currentMonthSummary.count}{' '}
              {currentMonthSummary.count === 1 ? 'transaction' : 'transactions'}
            </span>
          </div>

          <div className="budget-banner-col">
            <span className="budget-banner-label">
              {budgetOverview.remaining >= 0 ? 'Remaining' : 'Over budget'}
            </span>
            <span className="budget-banner-value tabular-nums">
              {fmt(Math.abs(budgetOverview.remaining))}
            </span>
            <span className="budget-banner-sub">7 days left in November</span>
          </div>

          <div className="budget-banner-col">
            <div className="budget-banner-usage-top">
              <span className="budget-banner-label">Budget usage</span>
              <span className="budget-banner-pct tabular-nums">
                {budgetOverview.usagePercent}%
              </span>
            </div>

            <ProgressBar
              value={budgetOverview.usagePercent}
              tone={bannerBarTone}
              trackVariant="dark"
              height={8}
              ariaLabel="Overall monthly budget usage"
            />

            <span className="budget-banner-sub" style={{ marginTop: '4px' }}>
              {bannerStatusText}
            </span>
          </div>
        </div>
      </section>

      {/* 8 Category Budget Cards */}
      {visibleBudgets.length === 0 ? (
        <section className="card">
          <h2 className="card-title">No matching budget categories</h2>
          <p className="text-body-sm text-secondary" style={{ marginTop: '6px' }}>
            No budget category matches &ldquo;{searchQuery}&rdquo;. Try clearing your
            search filter.
          </p>
        </section>
      ) : (
        <section className="budget-cards-grid" aria-label="Category budgets">
          {visibleBudgets.map((item) => {
            const isOver = item.status.key === 'over-budget';

            return (
              <article key={item.id} className="card budget-card">
                <div className="budget-card-top">
                  <div className="budget-card-identity">
                    <div className="budget-icon-box" aria-hidden="true">
                      <CategoryIcon name={item.category} size={20} strokeWidth={1.9} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="budget-card-title">{item.title}</h2>
                      <p className="budget-card-limit tabular-nums">
                        Monthly budget · {fmt(item.limit)}
                      </p>
                    </div>
                  </div>

                  <div className="budget-card-top-right">
                    <button
                      type="button"
                      className="budget-edit-btn"
                      onClick={() => openEditModal(item)}
                      aria-label={`Edit ${item.title} monthly budget`}
                      title="Edit monthly budget limit"
                    >
                      <Pencil size={14} />
                    </button>
                    <Badge status={item.status.label} />
                  </div>
                </div>

                <ProgressBar
                  value={item.status.percent}
                  tone={item.status.tone}
                  height={8}
                  ariaLabel={`${item.title} budget usage`}
                />

                <div className="budget-card-footer">
                  <span className="budget-spent-text tabular-nums">
                    {fmt(item.spent)} spent
                  </span>

                  <span
                    className={`budget-remaining-text tabular-nums ${
                      isOver ? 'budget-remaining-over' : ''
                    }`.trim()}
                  >
                    {isOver
                      ? `${fmt(item.overAmount)} over · ${item.status.percent}% used`
                      : `${fmt(item.remaining)} left · ${item.status.percent}% used`}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Footer Info Note */}
      <div className="budget-info-note" role="note">
        <Info size={15} strokeWidth={2} aria-hidden="true" />
        <span>
          Budgets reset on 1 December. Categories turn amber at 85% and red once you
          exceed the limit.
        </span>
      </div>

      {/* Edit Monthly Budget Limit Modal */}
      <Modal
        isOpen={Boolean(editingBudget)}
        onClose={closeEditModal}
        title={editingBudget ? `Edit ${editingBudget.title} Budget` : 'Edit Budget'}
        subtitle="Adjust your monthly spending limit for this category"
        maxWidth={430}
        footer={
          <>
            <Button variant="outline" onClick={closeEditModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="edit-budget-form">
              Update Budget
            </Button>
          </>
        }
      >
        {editingBudget && (
          <form
            id="edit-budget-form"
            className="modal-form"
            onSubmit={handleSaveBudget}
            noValidate
          >
            <div className="form-group">
              <label htmlFor="budget-limit-input" className="form-label">
                Monthly limit
              </label>
              <div className="currency-input-wrap">
                <span className="currency-prefix" aria-hidden="true">
                  {currencySymbol}
                </span>
                <input
                  id="budget-limit-input"
                  type="number"
                  min="100"
                  step="50"
                  className={`form-input ${limitError ? 'form-input-error' : ''}`}
                  value={limitInput}
                  onChange={(event) => {
                    setLimitInput(event.target.value);
                    if (limitError) setLimitError('');
                  }}
                />
              </div>
              {limitError && <span className="form-error-text">{limitError}</span>}
            </div>

            <p className="text-caption text-secondary">
              Current spending in November: <strong>{fmt(editingBudget.spent)}</strong>.
              Changes save locally and update your Dashboard summary automatically.
            </p>
          </form>
        )}
      </Modal>
    </>
  );
}