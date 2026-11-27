import { CATEGORY_META, EXPENSE_CATEGORIES, getBudgetStatus } from './formatters';

export function getMonthKey(isoDate) {
  if (!isoDate || isoDate.length < 7) return '';
  return isoDate.slice(0, 7);
}

export function filterTransactionsByMonth(transactions, monthKey) {
  if (!monthKey || monthKey === 'all') return transactions;
  return transactions.filter((tx) => getMonthKey(tx.date) === monthKey);
}

export function getMonthSummary(transactions, monthKey) {
  const scoped = filterTransactionsByMonth(transactions, monthKey);
  let income = 0;
  let expenses = 0;

  for (const tx of scoped) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      income += amount;
    } else {
      expenses += amount;
    }
  }

  const net = income - expenses;
  const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

  return {
    income,
    expenses,
    net,
    savingsRate,
    count: scoped.length,
  };
}

export function getTotalBalance(transactions, baseBalance = 0) {
  const cumulativeNet = transactions.reduce((sum, tx) => {
    const amount = Number(tx.amount) || 0;
    return tx.type === 'income' ? sum + amount : sum - amount;
  }, 0);

  return baseBalance + cumulativeNet;
}

export function getCategorySpending(transactions, monthKey) {
  const scoped = filterTransactionsByMonth(transactions, monthKey);
  const totals = {};

  for (const category of EXPENSE_CATEGORIES) {
    totals[category] = 0;
  }

  for (const tx of scoped) {
    if (tx.type === 'expense') {
      const key = tx.category || 'Personal';
      totals[key] = (totals[key] || 0) + (Number(tx.amount) || 0);
    }
  }

  return totals;
}

export function getBudgetOverview(budgets, categorySpending) {
  let totalBudget = 0;
  let totalSpent = 0;
  let nearLimitCount = 0;
  let overBudgetCount = 0;

  const items = budgets.map((budget) => {
    const spent = categorySpending[budget.category] || 0;
    const limit = Number(budget.limit) || 0;
    const remaining = limit - spent;
    const status = getBudgetStatus(spent, limit);

    totalBudget += limit;
    totalSpent += spent;

    if (status.key === 'over-budget') overBudgetCount += 1;
    if (status.key === 'near-limit') nearLimitCount += 1;

    return {
      ...budget,
      spent,
      remaining,
      overAmount: spent > limit ? spent - limit : 0,
      status,
    };
  });

  const remaining = totalBudget - totalSpent;
  const usagePercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return {
    items,
    totalBudget,
    totalSpent,
    remaining,
    usagePercent,
    nearLimitCount,
    overBudgetCount,
    overBudgetItems: items.filter((item) => item.status.key === 'over-budget'),
    nearLimitItems: items.filter((item) => item.status.key === 'near-limit'),
  };
}

// Builds the 6-slice Donut breakdown matching Dashboard & Analytics (Top 5 + Other)
export function getDonutBreakdown(categorySpending) {
  const primaryOrder = [
    'Food & Meals',
    'Education',
    'Transport',
    'Entertainment',
    'Rent & Hostel',
  ];
  const otherKeys = ['Personal', 'Shopping', 'Health'];

  const totalSpent = Object.values(categorySpending).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0
  );

  const slices = primaryOrder.map((category) => {
    const amount = categorySpending[category] || 0;
    const percent = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
    return {
      name: category,
      value: amount,
      percent,
      color: CATEGORY_META[category]?.color || '#747C76',
    };
  });

  const otherAmount = otherKeys.reduce(
    (sum, category) => sum + (categorySpending[category] || 0),
    0
  );
  const otherPercent = totalSpent > 0 ? Math.round((otherAmount / totalSpent) * 100) : 0;

  slices.push({
    name: 'Other',
    value: otherAmount,
    percent: otherPercent,
    color: '#C7CDC9',
  });

  return { slices, totalSpent };
}

export function getSortedCategoryBreakdown(categorySpending) {
  const totalSpent = Object.values(categorySpending).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0
  );

  return EXPENSE_CATEGORIES.map((category) => {
    const amount = categorySpending[category] || 0;
    const percent = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
    return {
      category,
      label: CATEGORY_META[category]?.shortLabel || category,
      amount,
      percent,
      color: CATEGORY_META[category]?.color || '#747C76',
    };
  }).sort((a, b) => b.amount - a.amount);
}

export function getSixMonthSeries(transactions, historicalMonths, activeMonth = '2026-11') {
  const octSummary = getMonthSummary(transactions, '2026-10');
  const novSummary = getMonthSummary(transactions, activeMonth);

  const series = [
    ...historicalMonths.map((item) => ({
      ...item,
      isCurrent: false,
    })),
    {
      monthKey: '2026-10',
      label: 'Oct',
      income: octSummary.income,
      expenses: octSummary.expenses,
      isCurrent: false,
    },
    {
      monthKey: activeMonth,
      label: 'Nov',
      income: novSummary.income,
      expenses: novSummary.expenses,
      isCurrent: true,
    },
  ];

  const totalIncome = series.reduce((sum, item) => sum + item.income, 0);
  const totalExpenses = series.reduce((sum, item) => sum + item.expenses, 0);
  const averageSpend = Math.round(totalExpenses / series.length);
  const averageSavingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0;

  const firstMonthExpense = series[0]?.expenses || 0;
  const currentMonthExpense = series[series.length - 1]?.expenses || 0;
  const sinceStartPercent =
    firstMonthExpense > 0
      ? Math.round(((currentMonthExpense - firstMonthExpense) / firstMonthExpense) * 100)
      : 0;

  return {
    series,
    averageSpend,
    averageSavingsRate,
    sinceStartPercent,
  };
}

export function getPercentChange(current, previous) {
  if (!previous || previous === 0) return 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export function getMonthsRemaining(targetIsoDate, referenceIsoDate = '2026-11-23') {
  if (!targetIsoDate) return 1;
  const [targetYear, targetMonth] = targetIsoDate.split('-').map(Number);
  const [refYear, refMonth] = referenceIsoDate.split('-').map(Number);

  if (!targetYear || !targetMonth || !refYear || !refMonth) return 1;
  const diff = (targetYear - refYear) * 12 + (targetMonth - refMonth);
  return Math.max(1, diff);
}

export function getSavingsSummary(goals, referenceIsoDate = '2026-11-23') {
  let totalSaved = 0;
  let totalTarget = 0;
  let totalNeededPerMonth = 0;

  const enrichedGoals = goals.map((goal) => {
    const target = Number(goal.target) || 0;
    const saved = Number(goal.saved) || 0;
    const remaining = Math.max(0, target - saved);
    const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    const monthsLeft = getMonthsRemaining(goal.targetDate, referenceIsoDate);
    const neededPerMonth = remaining > 0 ? Math.round(remaining / monthsLeft) : 0;

    totalSaved += saved;
    totalTarget += target;
    totalNeededPerMonth += neededPerMonth;

    return {
      ...goal,
      target,
      saved,
      remaining,
      percent,
      monthsLeft,
      neededPerMonth,
    };
  });

  const stillToSave = Math.max(0, totalTarget - totalSaved);
  const overallPercent = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  const monthlyPlan = [...enrichedGoals].sort((a, b) => a.monthsLeft - b.monthsLeft);
  const nextGoal =
    monthlyPlan.find((goal) => goal.remaining > 0) || monthlyPlan[0] || null;

  return {
    goals: enrichedGoals,
    monthlyPlan,
    totalSaved,
    totalTarget,
    stillToSave,
    overallPercent,
    totalNeededPerMonth,
    nextGoal,
  };
}