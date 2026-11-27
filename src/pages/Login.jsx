import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import Button from '../components/common/Button';

export default function Login() {
  const navigate = useNavigate();
  const { profile, login, updateProfile } = useFinance();

  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(profile.email || 'junaid.hasan@diu.edu.bd');
  const [password, setPassword] = useState('pennywise123');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (isSignUpMode && !fullName.trim()) {
      setError('Please enter your full name to create an account');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password || password.length < 4) {
      setError('Please enter your password');
      return;
    }

    if (isSignUpMode && fullName.trim()) {
      updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
      });
    }

    login(email.trim(), rememberMe);
    navigate('/');
  };

  const handleGoogleLogin = () => {
    login(email.trim() || 'junaid.hasan@diu.edu.bd', rememberMe);
    navigate('/');
  };

  const handleForgotPassword = () => {
    setError('');
    setNotice(
      'Demo mode: any email and password (4+ characters) will sign you right back into your dashboard.'
    );
  };

  return (
    <div className="login-page">
      {/* Left Brand Panel */}
      <section className="login-brand-panel" aria-label="Pennywise overview">
        <div className="login-brand-content">
          <div className="login-brand-header">
            <div className="brand-mark brand-mark-white" aria-hidden="true">
              ৳
            </div>
            <div className="login-brand-title">
              Personal Finance &amp;
              <br />
              Student Expense Tracker
            </div>
          </div>

          <h1 className="login-hero-heading">
            Every taka,
            <br />
            under control.
          </h1>

          <p className="login-hero-copy">
            Track spending, stay inside your budget and save for what matters — built
            for students.
          </p>

          <ul className="login-feature-list">
            <li className="login-feature-item">
              <span className="login-feature-dot" aria-hidden="true" />
              <span>Monthly budgets with live alerts</span>
            </li>
            <li className="login-feature-item">
              <span className="login-feature-dot" aria-hidden="true" />
              <span>Clear income vs expense reports</span>
            </li>
            <li className="login-feature-item">
              <span className="login-feature-dot" aria-hidden="true" />
              <span>Savings goals for laptop, tuition and more</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Right Form Panel */}
      <main className="login-form-panel">
        <div className="login-form-box">
          <h2 className="login-heading">
            {isSignUpMode ? 'Create an account' : 'Welcome back'}
          </h2>
          <p className="login-subheading">
            {isSignUpMode
              ? 'Start tracking your student finances in seconds'
              : 'Log in to continue to your dashboard'}
          </p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {isSignUpMode && (
              <div className="form-group">
                <label htmlFor="login-fullname" className="form-label">
                  Full name
                </label>
                <input
                  id="login-fullname"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Junaid Hasan"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${error && !email.includes('@') ? 'form-input-error' : ''}`}
                placeholder="junaid.hasan@diu.edu.bd"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                placeholder="••••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {!isSignUpMode && (
              <div className="login-meta-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="text-link"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && <span className="form-error-text">{error}</span>}
            {notice && <div className="login-inline-notice">{notice}</div>}

            <div className="login-actions">
              <Button variant="primary" size="lg" fullWidth type="submit">
                {isSignUpMode ? 'Create account' : 'Log in'}
              </Button>

              <Button
                variant="outline"
                size="lg"
                fullWidth
                type="button"
                onClick={handleGoogleLogin}
              >
                Continue with Google
              </Button>
            </div>
          </form>

          <p className="login-footer-text">
            {isSignUpMode ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setIsSignUpMode(false);
                    setError('');
                    setNotice('');
                  }}
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                New to Personal Finance &amp; Student Expense Tracker?{' '}
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setIsSignUpMode(true);
                    setError('');
                    setNotice('');
                  }}
                >
                  Create an account
                </button>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}