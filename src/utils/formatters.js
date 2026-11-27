export const CURRENCY_MAP = {
  BDT: { code: 'BDT', symbol: '৳', label: 'Bangladeshi Taka (৳ BDT)' },
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($ USD)' },
  EUR: { code: 'EUR', symbol: '€', label: 'Euro (€ EUR)' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£ GBP)' },
  INR: { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹ INR)' },
};

export function getCurrencySymbol(currencyCode = 'BDT') {
  return CURRENCY_MAP[currencyCode]?.symbol || '৳';
}

export function formatCurrency(amount, options = {}) {
  const {
    currency = 'BDT',
    showSign = false,
    hideBalances = false,
    type = null, // 'income' | 'expense' | null
  } = options;

  const symbol = getCurrencySymbol(currency);

  if (hideBalances) {
    return `${symbol}••••`;
  }

  const numericValue = Number(amount) || 0;
  const absFormatted = Math.abs(Math.round(numericValue)).toLocaleString('en-US');

  if (type === 'income') {
    return `+${symbol}${absFormatted}`;
  }
  if (type === 'expense') {
    return `−${symbol}${absFormatted}`;
  }
  if (showSign && numericValue > 0) {
    return `+${symbol}${absFormatted}`;
  }
  if (numericValue < 0) {
    return `−${symbol}${absFormatted}`;
  }

  return `${symbol}${absFormatted}`;
}

export function formatShortDate(isoDateString) {
  if (!isoDateString) return '';
  const parts = isoDateString.split('-');
  if (parts.length !== 3) return isoDateString;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDateString;

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthYear(monthKey) {
  // monthKey format: '2026-11'
  if (!monthKey || monthKey === 'all') return 'All time';
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function getInitials(fullName = 'Junaid Hasan') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getBudgetStatus(spent, limit) {
  if (!limit || limit <= 0) {
    return { key: 'on-track', label: 'On track', percent: 0, tone: 'green' };
  }
  const percent = Math.round((spent / limit) * 100);
  if (spent > limit) {
    return { key: 'over-budget', label: 'Over budget', percent, tone: 'red' };
  }
  if (percent >= 85) {
    return { key: 'near-limit', label: 'Near limit', percent, tone: 'amber' };
  }
  return { key: 'on-track', label: 'On track', percent, tone: 'green' };
}

/* Exact Category Visual Tokens Matching Figma Sheets A, F, I, J */
export const CATEGORY_META = {
  'Food & Meals': {
    id: 'Food & Meals',
    budgetTitle: 'Food & Meals',
    shortLabel: 'Food & Meals',
    color: '#E8806A',
    textColor: '#C85B45',
    bgColor: '#FCECE8',
    icon: 'food',
  },
  Transport: {
    id: 'Transport',
    budgetTitle: 'Transportation',
    shortLabel: 'Transport',
    color: '#4C8DD6',
    textColor: '#2F6DB3',
    bgColor: '#E8F1FC',
    icon: 'transport',
  },
  Education: {
    id: 'Education',
    budgetTitle: 'Education',
    shortLabel: 'Education',
    color: '#8A6FD1',
    textColor: '#6B4FB8',
    bgColor: '#F0EBFA',
    icon: 'education',
  },
  'Rent & Hostel': {
    id: 'Rent & Hostel',
    budgetTitle: 'Rent & Hostel',
    shortLabel: 'Rent & Hostel',
    color: '#2A9D8F',
    textColor: '#1F7A6F',
    bgColor: '#E5F5F3',
    icon: 'rent',
  },
  Personal: {
    id: 'Personal',
    budgetTitle: 'Personal Expenses',
    shortLabel: 'Personal',
    color: '#2E7055',
    textColor: '#235943',
    bgColor: '#E6F4EC',
    icon: 'personal',
  },
  Entertainment: {
    id: 'Entertainment',
    budgetTitle: 'Entertainment',
    shortLabel: 'Entertainment',
    color: '#E5A000',
    textColor: '#B07800',
    bgColor: '#FDF3D9',
    icon: 'entertainment',
  },
  Shopping: {
    id: 'Shopping',
    budgetTitle: 'Shopping',
    shortLabel: 'Shopping',
    color: '#D96BA0',
    textColor: '#B84D81',
    bgColor: '#FCEBF3',
    icon: 'shopping',
  },
  Health: {
    id: 'Health',
    budgetTitle: 'Health',
    shortLabel: 'Health',
    color: '#D9534F',
    textColor: '#B83B37',
    bgColor: '#FBE7E6',
    icon: 'health',
  },
  Income: {
    id: 'Income',
    budgetTitle: 'Income',
    shortLabel: 'Income',
    color: '#2E8B57',
    textColor: '#237044',
    bgColor: '#E3F4EA',
    icon: 'income',
  },
};

export const EXPENSE_CATEGORIES = [
  'Food & Meals',
  'Transport',
  'Education',
  'Rent & Hostel',
  'Shopping',
  'Entertainment',
  'Personal',
  'Health',
];

export const INCOME_SOURCES = ['Allowance', 'Part-time job', 'Freelance', 'Scholarship'];

export const PAYMENT_METHODS = ['Cash', 'bKash', 'Card', 'Bank account', 'Nagad'];

export const STATUS_META = {
  Completed: {
    label: 'Completed',
    color: '#2E8B57',
    textColor: '#237044',
    bgColor: '#E3F4EA',
  },
  Pending: {
    label: 'Pending',
    color: '#E5A000',
    textColor: '#B07800',
    bgColor: '#FDF3D9',
  },
  Scheduled: {
    label: 'Scheduled',
    color: '#4C8DD6',
    textColor: '#2F6DB3',
    bgColor: '#E8F1FC',
  },
  'On track': {
    label: 'On track',
    color: '#2E8B57',
    textColor: '#237044',
    bgColor: '#E3F4EA',
  },
  'Near limit': {
    label: 'Near limit',
    color: '#E5A000',
    textColor: '#B07800',
    bgColor: '#FDF3D9',
  },
  'Over budget': {
    label: 'Over budget',
    color: '#D9534F',
    textColor: '#B83B37',
    bgColor: '#FBE7E6',
  },
};