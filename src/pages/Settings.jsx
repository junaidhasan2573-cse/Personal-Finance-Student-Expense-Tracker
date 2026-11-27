import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import Header from '../components/layout/Header';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { CURRENCY_MAP, getInitials } from '../utils/formatters';

const ANCHOR_ITEMS = [
  { id: 'personal', label: 'Personal information' },
  { id: 'account', label: 'Account & currency' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Security' },
  { id: 'privacy', label: 'Privacy' },
];

const NOTIFICATION_ROWS = [
  {
    key: 'budgetAlerts',
    title: 'Budget alerts',
    desc: 'When a category reaches 85% of its limit',
  },
  {
    key: 'weeklySummary',
    title: 'Weekly summary',
    desc: 'Spending recap every Sunday evening',
  },
  {
    key: 'billReminders',
    title: 'Bill reminders',
    desc: 'Internet and recharge due dates',
  },
  {
    key: 'savingsMilestones',
    title: 'Savings milestones',
    desc: 'When a goal passes 25%, 50% and 75%',
  },
  {
    key: 'productUpdates',
    title: 'Product updates',
    desc: 'News about new app features',
  },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle-switch ${checked ? 'checked' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-thumb" />
    </button>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const {
    profile,
    preferences,
    updateProfile,
    updatePreferences,
    resetDemoData,
    logout,
    showToast,
  } = useFinance();

  const fileInputRef = useRef(null);
  const [activeSection, setActiveSection] = useState('personal');

  // Local editable form state synced to profile
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [department, setDepartment] = useState(profile.department);
  const [formErrors, setFormErrors] = useState({ fullName: '', email: '' });

  // Supporting modals
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName);
    setEmail(profile.email);
    setPhone(profile.phone);
    setDepartment(profile.department);
  }, [profile]);

  const initials = getInitials(fullName || profile.fullName);

  const handleAnchorClick = (sectionId) => {
    setActiveSection(sectionId);
    const targetId = sectionId === 'privacy' ? 'security' : sectionId;
    const element = document.getElementById(`settings-${targetId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveChanges = () => {
    const errors = { fullName: '', email: '' };
    let valid = true;

    if (!fullName.trim()) {
      errors.fullName = 'Full name is required';
      valid = false;
    }
    if (!email.trim() || !email.includes('@')) {
      errors.email = 'Please enter a valid email address';
      valid = false;
    }

    setFormErrors(errors);
    if (!valid) {
      showToast('Please fix the highlighted fields');
      return;
    }

    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department: department.trim(),
    });
    showToast('Settings & profile saved');
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarDataUrl: reader.result });
        showToast('Profile photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleNotification = (key, nextVal) => {
    updatePreferences({
      notifications: {
        ...preferences.notifications,
        [key]: nextVal,
      },
    });
  };

  const handleToggleSecurity = (key, nextVal) => {
    updatePreferences({
      security: {
        ...preferences.security,
        [key]: nextVal,
      },
    });
    if (key === 'hideBalances') {
      showToast(nextVal ? 'Balances hidden across the app' : 'Balances visible');
    }
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();
    if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
      setPasswordError('Please fill in all password fields');
      return;
    }
    if (passwordForm.next.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordError('New passwords do not match');
      return;
    }

    updateProfile({ passwordLastChanged: 'just now' });
    setPasswordModalOpen(false);
    setPasswordForm({ current: '', next: '', confirm: '' });
    setPasswordError('');
    showToast('Password updated');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetDemoData();
    setDeleteModalOpen(false);
  };

  const handleDeleteAndLogout = () => {
    localStorage.clear();
    resetDemoData();
    setDeleteModalOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      <Header
        title="Settings & Profile"
        subtitle="Manage your profile, preferences and security"
        showSearch={false}
        ctaLabel="Save Changes"
        onCtaClick={handleSaveChanges}
      />

      <div className="settings-layout">
        {/* Left Column: Profile Summary Card + Vertical Anchor Navigation */}
        <aside className="settings-left-rail" aria-label="Settings navigation">
          <section className="card settings-profile-card">
            {profile.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt={profile.fullName}
                className="settings-avatar-img"
              />
            ) : (
              <div className="avatar-circle avatar-circle-lg" aria-hidden="true">
                {initials}
              </div>
            )}

            <div>
              <div className="settings-profile-name">{fullName || profile.fullName}</div>
              <div className="settings-profile-email">{email || profile.email}</div>
            </div>

            <span className="settings-plan-badge">{profile.planLabel}</span>

            <div className="settings-photo-actions">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoUpload}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Change photo
              </Button>
              {profile.avatarDataUrl && (
                <button
                  type="button"
                  className="text-caption text-secondary"
                  onClick={() => {
                    updateProfile({ avatarDataUrl: '' });
                    showToast('Reverted to initials avatar');
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>
          </section>

          <nav className="card settings-nav-card" aria-label="Settings sections">
            {ANCHOR_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`settings-nav-btn ${
                  activeSection === item.id ? 'active' : ''
                }`}
                onClick={() => handleAnchorClick(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Right Column: Personal Info, Account & Preferences, Notifications & Security */}
        <div className="settings-right-col">
          {/* Personal Information Card */}
          <section
            id="settings-personal"
            className="card"
            aria-labelledby="settings-personal-title"
          >
            <div className="settings-section-header">
              <h2 id="settings-personal-title" className="card-title">
                Personal information
              </h2>
              <p className="card-subtitle">
                Used on reports and shared only with you
              </p>
            </div>

            <div className="settings-form-grid">
              <div className="form-group">
                <label htmlFor="settings-fullname" className="form-label">
                  Full name
                </label>
                <input
                  id="settings-fullname"
                  type="text"
                  className={`form-input ${
                    formErrors.fullName ? 'form-input-error' : ''
                  }`}
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    if (formErrors.fullName) {
                      setFormErrors((prev) => ({ ...prev, fullName: '' }));
                    }
                  }}
                />
                {formErrors.fullName && (
                  <span className="form-error-text">{formErrors.fullName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="settings-email" className="form-label">
                  Email address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  className={`form-input ${
                    formErrors.email ? 'form-input-error' : ''
                  }`}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (formErrors.email) {
                      setFormErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                />
                {formErrors.email && (
                  <span className="form-error-text">{formErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="settings-phone" className="form-label">
                  Phone
                </label>
                <input
                  id="settings-phone"
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="settings-department" className="form-label">
                  University &amp; department
                </label>
                <input
                  id="settings-department"
                  type="text"
                  className="form-input"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Account & Preferences Card */}
          <section
            id="settings-account"
            className="card"
            aria-labelledby="settings-account-title"
          >
            <div className="settings-section-header">
              <h2 id="settings-account-title" className="card-title">
                Account &amp; preferences
              </h2>
              <p className="card-subtitle">Currency, language and appearance</p>
            </div>

            <div className="settings-prefs-grid">
              <div className="form-group">
                <label htmlFor="settings-currency" className="form-label">
                  Currency
                </label>
                <select
                  id="settings-currency"
                  className="form-select"
                  value={preferences.currency}
                  onChange={(event) => {
                    updatePreferences({ currency: event.target.value });
                    showToast(`Currency switched to ${event.target.value}`);
                  }}
                >
                  {Object.values(CURRENCY_MAP).map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="settings-language" className="form-label">
                  Language
                </label>
                <select
                  id="settings-language"
                  className="form-select"
                  value={preferences.language}
                  onChange={(event) => {
                    updatePreferences({ language: event.target.value });
                    showToast(`Language set to ${event.target.value}`);
                  }}
                >
                  <option value="English">English</option>
                  <option value="Bengali (বাংলা)">Bengali (বাংলা)</option>
                </select>
              </div>

              <div className="form-group settings-theme-group">
                <span className="form-label">Theme</span>
                <div className="theme-pill-group" role="group" aria-label="Theme">
                  {THEME_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`theme-pill-btn ${
                        preferences.theme === opt.value ? 'active' : ''
                      }`}
                      onClick={() => updatePreferences({ theme: opt.value })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Bottom 2-Column Split: Notifications + Security & Privacy */}
          <div className="settings-bottom-grid">
            <section
              id="settings-notifications"
              className="card"
              aria-labelledby="settings-notifs-title"
            >
              <div className="settings-section-header">
                <h2 id="settings-notifs-title" className="card-title">
                  Notifications
                </h2>
                <p className="card-subtitle">Choose what the app tells you</p>
              </div>

              <div className="settings-list">
                {NOTIFICATION_ROWS.map((row) => (
                  <div key={row.key} className="settings-list-row">
                    <div>
                      <div className="settings-row-title">{row.title}</div>
                      <div className="settings-row-desc">{row.desc}</div>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(preferences.notifications[row.key])}
                      onChange={(val) => handleToggleNotification(row.key, val)}
                      label={row.title}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section
              id="settings-security"
              className="card"
              aria-labelledby="settings-security-title"
            >
              <div className="settings-section-header">
                <h2 id="settings-security-title" className="card-title">
                  Security &amp; privacy
                </h2>
                <p className="card-subtitle">Keep your money data protected</p>
              </div>

              <div className="settings-list">
                <div className="settings-list-row">
                  <div>
                    <div className="settings-row-title">Password</div>
                    <div className="settings-row-desc">
                      Last changed {profile.passwordLastChanged || '3 months ago'}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPasswordError('');
                      setPasswordModalOpen(true);
                    }}
                  >
                    Change
                  </Button>
                </div>

                <div className="settings-list-row">
                  <div>
                    <div className="settings-row-title">
                      Two-factor authentication
                    </div>
                    <div className="settings-row-desc">
                      Verify sign-ins with a one-time code
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={Boolean(preferences.security.twoFactorAuth)}
                    onChange={(val) => handleToggleSecurity('twoFactorAuth', val)}
                    label="Two-factor authentication"
                  />
                </div>

                <div className="settings-list-row">
                  <div>
                    <div className="settings-row-title">Hide balances</div>
                    <div className="settings-row-desc">
                      Mask amounts on the dashboard
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={Boolean(preferences.security.hideBalances)}
                    onChange={(val) => handleToggleSecurity('hideBalances', val)}
                    label="Hide balances"
                  />
                </div>

                <div className="settings-list-row">
                  <div>
                    <div className="settings-row-title">
                      Share anonymous usage data
                    </div>
                    <div className="settings-row-desc">
                      Helps improve the app, never includes amounts
                    </div>
                  </div>
                  <ToggleSwitch
                    checked={Boolean(preferences.security.shareUsageData)}
                    onChange={(val) => handleToggleSecurity('shareUsageData', val)}
                    label="Share anonymous usage data"
                  />
                </div>
              </div>

              <div className="settings-security-footer">
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Log out
                </Button>
                <button
                  type="button"
                  className="text-link-danger"
                  onClick={() => setDeleteModalOpen(true)}
                >
                  Delete account
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password"
        subtitle="Update your demo account password locally"
        maxWidth={420}
        footer={
          <>
            <Button variant="outline" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="change-password-form">
              Update Password
            </Button>
          </>
        }
      >
        <form
          id="change-password-form"
          className="modal-form"
          onSubmit={handlePasswordSubmit}
          noValidate
        >
          <div className="form-group">
            <label htmlFor="pwd-current" className="form-label">
              Current password
            </label>
            <input
              id="pwd-current"
              type="password"
              className="form-input"
              placeholder="Enter current password"
              value={passwordForm.current}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, current: event.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="pwd-new" className="form-label">
              New password
            </label>
            <input
              id="pwd-new"
              type="password"
              className="form-input"
              placeholder="Minimum 6 characters"
              value={passwordForm.next}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, next: event.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="pwd-confirm" className="form-label">
              Confirm new password
            </label>
            <input
              id="pwd-confirm"
              type="password"
              className="form-input"
              placeholder="Re-enter new password"
              value={passwordForm.confirm}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, confirm: event.target.value }))
              }
            />
          </div>

          {passwordError && <span className="form-error-text">{passwordError}</span>}
        </form>
      </Modal>

      {/* Delete Account / Reset Demo Data Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Reset or Delete Account"
        subtitle="Manage your locally stored Pennywise data"
        maxWidth={440}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={handleResetDemo}>
              Restore Demo Data
            </Button>
            <Button variant="danger" onClick={handleDeleteAndLogout}>
              Reset &amp; Log Out
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-secondary">
          Because Pennywise runs locally in your browser without a remote server, you
          can either restore the original November 2026 demo dataset or clear your
          saved changes and return to the Login screen.
        </p>
      </Modal>
    </>
  );
}