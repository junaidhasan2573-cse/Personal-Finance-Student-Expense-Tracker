import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import CategoryIcon from '../components/common/CategoryIcon';
import ProgressBar from '../components/common/ProgressBar';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { formatCurrency, formatShortDate } from '../utils/formatters';

export default function Savings() {
  const {
    preferences,
    analytics,
    setCreateGoalModalOpen,
    setContributeGoal,
    deleteSavingsGoal,
  } = useFinance();

  const [goalToDelete, setGoalToDelete] = useState(null);

  const { currency } = preferences;
  const hideBalances = preferences.security.hideBalances;

  const fmt = (amount, extraOptions = {}) =>
    formatCurrency(amount, {
      currency,
      hideBalances,
      ...extraOptions,
    });

  const { savingsSummary, currentMonthSummary } = analytics;
  const {
    goals,
    monthlyPlan,
    totalSaved,
    totalTarget,
    stillToSave,
    overallPercent,
    totalNeededPerMonth,
  } = savingsSummary;

  const monthlySurplus = Math.max(0, currentMonthSummary.net);
  const fitsWithinSurplus = totalNeededPerMonth <= monthlySurplus;

  const targetNamesSummary = goals
    .map((goal) => (goal.type || goal.name).toLowerCase())
    .join(', ');

  const pageSubtitle = `${fmt(totalSaved)} saved across ${goals.length} ${
    goals.length === 1 ? 'goal' : 'goals'
  } · ${overallPercent}% of your ${fmt(totalTarget)} target`;

  const confirmDeleteGoal = () => {
    if (!goalToDelete) return;
    deleteSavingsGoal(goalToDelete.id);
    setGoalToDelete(null);
  };

  return (
    <>
      <Header
        title="Savings Goals"
        subtitle={pageSubtitle}
        showSearch={false}
        ctaLabel="Create Goal"
        onCtaClick={() => setCreateGoalModalOpen(true)}
      />

      {goals.length === 0 ? (
        <EmptyState
          symbol="◎"
          title="No savings goals yet"
          description="Set a target for your laptop, tuition fee, or emergency fund and track how much to set aside each month."
          primaryLabel="Create First Goal"
          onPrimaryClick={() => setCreateGoalModalOpen(true)}
          secondaryLabel="Back to Dashboard"
          secondaryTo="/"
        />
      ) : (
        <>
          {/* Soft-Mint 4-Column Summary Banner */}
          <section className="savings-banner" aria-label="Savings goals overview">
            <div className="savings-banner-grid">
              <div className="savings-banner-col">
                <span className="savings-banner-label">Total savings</span>
                <span className="savings-banner-value tabular-nums">
                  {fmt(totalSaved)}
                </span>
                <span className="savings-banner-sub">
                  Across {goals.length} active {goals.length === 1 ? 'goal' : 'goals'}
                </span>
              </div>

              <div className="savings-banner-col">
                <span className="savings-banner-label">Combined target</span>
                <span className="savings-banner-value tabular-nums">
                  {fmt(totalTarget)}
                </span>
                <span className="savings-banner-sub">{targetNamesSummary}</span>
              </div>

              <div className="savings-banner-col">
                <span className="savings-banner-label">Still to save</span>
                <span className="savings-banner-value tabular-nums">
                  {fmt(stillToSave)}
                </span>
                <span className="savings-banner-sub tabular-nums">
                  On track at {fmt(totalNeededPerMonth)} a month
                </span>
              </div>

              <div className="savings-banner-col">
                <div className="savings-banner-progress-top">
                  <span className="savings-banner-label">Overall progress</span>
                  <span className="savings-banner-pct tabular-nums">
                    {overallPercent}%
                  </span>
                </div>

                <ProgressBar
                  value={overallPercent}
                  tone="green"
                  trackVariant="mint"
                  height={8}
                  ariaLabel="Overall savings progress"
                />

                <span
                  className="savings-banner-sub tabular-nums"
                  style={{ marginTop: '4px' }}
                >
                  Saved {fmt(totalSaved)} of {fmt(totalTarget)}
                </span>
              </div>
            </div>
          </section>

          {/* 2x2 Savings Goal Cards */}
          <section className="savings-cards-grid" aria-label="Active savings goals">
            {goals.map((goal) => (
              <article key={goal.id} className="card savings-card">
                <div className="savings-card-top">
                  <div className="savings-card-identity">
                    <div className="budget-icon-box" aria-hidden="true">
                      <CategoryIcon
                        name={goal.icon || goal.type}
                        size={20}
                        strokeWidth={1.9}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="budget-card-title">{goal.name}</h2>
                      <p className="budget-card-limit tabular-nums">
                        Target {fmt(goal.target)}
                      </p>
                    </div>
                  </div>

                  <div className="savings-card-top-right">
                    <button
                      type="button"
                      className="savings-card-action"
                      onClick={() => setContributeGoal(goal)}
                      aria-label={`Add funds to ${goal.name}`}
                      title="Add funds to goal"
                    >
                      <Plus size={15} strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      className="savings-card-action savings-card-action-danger"
                      onClick={() => setGoalToDelete(goal)}
                      aria-label={`Delete ${goal.name}`}
                      title="Remove goal"
                    >
                      <Trash2 size={14} />
                    </button>
                    <Badge variant="muted">
                      Due {formatShortDate(goal.targetDate)}
                    </Badge>
                  </div>
                </div>

                <div className="savings-amount-row">
                  <span className="savings-saved-amount tabular-nums">
                    {fmt(goal.saved)}
                  </span>
                  <span className="savings-saved-caption">saved so far</span>
                </div>

                <ProgressBar
                  value={goal.percent}
                  tone="green"
                  trackVariant="mint"
                  height={8}
                  ariaLabel={`${goal.name} progress`}
                />

                <div className="savings-card-footer">
                  <span className="text-secondary tabular-nums">
                    {fmt(goal.remaining)} remaining
                  </span>
                  <span className="savings-pct-text tabular-nums">
                    {goal.percent}% complete
                  </span>
                </div>
              </article>
            ))}
          </section>

          {/* Monthly Savings Plan Table */}
          <section className="card" aria-label="Monthly savings plan">
            <div className="card-header">
              <div>
                <h2 className="card-title">Monthly Savings Plan</h2>
                <p className="card-subtitle">
                  What to set aside each month to reach every goal on time
                </p>
              </div>

              <Badge variant={fitsWithinSurplus ? 'success' : 'warning'}>
                {fitsWithinSurplus
                  ? `Fits within your ${fmt(monthlySurplus)} monthly surplus`
                  : `Exceeds your ${fmt(monthlySurplus)} monthly surplus`}
              </Badge>
            </div>

            <div className="table-scroll">
              <table className="data-table savings-plan-table">
                <thead>
                  <tr>
                    <th>Goal</th>
                    <th className="text-right">Remaining</th>
                    <th className="text-right">Target Date</th>
                    <th className="text-right">Months Left</th>
                    <th className="text-right">Needed / Month</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyPlan.map((plan) => (
                    <tr key={plan.id}>
                      <td className="savings-plan-goal">{plan.name}</td>
                      <td className="text-right tabular-nums">
                        {fmt(plan.remaining)}
                      </td>
                      <td className="text-right text-secondary">
                        {formatShortDate(plan.targetDate)}
                      </td>
                      <td className="text-right text-secondary tabular-nums">
                        {plan.monthsLeft}{' '}
                        {plan.monthsLeft === 1 ? 'month' : 'months'}
                      </td>
                      <td className="text-right savings-plan-needed tabular-nums">
                        {fmt(plan.neededPerMonth)}
                      </td>
                    </tr>
                  ))}

                  <tr className="savings-plan-total-row">
                    <td>Total per month</td>
                    <td className="text-right tabular-nums">
                      {fmt(stillToSave)}
                    </td>
                    <td />
                    <td />
                    <td className="text-right tabular-nums">
                      {fmt(totalNeededPerMonth)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Delete Goal Confirmation Modal */}
      <Modal
        isOpen={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        title="Remove Savings Goal"
        subtitle="This will remove the goal from your active savings plan."
        maxWidth={420}
        footer={
          <>
            <Button variant="outline" onClick={() => setGoalToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteGoal}>
              Remove Goal
            </Button>
          </>
        }
      >
        {goalToDelete && (
          <p className="text-body-sm">
            Are you sure you want to remove <strong>{goalToDelete.name}</strong> (
            {fmt(goalToDelete.saved)} saved of {fmt(goalToDelete.target)})?
          </p>
        )}
      </Modal>
    </>
  );
}