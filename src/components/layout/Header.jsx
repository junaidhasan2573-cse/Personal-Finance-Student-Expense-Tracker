import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { Bell, Menu, Plus, Search } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getInitials } from '../../utils/formatters';
import Button from '../common/Button';

export default function Header({
  title,
  subtitle,
  showSearch = false,
  searchPlaceholder = 'Search transactions, budgets...',
  searchValue,
  onSearchChange,
  ctaLabel = 'Add Transaction',
  onCtaClick,
}) {
  const outletContext = useOutletContext() || {};
  const navigate = useNavigate();
  const {
    profile,
    preferences,
    analytics,
    globalSearch,
    setGlobalSearch,
    openAddTransactionModal,
  } = useFinance();

  const [notifOpen, setNotifOpen] = useState(false);
  const [hasReadNotifs, setHasReadNotifs] = useState(false);
  const notifRef = useRef(null);

  const initials = getInitials(profile.fullName);
  const effectiveSearch = searchValue !== undefined ? searchValue : globalSearch;

  useEffect(() => {
    if (!notifOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  const handleSearchInput = (event) => {
    const nextValue = event.target.value;
    if (onSearchChange) {
      onSearchChange(nextValue);
    } else {
      setGlobalSearch(nextValue);
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter' && !onSearchChange && effectiveSearch.trim()) {
      navigate('/transactions');
    }
  };

  const handlePrimaryCta = () => {
    if (onCtaClick) {
      onCtaClick();
    } else {
      openAddTransactionModal('default');
    }
  };

  const getDotColor = (tone) => {
    if (tone === 'error') return 'var(--status-error)';
    if (tone === 'warning') return 'var(--status-warning)';
    return 'var(--status-success)';
  };

  return (
    <header className="page-header">
      <div className="page-header-left">
        {outletContext.openMobileMenu && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={outletContext.openMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
        )}

        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="page-header-right" ref={notifRef}>
        {showSearch && (
          <div className="header-search">
            <Search size={16} className="header-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="header-search-input"
              placeholder={searchPlaceholder}
              value={effectiveSearch}
              onChange={handleSearchInput}
              onKeyDown={handleSearchKeyDown}
              aria-label={searchPlaceholder}
            />
          </div>
        )}

        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setNotifOpen((prev) => !prev);
            setHasReadNotifs(true);
          }}
          aria-label="Notifications"
          aria-expanded={notifOpen}
        >
          <Bell size={18} strokeWidth={1.9} />
          {!hasReadNotifs && analytics.notificationsList.length > 0 && (
            <span className="notification-dot" aria-hidden="true" />
          )}
        </button>

        {notifOpen && (
          <div className="notification-popover" role="region" aria-label="Notifications">
            <div className="notification-popover-header">
              <strong style={{ fontSize: '14px' }}>Notifications</strong>
              <span className="text-caption text-secondary">
                {analytics.notificationsList.length} updates
              </span>
            </div>

            {analytics.notificationsList.map((item) => {
              const formattedDetail = item.detail.replace(
                /Exceeded by (\d+)/,
                (_, num) =>
                  `Exceeded by ${formatCurrency(Number(num), {
                    currency: preferences.currency,
                  })}`
              );
              return (
                <div key={item.id} className="notification-item">
                  <span
                    className="notification-item-dot"
                    style={{ backgroundColor: getDotColor(item.tone) }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div className="text-caption text-secondary">{formattedDetail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Button variant="primary" onClick={handlePrimaryCta}>
          <Plus size={16} strokeWidth={2.2} />
          <span>{ctaLabel}</span>
        </Button>

        <Link
          to="/settings"
          className="avatar-circle"
          title={`${profile.fullName} — Settings`}
          aria-label="Open profile settings"
        >
          {profile.avatarDataUrl ? (
            <img
              src={profile.avatarDataUrl}
              alt={profile.fullName}
              className="avatar-img"
            />
          ) : (
            initials
          )}
        </Link>
      </div>
    </header>
  );
}