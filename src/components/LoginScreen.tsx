import React, { useState, useEffect } from 'react';
import {
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  Sun,
  Moon,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Ship,
  Mic,
  Landmark,
} from 'lucide-react';
import { api, RateLimitError } from '../services/api';
import type { User } from '../types';
import './LoginScreen.css';

interface LoginScreenProps {
  onSuccess: (user: User, message: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSuccess,
  theme,
  onToggleTheme,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Warm up the backend & Neon DB as soon as the login page loads
  useEffect(() => {
    api.warmup();
  }, []);

  // Show a gentle "waking up" notice if the request takes more than 2.5s (free-tier cold start)
  useEffect(() => {
    let timer: any;
    if (isLoading) {
      timer = setTimeout(() => {
        setIsWakingUp(true);
      }, 2500);
    } else {
      setIsWakingUp(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading]);

  // Rate Limiting countdown
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number>(0);

  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    const interval = setInterval(() => {
      setRateLimitSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const inputIdentifier = mobileNumber.trim();
    if (!inputIdentifier) {
      setError(
        mode === 'login'
          ? 'Please enter your mobile number or username.'
          : 'Please enter your 10-digit mobile number.'
      );
      return;
    }

    if (mode === 'register') {
      const cleanMobile = inputIdentifier.replace(/\D/g, '');
      if (cleanMobile.length !== 10) {
        setError('Please enter a valid 10-digit Indian mobile number for registration.');
        return;
      }
    } else {
      const isDigitsOnly = /^\d+$/.test(inputIdentifier);
      if (isDigitsOnly && inputIdentifier.length !== 10) {
        setError('Please enter a valid 10-digit mobile number or username.');
        return;
      }
      if (!isDigitsOnly && inputIdentifier.length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register' && (!fullName.trim() || fullName.trim().length < 2)) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }

    if (mode === 'forgot') {
      if (password !== confirmPassword) {
        setError('New password and confirm password do not match.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (mode === 'login') {
        const auth = await api.login({
          mobileNumber: inputIdentifier,
          password,
        });
        onSuccess(auth.user, `Welcome back, ${auth.user.fullName}!`);
      } else if (mode === 'register') {
        const cleanMobile = inputIdentifier.replace(/\D/g, '');
        const auth = await api.register({
          fullName: fullName.trim(),
          mobileNumber: cleanMobile,
          password,
        });
        onSuccess(auth.user, `Welcome to Vessel, ${auth.user.fullName}! Account created.`);
      } else if (mode === 'forgot') {
        const res = await api.forgotPassword({
          mobileNumber: inputIdentifier,
          newPassword: password,
        });
        setSuccessMessage(res.message || 'Password reset successfully! Please sign in with your new password.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      if (err instanceof RateLimitError || err.statusCode === 429) {
        setRateLimitSeconds(err.retryAfterSeconds || 60);
        setError(
          `Rate limit triggered! Please wait ${err.retryAfterSeconds || 60} seconds before retrying.`
        );
      } else {
        setError(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-screen-wrapper">
      {/* Background ambient lighting orbs */}
      <div className="login-ambient-orb orb-primary" />
      <div className="login-ambient-orb orb-accent" />

      {/* Top Bar with Brand & Theme Switcher */}
      <header className="login-top-bar">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Ship size={18} strokeWidth={2.2} />
          </div>
          <div className="login-brand-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="login-brand-name">Vessel</span>
              <span className="login-brand-pro">PRO</span>
            </div>
            <span className="login-brand-tag">Wealth &amp; Cashflow OS</span>
          </div>
        </div>

        <button
          className="login-theme-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </header>

      {/* Main Dual-Panel Container */}
      <main className="login-content-container">
        <div className="login-split-layout">
          {/* Left: Executive Fintech Showcase Panel (Desktop) */}
          <section className="login-showcase-panel">
            <div className="showcase-badge">
              <Sparkles size={13} className="sparkle-icon" />
              <span>Executive Finance Intelligence</span>
            </div>

            <h1 className="showcase-headline">
              Command Your Cashflow, <br />
              <span className="showcase-gradient-text">Track Every Rupee.</span>
            </h1>

            <p className="showcase-subtext">
              Real-time expense ledger, monthly budget precision, EMI &amp; commitment tracking, and hands-free Voice MCP control.
            </p>

            {/* Sleek Interactive Bento Preview */}
            <div className="showcase-bento-stage">
              <div className="showcase-preview-card">
                <div className="preview-card-top">
                  <div>
                    <span className="preview-kicker">MONTHLY CASHFLOW</span>
                    <div className="preview-metric-row">
                      <span className="preview-amount tabular-nums">₹29,974</span>
                      <span className="preview-delta">
                        <ArrowUpRight size={12} /> +12.4%
                      </span>
                    </div>
                  </div>
                  <span className="preview-status-chip">
                    <span className="preview-status-dot" /> Live Ledger
                  </span>
                </div>

                {/* Precision SVG Cashflow Curve */}
                <svg
                  className="preview-sparkline"
                  viewBox="0 0 360 76"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M0 58 C 42 52, 68 32, 108 38 C 148 44, 174 18, 216 24 C 258 30, 294 10, 360 14 L 360 76 L 0 76 Z"
                    fill="url(#loginSparkFill)"
                  />
                  <path
                    d="M0 58 C 42 52, 68 32, 108 38 C 148 44, 174 18, 216 24 C 258 30, 294 10, 360 14"
                    stroke="url(#loginSparkStroke)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="356" cy="14" r="4" fill="#10b981" />
                  <defs>
                    <linearGradient id="loginSparkFill" x1="180" y1="10" x2="180" y2="76" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#10b981" stopOpacity="0.24" />
                      <stop offset="1" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="loginSparkStroke" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#6366f1" />
                      <stop offset="0.55" stopColor="#10b981" />
                      <stop offset="1" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                </svg>

                <div className="preview-mini-grid">
                  <div className="preview-mini-tile">
                    <div className="preview-mini-icon icon-green">
                      <ShieldCheck size={14} />
                    </div>
                    <div>
                      <span className="preview-mini-label">Budget Control</span>
                      <span className="preview-mini-val">95% On Track</span>
                    </div>
                  </div>
                  <div className="preview-mini-tile">
                    <div className="preview-mini-icon icon-indigo">
                      <Landmark size={14} />
                    </div>
                    <div>
                      <span className="preview-mini-label">EMIs &amp; Dues</span>
                      <span className="preview-mini-val">Auto-Tracked</span>
                    </div>
                  </div>
                  <div className="preview-mini-tile">
                    <div className="preview-mini-icon icon-amber">
                      <Mic size={14} />
                    </div>
                    <div>
                      <span className="preview-mini-label">Voice MCP</span>
                      <span className="preview-mini-val">Hands-Free</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom feature highlights */}
            <div className="showcase-features-row">
              <div className="showcase-feature-item">
                <div className="feature-dot dot-emerald" />
                <span>Real-Time Ledger</span>
              </div>
              <div className="showcase-feature-item">
                <div className="feature-dot dot-violet" />
                <span>EMI &amp; Dues Tracker</span>
              </div>
              <div className="showcase-feature-item">
                <div className="feature-dot dot-sky" />
                <span>Voice &amp; PDF Reports</span>
              </div>
            </div>
          </section>

          {/* Right: Portrait Executive Authentication Card */}
          <div className="login-form-column">
            <div className="login-card">
              <div>
                <div className="login-card-header">
                  <div className="login-card-brand-header">
                    <div className="login-card-badge-icon">
                      <Ship size={20} strokeWidth={2.2} />
                    </div>
                    <div className="login-card-badge-meta">
                      <span className="login-card-title-text">VESSEL</span>
                      <span className="login-card-subtitle-text">PERSONAL FINANCE OS</span>
                    </div>
                  </div>

                  <div className="login-card-status-pill">
                    <div className="card-status-dot-wrap">
                      <span className="card-status-dot" />
                      <span className="card-status-text">
                        {mode === 'login' ? 'SECURE PORTAL' : mode === 'register' ? 'CREATE ACCOUNT' : 'RESET PASSWORD'}
                      </span>
                    </div>
                    <span className="card-status-tag">TLS</span>
                  </div>
                </div>

              {/* Back to Sign In button when in forgot/reset password mode */}
              {mode === 'forgot' && (
                <div style={{ marginBottom: '14px' }}>
                  <button
                    type="button"
                    className="back-to-login-btn"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                  >
                    <ArrowLeft size={16} /> Back to Sign In
                  </button>
                </div>
              )}

          {/* Rate Limit Alert */}
          {rateLimitSeconds > 0 && (
            <div className="login-alert-banner alert-warning">
              <Clock size={18} className="alert-icon pulse" />
              <div>
                <strong>Rate Limit Active</strong>
                <p>Too many requests. Cooldown: {rateLimitSeconds}s remaining.</p>
              </div>
            </div>
          )}

          {/* Success Banner */}
          {successMessage && !error && rateLimitSeconds === 0 && (
            <div className="login-alert-banner alert-success">
              <CheckCircle2 size={18} className="alert-icon text-success" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && rateLimitSeconds === 0 && (
            <div className="login-alert-banner alert-error">
              <AlertCircle size={18} className="alert-icon" />
              <span>{error}</span>
            </div>
          )}

          {/* Auth Form */}
          <form className="login-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" htmlFor="loginFullName">
                  Full Name *
                </label>
                <div className="input-with-icon">
                  <UserIcon size={18} className="input-icon-left" />
                  <input
                    id="loginFullName"
                    type="text"
                    className="form-control with-left-icon"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={mode === 'register'}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="loginMobileNumber">
                {mode === 'register' ? 'Mobile Number *' : 'Mobile Number or Username *'}
              </label>
              <div className="input-with-icon">
                {mode === 'register' ? (
                  <>
                    <span className="mobile-prefix-tag">+91</span>
                    <input
                      id="loginMobileNumber"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      className="form-control with-prefix"
                      placeholder="9876543210"
                      value={mobileNumber}
                      onChange={(e) =>
                        setMobileNumber(e.target.value.replace(/\D/g, ''))
                      }
                      required
                      autoComplete="tel-national"
                    />
                  </>
                ) : (
                  <>
                    <UserIcon size={18} className="input-icon-left" />
                    <input
                      id="loginMobileNumber"
                      type="text"
                      className="form-control with-left-icon"
                      placeholder="Mobile number or username"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      required
                      autoComplete="username"
                    />
                  </>
                )}
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="form-label" htmlFor="loginPassword" style={{ margin: 0 }}>
                  {mode === 'forgot' ? 'New Password *' : 'Password *'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="forgot-password-link"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon-left" />
                <input
                  id="loginPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control with-left-icon with-right-icon"
                  placeholder={mode === 'forgot' ? 'Enter new password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mode === 'forgot' && (
              <div className="form-group">
                <label className="form-label" htmlFor="loginConfirmPassword">
                  Confirm New Password *
                </label>
                <div className="input-with-icon">
                  <KeyRound size={18} className="input-icon-left" />
                  <input
                    id="loginConfirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="form-control with-left-icon with-right-icon"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={isLoading || rateLimitSeconds > 0}
            >
              {isLoading ? (
                <div className="btn-spinner" />
              ) : (
                <>
                  <span>
                    {mode === 'login'
                      ? 'Sign In'
                      : mode === 'register'
                      ? 'Create Account'
                      : 'Reset Password'}
                  </span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            {isWakingUp && (
              <p
                style={{
                  marginTop: '0.9rem',
                  fontSize: '0.85rem',
                  color: '#f59e0b',
                  textAlign: 'center',
                  background: 'rgba(245, 158, 11, 0.1)',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(245, 158, 11, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <span>⚡ Cloud server is waking up from idle... Please hold on a few seconds!</span>
              </p>
            )}
            {/* Bottom Switcher: Create New Account Anchor Tag */}
            <div className="login-footer-links">
              {mode === 'login' ? (
                <p className="login-switch-text">
                  Don't have an account?{' '}
                  <a
                    href="#register"
                    className="login-anchor-link"
                    onClick={(e) => {
                      e.preventDefault();
                      setMode('register');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                  >
                    Create New Account
                  </a>
                </p>
              ) : mode === 'register' ? (
                <p className="login-switch-text">
                  Already have an account?{' '}
                  <a
                    href="#login"
                    className="login-anchor-link"
                    onClick={(e) => {
                      e.preventDefault();
                      setMode('login');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                  >
                    Sign In
                  </a>
                </p>
              ) : (
                <p className="login-switch-text">
                  Remember your password?{' '}
                  <a
                    href="#login"
                    className="login-anchor-link"
                    onClick={(e) => {
                      e.preventDefault();
                      setMode('login');
                      setError(null);
                      setSuccessMessage(null);
                    }}
                  >
                    Back to Sign In
                  </a>
                </p>
              )}
            </div>
          </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
