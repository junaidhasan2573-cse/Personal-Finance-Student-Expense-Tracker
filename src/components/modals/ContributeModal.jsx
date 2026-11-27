import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getCurrencySymbol } from '../../utils/formatters';

const QUICK_AMOUNTS = [500, 1000, 2000, 5000];

export default function ContributeModal() {
  const {
    preferences,
    contributeGoal,
    setContributeGoal,
    contributeToGoal,
  } = useFinance();

  const currencySymbol = getCurrencySymbol(preferences.currency);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!contributeGoal) return;
    setAmount('');
    setError('');
  }, [contributeGoal]);

  const handleClose = () => {
    setContributeGoal(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const numeric = Number(amount);
    if (!amount || Number.isNaN(numeric) || numeric <= 0) {
      setError('Please enter a valid deposit amount greater than 0');
      return;
    }

    contributeToGoal(contributeGoal.id, numeric);
    handleClose();
  };

  return (
    <Modal
      isOpen={Boolean(contributeGoal)}
      onClose={handleClose}
      title={contributeGoal ? `Add Funds · ${contributeGoal.name}` : 'Add Funds'}
      subtitle="Boost your savings goal progress"
      maxWidth={430}
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="contribute-goal-form">
            Add Contribution
          </Button>
        </>
      }
    >
      {contributeGoal && (
        <form
          id="contribute-goal-form"
          className="modal-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-group">
            <label htmlFor="contribute-amount" className="form-label">
              Deposit amount
            </label>
            <div className="currency-input-wrap">
              <span className="currency-prefix" aria-hidden="true">
                {currencySymbol}
              </span>
              <input
                id="contribute-amount"
                type="number"
                min="1"
                step="any"
                className={`form-input ${error ? 'form-input-error' : ''}`}
                placeholder="0.00"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  if (error) setError('');
                }}
              />
            </div>
            {error && <span className="form-error-text">{error}</span>}
          </div>

          <div className="form-group">
            <span className="form-label">Quick add</span>
            <div className="chip-group">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`chip-btn ${Number(amount) === preset ? 'active' : ''}`}
                  onClick={() => {
                    setAmount(String(preset));
                    if (error) setError('');
                  }}
                >
                  +{formatCurrency(preset, { currency: preferences.currency })}
                </button>
              ))}
            </div>
          </div>

          <p className="text-caption text-secondary">
            Saved so far:{' '}
            <strong>
              {formatCurrency(contributeGoal.saved, { currency: preferences.currency })}
            </strong>{' '}
            of{' '}
            <strong>
              {formatCurrency(contributeGoal.target, { currency: preferences.currency })}
            </strong>
            .
          </p>
        </form>
      )}
    </Modal>
  );
}