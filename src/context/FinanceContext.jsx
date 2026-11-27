import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACTIVE_MONTH,
  CURRENT_DATE,
  HISTORICAL_BASE_BALANCE,
  HISTORICAL_MONTHS,
  INITIAL_BUDGETS,
  INITIAL_PREFERENCES,
  INITIAL_PROFILE,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  PREVIOUS_MONTH,
} from '../data/initialData';
import {
  getBudgetOverview,
  getCategorySpending,
  getDonutBreakdown,
  getMonthSummary,
  getPercentChange,
  getSavingsSummary,
  getSixMonthSeries,
  getSortedCategoryBreakdown,
  getTotalBalance,
} from '../utils/calculations';

const STORAGE_KEYS = {
  transactions: 'pennywise_v1_transactions',
  budgets: 'pennywise_v1_budgets',
  goals: 'pennywise_v1_goals',
  profile: 'pennywise_v1_profile',
  preferences: 'pennywise_v1_preferences',
  openingBalance: 'pennywise_v1_opening_balance',
  useHistoricalDemo: 'pennywise_v1_historical_demo',
  rememberAuth: 'pennywise_v2_remember_auth',
  sessionAuth: 'pennywise_v1_session_auth',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function getInitialAuthState() {
  try {
    const remembered = localStorage.getItem(STORAGE_KEYS.rememberAuth) === 'true';
    const sessionActive = sessionStorage.getItem(STORAGE_KEYS.sessionAuth) === 'true';
    return remembered || sessionActive;
  } catch {
    return false;
  }
}

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );
  const [budgets, setBudgets] = useState(() =>
    loadFromStorage(STORAGE_KEYS.budgets, INITIAL_BUDGETS)
  );
  const [savingsGoals, setSavingsGoals] = useState(() =>
    loadFromStorage(STORAGE_KEYS.goals, INITIAL_SAVINGS_GOALS)
  );
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.profile, INITIAL_PROFILE)
  );
  const [preferences, setPreferences] = useState(() =>
    loadFromStorage(STORAGE_KEYS.preferences, INITIAL_PREFERENCES)
  );
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuthState);
  const [openingBalance, setOpeningBalance] = useState(() => {
    const savedTx = loadFromStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS);
    if (Array.isArray(savedTx) && savedTx.length === 0) return 0;
    return loadFromStorage(STORAGE_KEYS.openingBalance, HISTORICAL_BASE_BALANCE);
  });
  const [useHistoricalDemo, setUseHistoricalDemo] = useState(() => {
    const savedTx = loadFromStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS);
    if (Array.isArray(savedTx) && savedTx.length === 0) return false;
    return loadFromStorage(STORAGE_KEYS.useHistoricalDemo, true);
  });

  // Global UI states
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [transactionModal, setTransactionModal] = useState({
    isOpen: false,
    mode: 'default', // 'default' | 'expense' | 'income'
    editingTransaction: null,
  });
  const [createGoalModalOpen, setCreateGoalModalOpen] = useState(false);
  const [contributeGoal, setContributeGoal] = useState(null);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.openingBalance,
      JSON.stringify(openingBalance)
    );
  }, [openingBalance]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.useHistoricalDemo,
      JSON.stringify(useHistoricalDemo)
    );
  }, [useHistoricalDemo]);

  // Apply Light / Dark / System theme to document root
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      if (preferences.theme === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else if (preferences.theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      } else {
        root.setAttribute('data-theme', 'light');
      }
    };

    applyTheme();

    if (preferences.theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [preferences.theme]);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (message) => {
    setToastMessage(message);
  };

  // --- Transaction CRUD ---
  const addTransaction = (txData) => {
    const newTx = {
      ...txData,
      id: `tx-${Date.now()}`,
      amount: Number(txData.amount),
      status: txData.status || 'Completed',
    };
    setTransactions((prev) =>
      [newTx, ...prev].sort((a, b) => b.date.localeCompare(a.date))
    );
    showToast(
      newTx.type === 'income' ? 'Income recorded successfully' : 'Expense recorded successfully'
    );
  };

  const updateTransaction = (id, updates) => {
    setTransactions((prev) =>
      prev
        .map((tx) =>
          tx.id === id ? { ...tx, ...updates, amount: Number(updates.amount) } : tx
        )
        .sort((a, b) => b.date.localeCompare(a.date))
    );
    showToast('Transaction updated');
  };

  const deleteTransaction = (id) => {
    const remaining = transactions.filter((tx) => tx.id !== id);
    setTransactions(remaining);
    if (remaining.length === 0) {
      setOpeningBalance(0);
      setUseHistoricalDemo(false);
    }
    showToast('Transaction deleted');
  };

  const deleteAllTransactions = () => {
    setTransactions([]);
    setOpeningBalance(0);
    setUseHistoricalDemo(false);
    showToast('All transactions deleted');
  };

  // --- Budget Actions ---
  const updateBudgetLimit = (budgetId, newLimit) => {
    const numericLimit = Math.max(100, Number(newLimit) || 0);
    setBudgets((prev) =>
      prev.map((item) => (item.id === budgetId ? { ...item, limit: numericLimit } : item))
    );
    showToast('Monthly budget limit updated');
  };

  // --- Savings Goals Actions ---
  const addSavingsGoal = (goalData) => {
    const newGoal = {
      id: `goal-${Date.now()}`,
      name: goalData.name.trim(),
      type: goalData.type || 'Custom',
      icon: (goalData.type || 'custom').toLowerCase(),
      target: Number(goalData.target) || 0,
      saved: Number(goalData.saved) || 0,
      targetDate: goalData.targetDate || '2027-12-31',
    };
    setSavingsGoals((prev) => [...prev, newGoal]);
    showToast(`Savings goal "${newGoal.name}" created`);
  };

  const contributeToGoal = (goalId, amount) => {
    const contribution = Number(amount) || 0;
    if (contribution <= 0) return;

    setSavingsGoals((prev) =>
      prev.map((goal) =>
        goal.id === goalId
          ? { ...goal, saved: Math.min(goal.target * 2, goal.saved + contribution) }
          : goal
      )
    );
    showToast('Savings contribution added');
  };

  const deleteSavingsGoal = (goalId) => {
    setSavingsGoals((prev) => prev.filter((goal) => goal.id !== goalId));
    showToast('Savings goal removed');
  };

  // --- Profile & Preferences ---
  const updateProfile = (updates) => {
    setProfile((prev) => {
      const nextName = updates.fullName ?? prev.fullName;
      const firstName = nextName.trim().split(/\s+/)[0] || prev.firstName;
      return { ...prev, ...updates, firstName };
    });
  };

  const updatePreferences = (updates) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  };

  const clearAllData = () => {
    setTransactions([]);
    setSavingsGoals([]);
    setOpeningBalance(0);
    setUseHistoricalDemo(false);
    showToast('All transactions, goals, and balances cleared to 0');
  };

  const resetDemoData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setSavingsGoals(INITIAL_SAVINGS_GOALS);
    setProfile(INITIAL_PROFILE);
    setPreferences(INITIAL_PREFERENCES);
    setOpeningBalance(HISTORICAL_BASE_BALANCE);
    setUseHistoricalDemo(true);
    showToast('Demo data restored');
  };

  const login = (email, rememberMe = false) => {
    if (email && email.trim()) {
      setProfile((prev) => ({ ...prev, email: email.trim() }));
    }
    try {
      sessionStorage.setItem(STORAGE_KEYS.sessionAuth, 'true');
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.rememberAuth, 'true');
      } else {
        localStorage.removeItem(STORAGE_KEYS.rememberAuth);
      }
      localStorage.removeItem('pennywise_v1_auth');
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(true);
  };

  const logout = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.sessionAuth);
      localStorage.removeItem(STORAGE_KEYS.rememberAuth);
      localStorage.removeItem('pennywise_v1_auth');
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(false);
  };

  // --- Modal Helpers ---
  const openAddTransactionModal = (mode = 'default') => {
    setTransactionModal({
      isOpen: true,
      mode,
      editingTransaction: null,
    });
  };

  const openEditTransactionModal = (tx) => {
    setTransactionModal({
      isOpen: true,
      mode: 'default',
      editingTransaction: tx,
    });
  };

  const closeTransactionModal = () => {
    setTransactionModal({
      isOpen: false,
      mode: 'default',
      editingTransaction: null,
    });
  };

  const budgetAlertsEnabled = Boolean(preferences.notifications?.budgetAlerts);

  // --- Reconciled Derived Financial Data (Shared Across All Screens) ---
  const analytics = useMemo(() => {
    const currentMonthSummary = getMonthSummary(transactions, ACTIVE_MONTH);
    const previousMonthSummary = getMonthSummary(transactions, PREVIOUS_MONTH);

    const effectiveBaseBalance = transactions.length === 0 ? 0 : openingBalance;
    const totalBalance = getTotalBalance(transactions, effectiveBaseBalance);

    const effectiveHistoricalMonths =
      useHistoricalDemo && transactions.length > 0
        ? HISTORICAL_MONTHS
        : HISTORICAL_MONTHS.map((month) => ({
            ...month,
            income: 0,
            expenses: 0,
          }));

    const currentCategorySpending = getCategorySpending(transactions, ACTIVE_MONTH);
    const previousCategorySpending = getCategorySpending(transactions, PREVIOUS_MONTH);
    const budgetOverview = getBudgetOverview(budgets, currentCategorySpending);
    const donutBreakdown = getDonutBreakdown(currentCategorySpending);
    const categoryBreakdown = getSortedCategoryBreakdown(currentCategorySpending);
    const sixMonthData = getSixMonthSeries(
      transactions,
      effectiveHistoricalMonths,
      ACTIVE_MONTH
    );
    const savingsSummary = getSavingsSummary(savingsGoals, CURRENT_DATE);

    const incomeChangePct = getPercentChange(
      currentMonthSummary.income,
      previousMonthSummary.income
    );
    const expenseChangePct = getPercentChange(
      currentMonthSummary.expenses,
      previousMonthSummary.expenses
    );

    const highestCategory = categoryBreakdown[0] || {
      category: 'Food & Meals',
      label: 'Food & Meals',
      amount: 0,
      percent: 0,
    };

    const recentTransactions = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    const notificationsList = [
      ...(budgetAlertsEnabled
        ? [
            ...budgetOverview.overBudgetItems.map((item) => ({
              id: `alert-over-${item.id}`,
              tone: 'error',
              title: `${item.title} is over budget`,
              detail: `Exceeded by ${item.overAmount} (${item.status.percent}% used)`,
            })),
            ...budgetOverview.nearLimitItems.map((item) => ({
              id: `alert-near-${item.id}`,
              tone: 'warning',
              title: `${item.title} is near limit`,
              detail: `${item.status.percent}% of monthly budget used`,
            })),
          ]
        : []),
      {
        id: 'alert-savings-rate',
        tone: 'success',
        title: `Savings rate at ${currentMonthSummary.savingsRate}%`,
        detail: `Up from ${previousMonthSummary.savingsRate}% in October`,
      },
    ];

    return {
      activeMonth: ACTIVE_MONTH,
      previousMonth: PREVIOUS_MONTH,
      currentDate: CURRENT_DATE,
      currentMonthSummary,
      previousMonthSummary,
      totalBalance,
      incomeChangePct,
      expenseChangePct,
      currentCategorySpending,
      previousCategorySpending,
      budgetOverview,
      donutBreakdown,
      categoryBreakdown,
      sixMonthData,
      savingsSummary,
      highestCategory,
      recentTransactions,
      notificationsList,
    };
  }, [
    transactions,
    budgets,
    savingsGoals,
    budgetAlertsEnabled,
    openingBalance,
    useHistoricalDemo,
  ]);

  const value = {
    transactions,
    budgets,
    savingsGoals,
    profile,
    preferences,
    isAuthenticated,
    globalSearch,
    setGlobalSearch,
    toastMessage,
    showToast,
    analytics,
    // Actions
    addTransaction,
    updateTransaction,
    deleteTransaction,
    deleteAllTransactions,
    updateBudgetLimit,
    addSavingsGoal,
    contributeToGoal,
    deleteSavingsGoal,
    updateProfile,
    updatePreferences,
    clearAllData,
    resetDemoData,
    login,
    logout,
    // Modals
    transactionModal,
    openAddTransactionModal,
    openEditTransactionModal,
    closeTransactionModal,
    createGoalModalOpen,
    setCreateGoalModalOpen,
    contributeGoal,
    setContributeGoal,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used inside a FinanceProvider');
  }
  return context;
}