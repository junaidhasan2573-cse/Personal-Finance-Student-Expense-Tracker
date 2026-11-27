import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useFinance } from '../../context/FinanceContext';
import { getCurrencySymbol } from '../../utils/formatters';

const GOAL_TYPES = ['Laptop', 'Tuition', 'Emergency', 'Phone', 'Custom'];

const INITIAL_ERRORS = {
  name: '',
  target: '',
  targetDate: '',
  saved: '',
};

export default function CreateGoalModal() {
  const {
    preferences,
    createGoalModalOpen,
    setCreateGoalModalOpen,
    addSavingsGoal,
  } = useFinance();

  const currencySymbol = getCurrencySymbol(preferences.currency);

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [goalType, setGoalType] = useState('Laptop');
  const [targetDate, setTargetDate] = useState('2027-07-31');
  const [initialDeposit, setInitialDeposit] = useState('');
  const [errors, setErrors] = useState(INITIAL_ERRORS);

  useEffect(() => {
    if (!createGoalModalOpen) return;
    setName('');
    setTarget('');
    setGoalType('Laptop');
    setTargetDate('2027-07-31');
    setInitialDeposit('');
    setErrors(INITIAL_ERRORS);
  }, [createGoalModalOpen]);

  const handleClose = () => {
    setCreateGoalModalOpen(false);
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = { ...INITIAL_ERRORS };
    let valid = true;

    if (!name.trim()) {
      nextErrors.name = 'Please enter a goal name';
      valid = false;
    }

    const numericTarget = Number(target);
    if (!target || Number.isNaN(numericTarget) || numericTarget <= 0) {
      nextErrors.target = 'Please enter a valid target amount greater than 0';
      valid = false;
    }

    if (!targetDate) {
      nextErrors.targetDate = 'Please select a target date';
      valid = false;
    }

    if (initialDeposit !== '') {
      const numericDeposit = Number(initialDeposit);
      if (Number.isNaN(numericDeposit) || numericDeposit < 0) {
        nextErrors.saved = 'Initial deposit cannot be negative';
        valid = false;
      }
    }

    setErrors(nextErrors);
    return valid;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    addSavingsGoal({
      name: name.trim(),
      type: goalType,
      target: Number(target),
      saved: initialDeposit === '' ? 0 : Number(initialDeposit),
      targetDate,
    });

    handleClose();
  };

  return (
    <Modal
      isOpen={createGoalModalOpen}
      onClose={handleClose}
      title="Create Savings Goal"
      subtitle="Set a target and track your progress"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="create-goal-form">
            Create Goal
          </Button>
        </>
      }
    >
      <form
        id="create-goal-form"
        className="modal-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="goal-name" className="form-label">
            Goal name
          </label>
          <input
            id="goal-name"
            type="text"
            className={`form-input ${errors.name ? 'form-input-error' : ''}`}
            placeholder="e.g. Buy a Laptop"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError('name');
            }}
          />
          {errors.name && <span className="form-error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="goal-target" className="form-label">
            Target amount
          </label>
          <div className="currency-input-wrap">
            <span className="currency-prefix" aria-hidden="true">
              {currencySymbol}
            </span>
            <input
              id="goal-target"
              type="number"
              min="1"
              step="any"
              className={`form-input ${errors.target ? 'form-input-error' : ''}`}
              placeholder="0.00"
              value={target}
              onChange={(event) => {
                setTarget(event.target.value);
                clearError('target');
              }}
            />
          </div>
          {errors.target && <span className="form-error-text">{errors.target}</span>}
        </div>

        <div className="form-group">
          <span className="form-label">Goal type</span>
          <div className="chip-group" role="group" aria-label="Goal type">
            {GOAL_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`chip-btn ${goalType === type ? 'active' : ''}`}
                onClick={() => setGoalType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="goal-target-date" className="form-label">
              Target date
            </label>
            <input
              id="goal-target-date"
              type="date"
              className={`form-input ${errors.targetDate ? 'form-input-error' : ''}`}
              value={targetDate}
              onChange={(event) => {
                setTargetDate(event.target.value);
                clearError('targetDate');
              }}
            />
            {errors.targetDate && (
              <span className="form-error-text">{errors.targetDate}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="goal-initial-deposit" className="form-label">
              Initial deposit
            </label>
            <div className="currency-input-wrap">
              <span className="currency-prefix" aria-hidden="true">
                {currencySymbol}
              </span>
              <input
                id="goal-initial-deposit"
                type="number"
                min="0"
                step="any"
                className={`form-input ${errors.saved ? 'form-input-error' : ''}`}
                placeholder="0.00"
                value={initialDeposit}
                onChange={(event) => {
                  setInitialDeposit(event.target.value);
                  clearError('saved');
                }}
              />
            </div>
            {errors.saved && <span className="form-error-text">{errors.saved}</span>}
          </div>
        </div>
      </form>
    </Modal>
  );
}