import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Sidebar from './Sidebar';
import { useFinance } from '../../context/FinanceContext';

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toastMessage } = useFinance();

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="app-main">
        <div className="app-container">
          <Outlet
            context={{
              openMobileMenu: () => setMobileMenuOpen(true),
            }}
          />
        </div>
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: '12px',
            backgroundColor: 'var(--brand-primary)',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 500,
            boxShadow: 'var(--shadow-modal)',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}