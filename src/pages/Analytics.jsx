import { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Badge from '../components/common/Badge';
import SpendingTrendChart from '../components/charts/SpendingTrendChart';
import ExpenseDonutChart from '../components/charts/ExpenseDonutChart';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart';
import { getPercentChange } from '../utils/calculations';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/formatters';

const DEFAULT_COMPARISON_CATEGORIES = [
  'Food & Meals',
  'Education',
  'Entertainment',
];

export default function Analytics() {
  const { preferences, analytics, openAddTransactionModal } = useFinance();
  const [searchQuery, setSearchQuery] = useState('');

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
    expenseChangePct,
    currentCategorySpending,
    previousCategorySpending,
    budgetOverview,
    donutBreakdown,
    categoryBreakdown,
    sixMonthData,
    highestCategory,
  } = analytics;

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Filter Category Breakdown when user searches
  const visibleCategoryBreakdown = useMemo(() => {
    if (!trimmedQuery) return categoryBreakdown;
    return categoryBreakdown.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmedQuery) ||
        item.category.toLowerCase().includes(trimmedQuery)
    );
  }, [categoryBreakdown, trimmedQuery]);

  // Month-to-Month Comparison rows (default 3 highlighted categories from Figma Screen 04,
  // or matching categories if the user filters via the top search bar)
  const comparisonRows = useMemo(() => {
    const categoriesToShow = trimmedQuery
      ? EXPENSE_CATEGORIES.filter((cat) =>
          cat.toLowerCase().includes(trimmedQuery)
        )
      : DEFAULT_COMPARISON_CATEGORIES;

    return categoriesToShow.map((category) => {
      const oct = previousCategorySpending[category] || 0;
      const nov = currentCategorySpending[category] || 0;
      const changePct = Math.round(getPercentChange(nov, oct));
      return {
        category,
        oct,
        nov,
        changePct,
      };
    });
  }, [trimmedQuery, previousCategorySpending, currentCategorySpending]);

  // Dynamic values for top metric cards
  const avgDiff = sixMonthData.averageSpend - currentMonthSummary.expenses;
  const avgSpendSubtitle =
    avgDiff >= 0
      ? `6-mo average · Nov ${fmt(avgDiff)} lower`
      : `6-mo average · Nov ${fmt(Math.abs(avgDiff))} higher`;

  const savingsRateSubtitle =
    currentMonthSummary.savingsRate >= previousMonthSummary.savingsRate
      ? `November · up from ${previousMonthSummary.savingsRate}% in October`
      : `November · down from ${previousMonthSummary.savingsRate}% in October`;

  const sinceJuneBadgeText = `${
    sixMonthData.sinceStartPercent > 0 ? '+' : '−'
  }${Math.abs(sixMonthData.sinceStartPercent)}% since June`;

  // Dynamic Spending Insights bullets (Screen 04)
  const monthDiff = previousMonthSummary.expenses - currentMonthSummary.expenses;
  const eduOct = previousCategorySpending.Education || 0;
  const eduNov = currentCategorySpending.Education || 0;
  const eduChangePct = Math.round(getPercentChange(eduNov, eduOct));

  const firstOverBudget = budgetOverview.overBudgetItems[0];

  const insights = [
    {
      id: 'insight-top-cat',
      dotColor: '#E8806A',
      text: `${highestCategory.label} leads spending: ${fmt(
        highestCategory.amount
      )} (${highestCategory.percent}%).`,
    },
    {
      id: 'insight-mom',
      dotColor: monthDiff >= 0 ? '#2E8B57' : '#D9534F',
      text:
        monthDiff >= 0
          ? `Spent ${fmt(monthDiff)} less than October (−${Math.abs(
              expenseChangePct
            )}%).`
          : `Spent ${fmt(Math.abs(monthDiff))} more than October (+${Math.abs(
              expenseChangePct
            )}%).`,
    },
    {
      id: 'insight-edu',
      dotColor: '#8A6FD1',
      text:
        eduChangePct >= 0
          ? `Education is up ${eduChangePct}% on course materials.`
          : `Education spending dropped ${Math.abs(eduChangePct)}% vs October.`,
    },
    {
      id: 'insight-budget',
      dotColor: firstOverBudget ? '#D9534F' : '#2E8B57',
      text: firstOverBudget
        ? `${firstOverBudget.title} is ${fmt(
            firstOverBudget.overAmount
          )} over its budget.`
        : 'All monthly category budgets are currently within limit.',
    },
  ];

  const formatChangeText = (pct, showDecimal = false) => {
    const absVal = showDecimal ? Math.abs(pct).toFixed(1) : Math.abs(pct);
    if (pct > 0) return `+${absVal}%`;
    if (pct < 0) return `−${absVal}%`;
    return '0%';
  };

  return (
    <>
      <Header
        title="Analytics & Reports"
        subtitle="Understand where your money goes · June – November 2026"
        showSearch
        searchPlaceholder="Search transactions, budgets..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        ctaLabel="Add Transaction"
        onCtaClick={() => openAddTransactionModal('default')}
      />

      {/* Row 1: 4 Vertical-Accent Metric Cards */}
      <section className="kpi-grid" aria-label="Key analytics metrics">
        <article className="card analytics-metric-card">
          <div className="analytics-metric-top">
            <span
              className="analytics-accent-bar"
              style={{ backgroundColor: '#E8806A' }}
              aria-hidden="true"
            />
            <span className="analytics-metric-label">Highest spending category</span>
          </div>
          <div className="analytics-metric-value">{highestCategory.label}</div>
          <div className="analytics-metric-sub tabular-nums">
            {fmt(highestCategory.amount)} · {highestCategory.percent}% of November
            spending
          </div>
        </article>

        <article className="card analytics-metric-card">
          <div className="analytics-metric-top">
            <span
              className="analytics-accent-bar"
              style={{ backgroundColor: '#2E7055' }}
              aria-hidden="true"
            />
            <span className="analytics-metric-label">Average monthly spend</span>
          </div>
          <div className="analytics-metric-value tabular-nums">
            {fmt(sixMonthData.averageSpend)}
          </div>
          <div className="analytics-metric-sub tabular-nums">
            {avgSpendSubtitle}
          </div>
        </article>

        <article className="card analytics-metric-card">
          <div className="analytics-metric-top">
            <span
              className="analytics-accent-bar"
              style={{ backgroundColor: '#2E8B57' }}
              aria-hidden="true"
            />
            <span className="analytics-metric-label">Savings rate</span>
          </div>
          <div className="analytics-metric-value tabular-nums">
            {currentMonthSummary.savingsRate}%
          </div>
          <div className="analytics-metric-sub">{savingsRateSubtitle}</div>
        </article>

        <article className="card analytics-metric-card">
          <div className="analytics-metric-top">
            <span
              className="analytics-accent-bar"
              style={{ backgroundColor: '#173F32' }}
              aria-hidden="true"
            />
            <span className="analytics-metric-label">Net savings</span>
          </div>
          <div className="analytics-metric-value tabular-nums">
            {fmt(currentMonthSummary.net)}
          </div>
          <div className="analytics-metric-sub tabular-nums">
            {fmt(currentMonthSummary.income)} income −{' '}
            {fmt(currentMonthSummary.expenses)} expenses
          </div>
        </article>
      </section>

      {/* Row 2: Monthly Spending Trend + Spending Distribution */}
      <section className="dashboard-split-grid" aria-label="Spending trend and distribution">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Spending Trend</h2>
              <p className="card-subtitle">Total expenses per month, last 6 months</p>
            </div>

            <Badge
              variant={sixMonthData.sinceStartPercent <= 0 ? 'success' : 'error'}
            >
              {sinceJuneBadgeText}
            </Badge>
          </div>

          <SpendingTrendChart
            data={sixMonthData.series}
            currency={currency}
            hideBalances={hideBalances}
            height={224}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Spending Distribution</h2>
              <p className="card-subtitle">Share of November expenses</p>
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

      {/* Row 3: Income vs Expenses + Category Breakdown */}
      <section className="dashboard-split-grid" aria-label="Income comparison and category breakdown">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Income vs Expenses</h2>
              <p className="card-subtitle">
                Average savings rate {sixMonthData.averageSavingsRate}% over six months
              </p>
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
              <h2 className="card-title">Category Breakdown</h2>
              <p className="card-subtitle tabular-nums">
                November 2026 · {fmt(currentMonthSummary.expenses)} total
              </p>
            </div>
          </div>

          {visibleCategoryBreakdown.length === 0 ? (
            <p className="text-body-sm text-secondary">
              No spending categories match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="category-breakdown-list">
              {visibleCategoryBreakdown.map((item) => {
                // Proportional bar width matching Screen 04 visual scale
                const barWidth =
                  item.amount > 0 ? Math.max(4, Math.min(100, item.percent * 2)) : 0;

                return (
                  <div key={item.category} className="category-breakdown-row">
                    <span className="category-breakdown-name">{item.label}</span>
                    <div
                      className="category-breakdown-track"
                      aria-hidden="true"
                    >
                      <div
                        className="category-breakdown-fill"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                    <span className="category-breakdown-amount tabular-nums">
                      {fmt(item.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Row 4: Month-to-Month Comparison + Spending Insights */}
      <section className="dashboard-split-grid" aria-label="Comparison and insights">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Month-to-Month Comparison</h2>
            <span className="text-caption text-secondary">
              October → November
            </span>
          </div>

          <div className="table-scroll">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="text-right">October</th>
                  <th className="text-right">November</th>
                  <th className="text-right">Change</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.category}>
                    <td>{row.category}</td>
                    <td className="text-right tabular-nums">{fmt(row.oct)}</td>
                    <td className="text-right tabular-nums">{fmt(row.nov)}</td>
                    <td
                      className={`text-right tabular-nums ${
                        row.changePct <= 0
                          ? 'change-positive-good'
                          : 'change-negative-alert'
                      }`}
                    >
                      {formatChangeText(row.changePct, false)}
                    </td>
                  </tr>
                ))}

                <tr className="comparison-total-row">
                  <td>All categories</td>
                  <td className="text-right tabular-nums">
                    {fmt(previousMonthSummary.expenses)}
                  </td>
                  <td className="text-right tabular-nums">
                    {fmt(currentMonthSummary.expenses)}
                  </td>
                  <td
                    className={`text-right tabular-nums ${
                      expenseChangePct <= 0
                        ? 'change-positive-good'
                        : 'change-negative-alert'
                    }`}
                  >
                    {formatChangeText(expenseChangePct, true)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-mint insights-card">
          <h2 className="card-title">Spending Insights</h2>
          <ul className="insights-list">
            {insights.map((item) => (
              <li key={item.id} className="insights-list-item">
                <span
                  className="insights-dot"
                  style={{ backgroundColor: item.dotColor }}
                  aria-hidden="true"
                />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}