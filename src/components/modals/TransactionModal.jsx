import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useFinance } from '../../context/FinanceContext';
import { CURRENT_DATE } from '../../data/initialData';
import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  getCurrencySymbol,
} from '../../utils/formatters';

const INITIAL_ERRORS = {
  name: '',
  amount: '',
  paymentMethod: '',
  date: '',
};

export default function TransactionModal() {
  const {
    preferences,
    transactionModal,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
  } = useFinance();

  const { isOpen, mode, editingTransaction } = transactionModal;
  const isEditing = Boolean(editingTransaction);
  const currencySymbol = getCurrencySymbol(preferences.currency);

  const [txType, setTxType] = useState('expense');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Meals');
  const [incomeSource, setIncomeSource] = useState('Allowance');
  const [date, setDate] = useState(CURRENT_DATE);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState('Completed');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState(INITIAL_ERRORS);

  useEffect(() => {
    if (!isOpen) return;

    setErrors(INITIAL_ERRORS);

    if (editingTransaction) {
      setTxType(editingTransaction.type || 'expense');
      setName(editingTransaction.name || '');
      setAmount(String(editingTransaction.amount ?? ''));
      setCategory(
        editingTransaction.type === 'expense'
          ? editingTransaction.category || 'Food & Meals'
          : 'Food & Meals'
      );
      setIncomeSource(editingTransaction.incomeSource || 'Freelance');
      setDate(editingTransaction.date || CURRENT_DATE);
      setPaymentMethod(editingTransaction.paymentMethod || 'Cash');
      setStatus(editingTransaction.status || 'Completed');
      setNotes(editingTransaction.notes || '');
      return;
    }

    if (mode === 'income') {
      setTxType('income');
      setName('');
      setAmount('');
      setCategory('Food & Meals');
      setIncomeSource('Allowance');
      setDate(CURRENT_DATE);
      setPaymentMethod('Bank account');
      setStatus('Completed');
      setNotes('');
    } else if (mode === 'expense') {
      setTxType('expense');
      setName('');
      setAmount('');
      setCategory('Food & Meals');
      setIncomeSource('Allowance');
      setDate(CURRENT_DATE);
      setPaymentMethod('Cash');
      setStatus('Completed');
      setNotes('');
    } else {
      setTxType('expense');
      setName('');
      setAmount('');
      setCategory('Food & Meals');
      setIncomeSource('Allowance');
      setDate(CURRENT_DATE);
      setPaymentMethod('');
      setStatus('Completed');
      setNotes('');
    }
  }, [isOpen, mode, editingTransaction]);

  const showSegmentedToggle = isEditing || mode === 'default';

  const modalTitle = isEditing
    ? 'Edit Transaction'
    : mode === 'expense'
    ? 'Add Expense'
    : mode === 'income'
    ? 'Add Income'
    : 'Add Transaction';

  const modalSubtitle = isEditing
    ? 'Update the details of this transaction'
    : mode === 'expense'
    ? 'Log something you spent money on'
    : mode === 'income'
    ? 'Record money coming in'
    : 'Record a new expense or income';

  const nameLabel =
    mode === 'expense' && !isEditing
      ? 'What did you buy?'
      : txType === 'income'
      ? 'Source'
      : 'Transaction name';

  const namePlaceholder =
    txType === 'income'
      ? 'e.g. Freelance Project'
      : mode === 'expense' && !isEditing
      ? 'e.g. Grocery Store'
      : 'e.g. Campus Cafeteria';

  const submitLabel = isEditing
    ? 'Save Changes'
    : mode === 'expense'
    ? 'Save Expense'
    : mode === 'income'
    ? 'Save Income'
    : 'Save Transaction';

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = { ...INITIAL_ERRORS };
    let valid = true;

    if (!name.trim()) {
      nextErrors.name = 'Please enter a transaction name';
      valid = false;
    }

    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Please enter a valid amount greater than 0';
      valid = false;
    }

    if (!date) {
      nextErrors.date = 'Please select a date';
      valid = false;
    }

    if (!paymentMethod) {
      nextErrors.paymentMethod = 'Please select a payment method';
      valid = false;
    }

    setErrors(nextErrors);
    return valid;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      type: txType,
      category: txType === 'income' ? 'Income' : category,
      incomeSource: txType === 'income' ? incomeSource : undefined,
      amount: Number(amount),
      date,
      paymentMethod,
      status: isEditing ? status : 'Completed',
      notes: notes.trim(),
    };

    if (isEditing && editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }

    closeTransactionModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeTransactionModal}
      title={modalTitle}
      subtitle={modalSubtitle}
      footer={
        <>
          <Button variant="outline" onClick={closeTransactionModal}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="transaction-modal-form">
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        id="transaction-modal-form"
        className="modal-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {showSegmentedToggle && (
          <div className="segmented-control" role="tablist" aria-label="Transaction type">
            <button
              type="button"
              role="tab"
              aria-selected={txType === 'expense'}
              className={`segmented-btn ${
                txType === 'expense' ? 'active active-expense' : ''
              }`}
              onClick={() => setTxType('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={txType === 'income'}
              className={`segmented-btn ${
                txType === 'income' ? 'active active-income' : ''
              }`}
              onClick={() => setTxType('income')}
            >
              Income
            </button>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="tx-name" className="form-label">
            {nameLabel}
          </label>
          <input
            id="tx-name"
            type="text"
            className={`form-input ${errors.name ? 'form-input-error' : ''}`}
            placeholder={namePlaceholder}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError('name');
            }}
          />
          {errors.name && <span className="form-error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="tx-amount" className="form-label">
            Amount
          </label>
          <div className="currency-input-wrap">
            <span className="currency-prefix" aria-hidden="true">
              {currencySymbol}
            </span>
            <input
              id="tx-amount"
              type="number"
              min="1"
              step="any"
              className={`form-input ${errors.amount ? 'form-input-error' : ''}`}
              placeholder="0.00"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                clearFieldError('amount');
              }}
            />
          </div>
          {errors.amount && <span className="form-error-text">{errors.amount}</span>}
        </div>

        {txType === 'expense' ? (
          <div className="form-group">
            <span className="form-label">Category</span>
            <div className="chip-group" role="group" aria-label="Expense category">
              {EXPENSE_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip-btn ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="form-group">
            <span className="form-label">Income type</span>
            <div className="chip-group" role="group" aria-label="Income type">
              {INCOME_SOURCES.map((source) => (
                <button
                  key={source}
                  type="button"
                  className={`chip-btn ${incomeSource === source ? 'active' : ''}`}
                  onClick={() => setIncomeSource(source)}
                >
                  {source}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="tx-date" className="form-label">
              {txType === 'income' ? 'Date received' : 'Date'}
            </label>
            <input
              id="tx-date"
              type="date"
              className={`form-input ${errors.date ? 'form-input-error' : ''}`}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                clearFieldError('date');
              }}
            />
            {errors.date && <span className="form-error-text">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="tx-payment" className="form-label">
              {txType === 'income' ? 'Deposit to' : 'Payment method'}
            </label>
            <select
              id="tx-payment"
              className={`form-select ${errors.paymentMethod ? 'form-input-error' : ''}`}
              value={paymentMethod}
              onChange={(event) => {
                setPaymentMethod(event.target.value);
                clearFieldError('paymentMethod');
              }}
            >
              <option value="">Select method</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            {errors.paymentMethod && (
              <span className="form-error-text">{errors.paymentMethod}</span>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="form-group">
            <label htmlFor="tx-status" className="form-label">
              Status
            </label>
            <select
              id="tx-status"
              className="form-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Scheduled">Scheduled</option>
            </select>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="tx-notes" className="form-label">
            Notes (optional)
          </label>
          <textarea
            id="tx-notes"
            className="form-textarea"
            placeholder="Add a short note..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}