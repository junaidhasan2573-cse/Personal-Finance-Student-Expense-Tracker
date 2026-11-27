import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { ACTIVE_MONTH } from '../data/initialData';
import { getMonthKey } from '../utils/calculations';
import {
  EXPENSE_CATEGORIES,
  formatCurrency,
  formatMonthYear,
  formatShortDate,
  getCurrencySymbol,
} from '../utils/formatters';

const ITEMS_PER_PAGE = 10;

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function Transactions() {
  const {
    transactions,
    preferences,
    globalSearch,
    setGlobalSearch,
    openAddTransactionModal,
    openEditTransactionModal,
    deleteTransaction,
    deleteAllTransactions,
    showToast,
  } = useFinance();

  const { currency } = preferences;
  const hideBalances = preferences.security.hideBalances;
  const currencySymbol = getCurrencySymbol(currency);

  const [searchQuery, setSearchQuery] = useState(globalSearch || '');
  const [dateRange, setDateRange] = useState(ACTIVE_MONTH);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [txToDelete, setTxToDelete] = useState(null);
  const [deleteAllModalOpen, setDeleteAllModalOpen] = useState(false);

  const fmt = (amount, extraOptions = {}) =>
    formatCurrency(amount, {
      currency,
      hideBalances,
      ...extraOptions,
    });

  // Build available month dropdown options dynamically from transactions
  const monthOptions = useMemo(() => {
    const keys = new Set([ACTIVE_MONTH]);
    for (const tx of transactions) {
      const key = getMonthKey(tx.date);
      if (key) keys.add(key);
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Apply Search, Date range, Category, and Type filters
  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((tx) => {
        if (dateRange !== 'all' && getMonthKey(tx.date) !== dateRange) {
          return false;
        }
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }
        if (query) {
          const matchesName = tx.name.toLowerCase().includes(query);
          const matchesCategory = tx.category.toLowerCase().includes(query);
          const matchesPayment = (tx.paymentMethod || '').toLowerCase().includes(query);
          const matchesNotes = (tx.notes || '').toLowerCase().includes(query);
          return matchesName || matchesCategory || matchesPayment || matchesNotes;
        }
        return true;
      });
  }, [transactions, searchQuery, dateRange, categoryFilter, typeFilter]);

  // Summary pill totals for the active filter selection
  const filteredTotals = useMemo(() => {
    let income = 0;
    let expenses = 0;

    for (const tx of filteredTransactions) {
      const amount = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amount;
      } else {
        expenses += amount;
      }
    }

    return {
      income,
      expenses,
      net: income - expenses,
    };
  }, [filteredTransactions]);

  const totalCount = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const rangeStart = totalCount === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ITEMS_PER_PAGE, totalCount);

  const pageNumbers = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    setGlobalSearch(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setGlobalSearch('');
    setDateRange('all');
    setCategoryFilter('all');
    setTypeFilter('all');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    if (filteredTransactions.length === 0) {
      showToast('No transactions to export');
      return;
    }

    const headers = [
      'Transaction',
      'Type',
      'Category',
      'Date',
      'Payment Method',
      'Status',
      `Amount (${currency})`,
      'Notes',
    ];

    const rows = filteredTransactions.map((tx) => [
      tx.name,
      tx.type === 'income' ? 'Income' : 'Expense',
      tx.category,
      tx.date,
      tx.paymentMethod,
      tx.status || 'Completed',
      tx.type === 'income' ? tx.amount : -tx.amount,
      tx.notes || '',
    ]);

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pennywise-transactions-${dateRange}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Exported ${filteredTransactions.length} transactions to CSV`);
  };

  const confirmDelete = () => {
    if (!txToDelete) return;
    deleteTransaction(txToDelete.id);
    setTxToDelete(null);
  };

  const confirmDeleteAll = () => {
    deleteAllTransactions();
    setSearchQuery('');
    setGlobalSearch('');
    setCategoryFilter('all');
    setTypeFilter('all');
    setCurrentPage(1);
    setDeleteAllModalOpen(false);
  };

  // Screen 09 — Empty State when zero transactions exist in the app
  if (transactions.length === 0) {
    return (
      <>
        <Header
          title="Transactions"
          subtitle="No activity recorded yet"
          showSearch={false}
          ctaLabel="Add Transaction"
          onCtaClick={() => openAddTransactionModal('default')}
        />

        <EmptyState
          symbol={currencySymbol}
          title="No transactions yet"
          description="Add your first income or expense to start tracking your money, budgets and savings."
          primaryLabel="Add First Transaction"
          onPrimaryClick={() => openAddTransactionModal('default')}
          secondaryLabel="Back to Dashboard"
          secondaryTo="/"
        />
      </>
    );
  }

  const periodSubtitle =
    dateRange === 'all'
      ? `${totalCount} ${totalCount === 1 ? 'transaction' : 'transactions'} across all time`
      : `${totalCount} ${totalCount === 1 ? 'transaction' : 'transactions'} in ${formatMonthYear(
          dateRange
        )}`;

  return (
    <>
      <Header
        title="Transactions"
        subtitle="Every taka in and out, organised and searchable"
        showSearch={false}
        ctaLabel="Add Transaction"
        onCtaClick={() => openAddTransactionModal('default')}
      />

      {/* Filter Bar Card */}
      <section className="card tx-filter-card" aria-label="Filter transactions">
        <div className="tx-filter-grid">
          <div className="form-group tx-filter-search-group">
            <label htmlFor="tx-filter-search" className="form-label">
              Search
            </label>
            <div className="tx-search-wrap">
              <Search size={16} className="header-search-icon" aria-hidden="true" />
              <input
                id="tx-filter-search"
                type="text"
                className="form-input"
                placeholder="Search by name or note..."
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-filter-date" className="form-label">
              Date range
            </label>
            <select
              id="tx-filter-date"
              className="form-select"
              value={dateRange}
              onChange={(event) => {
                setDateRange(event.target.value);
                setCurrentPage(1);
              }}
            >
              {monthOptions.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {formatMonthYear(monthKey)}
                </option>
              ))}
              <option value="all">All time</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tx-filter-category" className="form-label">
              Category
            </label>
            <select
              id="tx-filter-category"
              className="form-select"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All categories</option>
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              <option value="Income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tx-filter-type" className="form-label">
              Type
            </label>
            <select
              id="tx-filter-type"
              className="form-select"
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All types</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="tx-filter-actions">
            <Button variant="outline" onClick={handleExportCsv}>
              <Download size={15} strokeWidth={2} />
              <span>Export CSV</span>
            </Button>

            <Button
              variant="danger"
              onClick={() => setDeleteAllModalOpen(true)}
            >
              <Trash2 size={15} strokeWidth={2} />
              <span>Delete All</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Filtered Empty State or Full Table Card */}
      {totalCount === 0 ? (
        <EmptyState
          symbol={currencySymbol}
          title="No matching transactions"
          description="Try clearing your search or adjusting the date range, category, and type filters."
          primaryLabel="Clear Filters"
          onPrimaryClick={handleResetFilters}
          secondaryLabel="Add New Transaction"
          onSecondaryClick={() => openAddTransactionModal('default')}
        />
      ) : (
        <section className="card" aria-label="All transactions">
          <div className="tx-table-header">
            <div>
              <h2 className="card-title">All Transactions</h2>
              <p className="card-subtitle">{periodSubtitle}</p>
            </div>

            <div className="tx-summary-pills" aria-label="Filtered totals">
              <div className="tx-summary-pill tx-summary-pill-income">
                <span>Income</span>
                <strong>{fmt(filteredTotals.income, { type: 'income' })}</strong>
              </div>
              <div className="tx-summary-pill tx-summary-pill-expense">
                <span>Expenses</span>
                <strong>{fmt(filteredTotals.expenses, { type: 'expense' })}</strong>
              </div>
              <div className="tx-summary-pill tx-summary-pill-net">
                <span>Net</span>
                <strong>{fmt(filteredTotals.net, { showSign: true })}</strong>
              </div>
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <tr key={tx.id}>
                      <td>
                        <div className="tx-cell-main">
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
                          <div>
                            <div className="tx-cell-title">{tx.name}</div>
                            <div className="tx-cell-sub">
                              {isIncome ? 'Income' : 'Expense'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <Badge category={tx.category} />
                      </td>

                      <td className="text-secondary">{formatShortDate(tx.date)}</td>

                      <td className="text-secondary">{tx.paymentMethod}</td>

                      <td>
                        <Badge status={tx.status || 'Completed'} />
                      </td>

                      <td className="text-right">
                        <div className="tx-amount-cell">
                          <span
                            className={
                              isIncome ? 'tx-amount-income' : 'tx-amount-expense'
                            }
                          >
                            {fmt(tx.amount, { type: tx.type })}
                          </span>

                          <div className="tx-row-actions">
                            <button
                              type="button"
                              className="tx-row-action-btn"
                              onClick={() => openEditTransactionModal(tx)}
                              aria-label={`Edit ${tx.name}`}
                              title="Edit transaction"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="tx-row-action-btn tx-row-action-btn-danger"
                              onClick={() => setTxToDelete(tx)}
                              aria-label={`Delete ${tx.name}`}
                              title="Delete transaction"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="tx-pagination-footer">
            <p className="text-body-sm text-secondary">
              Showing {rangeStart}–{rangeEnd} of {totalCount}{' '}
              {totalCount === 1 ? 'transaction' : 'transactions'}
            </p>

            <div className="tx-pagination-controls" role="navigation" aria-label="Pagination">
              <button
                type="button"
                className="pagination-btn"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`pagination-btn ${page === safePage ? 'active' : ''}`}
                  aria-current={page === safePage ? 'page' : undefined}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="pagination-btn"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Single Transaction Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(txToDelete)}
        onClose={() => setTxToDelete(null)}
        title="Delete Transaction"
        subtitle="This will permanently remove the entry and recalculate your totals."
        maxWidth={420}
        footer={
          <>
            <Button variant="outline" onClick={() => setTxToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        {txToDelete && (
          <p className="text-body-sm">
            Are you sure you want to delete{' '}
            <strong>{txToDelete.name}</strong> (
            <strong>{fmt(txToDelete.amount, { type: txToDelete.type })}</strong> on{' '}
            {formatShortDate(txToDelete.date)})?
          </p>
        )}
      </Modal>

      {/* Delete All Transactions Confirmation Modal */}
      <Modal
        isOpen={deleteAllModalOpen}
        onClose={() => setDeleteAllModalOpen(false)}
        title="Delete All Transactions"
        subtitle="This clears every transaction across all months and resets your balance to 0."
        maxWidth={440}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteAllModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteAll}>
              Delete All ({transactions.length})
            </Button>
          </>
        }
      >
        <p className="text-body-sm">
          Are you sure you want to permanently delete all{' '}
          <strong>
            {transactions.length}{' '}
            {transactions.length === 1 ? 'transaction' : 'transactions'}
          </strong>{' '}
          (including previous months)? Your Total Balance and monthly spending charts
          will reset to <strong>{fmt(0)}</strong>.
        </p>
      </Modal>
    </>
  );
}