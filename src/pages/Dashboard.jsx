import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Lightbulb,
  PiggyBank,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import StatCard from '../components/common/StatCard';
import ProgressBar from '../components/common/ProgressBar';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import ExpenseDonutChart from '../components/charts/ExpenseDonutChart';
import { formatCurrency, formatShortDate } from '../utils/formatters';

function getShortCategoryName(category) {
  if (category === 'Food & Meals') return 'Food';
  if (category === 'Rent & Hostel') return 'Rent';
  if (category === 'Personal Expenses') return 'Personal';
  return category;
}

export default function Dashboard() {
  const {
    transactions,
    profile,
    preferences,
    analytics,
    globalSearch,
    openAddTransactionModal,
  } = useFinance();

  const { currency } = preferences;
  const hideBalances = preferences.security.hideBalances;

  const fmt = (amount, extraOptions = {}) =>
    formatCurrency(amount, {
      currency,
      hideBalances,
      ...extraOptions,
    });

  const {
    currentMonthSummary,
    previousMonthSummary,
    totalBalance,
    incomeChangePct,
    expenseChangePct,
    budgetOverview,
    donutBreakdown,
    sixMonthData,
    savingsSummary,
    recentTransactions,
  } = analytics;

  const hasTransactions = transactions.length > 0;

  // Dynamic Insight Banner copy matching Figma Screen 01
  const rateComparison =
    currentMonthSummary.savingsRate >= previousMonthSummary.savingsRate
      ? `up from ${previousMonthSummary.savingsRate}% in October`
      : `down from ${previousMonthSummary.savingsRate}% in October`;

  const firstOverBudget = budgetOverview.overBudgetItems[0];
  const budgetAdviceText = firstOverBudget
    ? `${firstOverBudget.title} is ${fmt(firstOverBudget.overAmount)} over budget, so a quiet last week keeps you on track.`
    : 'Every spending category is within budget so far this month.';

  // Spending trend subtitle for Income vs Expenses card
  const expenseTrendSubtitle =
    expenseChangePct <= 0
      ? `Last 6 months · spending is down ${Math.abs(expenseChangePct)}% vs October`
      : `Last 6 months · spending is up ${expenseChangePct}% vs October`;

  // Compact Budget Summary alert line
  const alertParts = [];
  if (budgetOverview.overBudgetItems.length > 0) {
    const overNames = budgetOverview.overBudgetItems
      .map((item) => getShortCategoryName(item.category))
      .join(' & ');
    alertParts.push(`${overNames} over`);
  }
  if (budgetOverview.nearLimitItems.length > 0) {
    const nearNames = budgetOverview.nearLimitItems
      .map((item) => getShortCategoryName(item.category))
      .join(' & ');
    alertParts.push(`${nearNames} near limit`);
  }

  const budgetBarTone =
    budgetOverview.usagePercent > 100
      ? 'red'
      : budgetOverview.usagePercent >= 85
      ? 'amber'
      : 'green';

  // Search across all stored transactions when user types in the header search bar
  const trimmedSearch = globalSearch.trim().toLowerCase();
  const visibleRecentTransactions = trimmedSearch
    ? [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter(
          (tx) =>
            tx.name.toLowerCase().includes(trimmedSearch) ||
            tx.category.toLowerCase().includes(trimmedSearch) ||
            (tx.paymentMethod &&
              tx.paymentMethod.toLowerCase().includes(trimmedSearch)) ||
            (tx.notes && tx.notes.toLowerCase().includes(trimmedSearch))
        )
        .slice(0, 5)
    : recentTransactions;

  const savingsRateDiffText =
    currentMonthSummary.savingsRate >= previousMonthSummary.savingsRate
      ? `up from ${previousMonthSummary.savingsRate}% in Oct`
      : `down from ${previousMonthSummary.savingsRate}% in Oct`;

  return (
    <>
      <Header
        title={`Good evening, ${profile.firstName}`}
        subtitle="Monday, 23 November 2026 · Here is your financial overview"
        showSearch
        ctaLabel="Add Transaction"
        onCtaClick={() => openAddTransactionModal('default')}
      />

      {/* Insight Banner */}
      <section className="insight-banner" aria-label="Monthly financial insight">
        <div className="insight-banner-left">
          <div className="insight-icon-circle" aria-hidden="true">
            <Lightbulb size={18} strokeWidth={2} />
          </div>
          <p className="insight-text">
            <strong>Insight</strong> ·{' '}
            {hasTransactions
              ? `You've saved ${currentMonthSummary.savingsRate}% of your income this month, ${rateComparison}. ${budgetAdviceText}`
              : 'No activity recorded yet. Add your first income or expense to start tracking live balances and insights.'}
          </p>
        </div>

        <div className="insight-actions">
          <Button
            variant="secondary"
            onClick={() => openAddTransactionModal('expense')}
          >
            Quick Add Expense
          </Button>
          <Button
            variant="outline"
            onClick={() => openAddTransactionModal('income')}
          >
            Quick Add Income
          </Button>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="kpi-grid" aria-label="Financial summary metrics">
        <StatCard
          featured
          label="Total Balance"
          value={fmt(totalBalance)}
          icon={Wallet}
          badgeText={fmt(currentMonthSummary.net, { showSign: true })}
          trendDirection={currentMonthSummary.net >= 0 ? 'up' : 'down'}
          metaText="since 1 Nov"
        />

        <StatCard
          label="Monthly Income"
          value={fmt(currentMonthSummary.income)}
          icon={ArrowDownLeft}
          badgeText={`${incomeChangePct >= 0 ? '+' : ''}${incomeChangePct}%`}
          badgeTone={incomeChangePct >= 0 ? 'success' : 'error'}
          trendDirection={incomeChangePct >= 0 ? 'up' : 'down'}
          metaText="vs October"
        />

        <StatCard
          label="Monthly Expenses"
          value={fmt(currentMonthSummary.expenses)}
          icon={ArrowUpRight}
          badgeText={`${expenseChangePct > 0 ? '+' : ''}${expenseChangePct}%`}
          badgeTone={expenseChangePct <= 0 ? 'success' : 'error'}
          trendDirection={expenseChangePct <= 0 ? 'down' : 'up'}
          metaText="vs October"
        />

        <StatCard
          label="Total Savings"
          value={fmt(Math.max(0, currentMonthSummary.net))}
          icon={PiggyBank}
          badgeText={`${currentMonthSummary.savingsRate}% rate`}
          badgeTone={currentMonthSummary.savingsRate >= 20 ? 'success' : 'warning'}
          trendDirection={
            currentMonthSummary.savingsRate >= previousMonthSummary.savingsRate
              ? 'up'
              : 'down'
          }
          metaText={savingsRateDiffText}
        />
      </section>

      {/* Charts Row: Income vs Expenses + Expense Breakdown */}
      <section className="dashboard-split-grid" aria-label="Spending charts">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Income vs Expenses</h2>
              <p className="card-subtitle">{expenseTrendSubtitle}</p>
            </div>

            <div className="chart-header-legend" aria-label="Chart legend">
              <span className="chart-legend-item">
                <span
                  className="chart-legend-dot"
                  style={{ backgroundColor: '#2E7055' }}
                />
                Income
              </span>
              <span className="chart-legend-item">
                <span
                  className="chart-legend-dot"
                  style={{ backgroundColor: '#D8B26A' }}
                />
                Expenses
              </span>
            </div>
          </div>

          <IncomeExpenseBarChart
            data={sixMonthData.series}
            currency={currency}
            hideBalances={hideBalances}
            height={232}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Expense Breakdown</h2>
              <p className="card-subtitle">November 2026 · by category</p>
            </div>
          </div>

          <ExpenseDonutChart
            slices={donutBreakdown.slices}
            totalSpent={donutBreakdown.totalSpent}
            centerCaption="spent in Nov"
            currency={currency}
            hideBalances={hideBalances}
          />
        </div>
      </section>

      {/* Lower Row: Recent Transactions + Budget Summary & Savings Progress */}
      <section className="dashboard-split-grid" aria-label="Activity and progress">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              {trimmedSearch ? 'Matching Transactions' : 'Recent Transactions'}
            </h2>
            <Link to="/transactions" className="text-link">
              View all
            </Link>
          </div>

          {visibleRecentTransactions.length === 0 ? (
            <p className="text-body-sm text-secondary" style={{ padding: '16px 0' }}>
              {trimmedSearch
                ? `No transactions match “${globalSearch}”.`
                : 'No transactions yet. Add your first income or expense to get started.'}
            </p>
          ) : (
            <div className="recent-tx-list">
              {visibleRecentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div key={tx.id} className="recent-tx-row">
                    <div className="recent-tx-main">
                      <div
                        className={`tx-arrow-box ${
                          isIncome ? 'tx-arrow-income' : 'tx-arrow-expense'
                        }`}
                        aria-hidden="true"
                      >
                        {isIncome ? (
                          <ArrowDownLeft size={16} strokeWidth={2.1} />
                        ) : (
                          <ArrowUpRight size={16} strokeWidth={2.1} />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="recent-tx-name">{tx.name}</div>
                        <div className="recent-tx-date">{formatShortDate(tx.date)}</div>
                      </div>
                    </div>

                    <div className="recent-tx-badge">
                      <Badge category={tx.category} />
                    </div>

                    <div
                      className={`recent-tx-amount ${
                        isIncome ? 'tx-amount-income' : 'tx-amount-expense'
                      }`}
                    >
                      {fmt(tx.amount, { type: tx.type })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-right-stack">
          {/* Budget Summary Card */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: '12px' }}>
              <h2 className="card-title">Budget Summary</h2>
              <Link to="/budgets" className="text-link">
                Manage
              </Link>
            </div>

            <div className="summary-amount-line">
              <span className="summary-amount-primary tabular-nums">
                {fmt(budgetOverview.totalSpent)}
              </span>
              <span className="summary-amount-secondary">
                of {fmt(budgetOverview.totalBudget)} monthly budget
              </span>
            </div>

            <ProgressBar
              value={budgetOverview.usagePercent}
              tone={budgetBarTone}
              ariaLabel="Monthly budget usage"
            />

            <div className="summary-meta-row">
              <span
                className="summary-meta-strong tabular-nums"
                style={
                  budgetOverview.remaining < 0
                    ? { color: 'var(--status-error)' }
                    : undefined
                }
              >
                {budgetOverview.remaining >= 0
                  ? `${fmt(budgetOverview.remaining)} remaining`
                  : `${fmt(Math.abs(budgetOverview.remaining))} over budget`}
              </span>
              <span className="text-secondary tabular-nums">
                {budgetOverview.usagePercent}% used
              </span>
            </div>

            {alertParts.length > 0 ? (
              <div className="summary-alert-strip">
                <span
                  className="badge-dot"
                  style={{ backgroundColor: 'var(--status-warning)' }}
                  aria-hidden="true"
                />
                <span>{alertParts.join(' · ')}</span>
              </div>
            ) : (
              <div className="summary-alert-strip summary-alert-strip-success">
                <span
                  className="badge-dot"
                  style={{ backgroundColor: 'var(--status-success)' }}
                  aria-hidden="true"
                />
                <span>All categories are on track this month</span>
              </div>
            )}
          </div>

          {/* Savings Progress Card */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: '12px' }}>
              <h2 className="card-title">Savings Progress</h2>
              <Link to="/savings" className="text-link">
                {savingsSummary.goals.length}{' '}
                {savingsSummary.goals.length === 1 ? 'goal' : 'goals'}
              </Link>
            </div>

            <div className="summary-amount-line">
              <span className="summary-amount-primary tabular-nums">
                {fmt(savingsSummary.totalSaved)}
              </span>
              <span className="summary-amount-secondary">
                of {fmt(savingsSummary.totalTarget)} total goals
              </span>
            </div>

            <ProgressBar
              value={savingsSummary.overallPercent}
              tone="green"
              trackVariant="mint"
              ariaLabel="Overall savings progress"
            />

            <div className="summary-meta-row">
              <span className="summary-meta-green tabular-nums">
                {savingsSummary.overallPercent}% complete
              </span>
              <span className="text-secondary tabular-nums">
                {savingsSummary.nextGoal
                  ? `Next: ${savingsSummary.nextGoal.name} · ${fmt(
                      savingsSummary.nextGoal.remaining
                    )} to go`
                  : 'All goals achieved'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}