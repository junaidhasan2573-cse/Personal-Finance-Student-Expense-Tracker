import { Link, NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  ArrowLeftRight,
  Wallet,
  BarChart2,
  Target,
  Settings,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { getInitials } from '../../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/savings', label: 'Savings', icon: Target },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { profile } = useFinance();
  const initials = getInitials(profile.fullName);

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <Link to="/" className="sidebar-brand" onClick={onClose}>
          <div className="brand-mark" aria-hidden="true">
            ৳
          </div>
          <div className="brand-text">
            Personal Finance &amp;
            <br />
            Student Expense
            <br />
            Tracker
          </div>
        </Link>

        <div className="sidebar-section-label">MENU</div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <Link
          to="/settings"
          className="sidebar-profile"
          onClick={onClose}
          title="Open Settings & Profile"
        >
          <div className="avatar-circle" aria-hidden="true">
            {profile.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt=""
                className="avatar-img"
              />
            ) : (
              initials
            )}
          </div>
          <div className="sidebar-profile-info">
            <div className="sidebar-profile-name">{profile.fullName}</div>
            <div className="sidebar-profile-sub">{profile.academicLine}</div>
          </div>
        </Link>
      </aside>
    </>
  );
}