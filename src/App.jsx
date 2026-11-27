import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import AppLayout from './components/layout/AppLayout';
import TransactionModal from './components/modals/TransactionModal';
import CreateGoalModal from './components/modals/CreateGoalModal';
import ContributeModal from './components/modals/ContributeModal';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';
import Analytics from './pages/Analytics';
import Savings from './pages/Savings';
import Settings from './pages/Settings';
import Login from './pages/Login';

function ProtectedLayout() {
  const { isAuthenticated } = useFinance();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <AppLayout />;
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/budgets" element={<Budget />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <TransactionModal />
      <CreateGoalModal />
      <ContributeModal />
    </>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </FinanceProvider>
  );
}