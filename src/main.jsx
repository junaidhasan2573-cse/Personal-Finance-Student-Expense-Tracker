import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/components.css';
import './styles/dashboard.css';
import './styles/transactions.css';
import './styles/budget.css';
import './styles/analytics.css';
import './styles/savings.css';
import './styles/settings-login.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);