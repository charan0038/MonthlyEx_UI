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
  PiggyBank,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import DodgeField from './DodgeField';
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

  // Responsive mobile screen detection
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
            <img src="/logo-icon.png" alt="Vessel" className="login-brand-logo-img" />
          </div>
          <div className="login-brand-text">
            <span className="login-brand-name">Vessel</span>
            <span className="login-brand-tag">Expense Tracker</span>
          </div>
        </div>

        <button
          className="login-theme-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {/* Main Dual-Panel Container */}
      <main className="login-content-container">
        <div className="login-split-layout">
          {/* Left: Animated 3D Showcase Panel (Desktop) */}
          <section className="login-showcase-panel">
            <div className="showcase-badge">
              <Sparkles size={14} className="sparkle-icon" />
              <span>Smart Financial Intelligence</span>
            </div>

            <h2 className="showcase-headline">
              Master Your Money, <br />
              <span className="showcase-gradient-text">Grow Your Savings</span>
            </h2>

            <p className="showcase-subtext">
              Track daily expenses in real time, automate piggy-bank savings, and gain complete clarity over your monthly cash flow.
            </p>

            {/* 3D Visual Stage with dynamic floating elements */}
            <div className="showcase-stage">
              <div className="showcase-glow-backdrop" />

              <div className="showcase-image-frame">
                <img
                  src="/login-hero.png"
                  alt="Vessel Financial Intelligence"
                  className="showcase-3d-img"
                />
              </div>

              {/* Floating Stat Card 1: Monthly Income */}
              <div className="floating-stat-card card-salary">
                <div className="stat-icon-wrap icon-green">
                  <ArrowUpRight size={18} />
                </div>
                <div className="stat-text-wrap">
                  <span className="stat-label">Monthly Income</span>
                  <span className="stat-value text-green">+₹29,974 Inflow</span>
                </div>
              </div>

              {/* Floating Stat Card 2: PiggyBank Savings */}
              <div className="floating-stat-card card-savings">
                <div className="stat-icon-wrap icon-cyan">
                  <PiggyBank size={18} />
                </div>
                <div className="stat-text-wrap">
                  <span className="stat-label">PiggyBank Savings</span>
                  <span className="stat-value text-cyan">₹1,644 Saved</span>
                </div>
              </div>

              {/* Floating Stat Card 3: Budget Control */}
              <div className="floating-stat-card card-budget">
                <div className="stat-icon-wrap icon-purple">
                  <ShieldCheck size={18} />
                </div>
                <div className="stat-text-wrap">
                  <span className="stat-label">Budget Discipline</span>
                  <span className="stat-value text-purple">95% Controlled</span>
                </div>
              </div>

              {/* Floating ambient decorative currency tokens */}
              <div className="floating-token token-rupee-1">₹</div>
              <div className="floating-token token-rupee-2">₹</div>
            </div>

            {/* Bottom feature highlights */}
            <div className="showcase-features-row">
              <div className="showcase-feature-item">
                <div className="feature-dot dot-emerald" />
                <span>Real-Time Tracking</span>
              </div>
              <div className="showcase-feature-item">
                <div className="feature-dot dot-sky" />
                <span>PiggyBank Savings</span>
              </div>
              <div className="showcase-feature-item">
                <div className="feature-dot dot-violet" />
                <span>Smart Insights</span>
              </div>
            </div>
          </section>

          {/* Right: Authentication Card */}
          <div className="login-form-column">
            <div className="login-card">
              {/* Mobile Animated Hero Badge */}
              <div className="mobile-hero-badge">
                <img
                  src="/login-hero.png"
                  alt="Vessel"
                  className="mobile-hero-thumb"
                />
                <div className="mobile-hero-info">
                  <span className="mobile-hero-title">Vessel Finance</span>
                  <span className="mobile-hero-sub">Smart Expense &amp; PiggyBank Tracker</span>
                </div>
              </div>

              <div className="login-card-header">
                <div className="login-card-brand-header">
                  <div className="login-card-badge-icon">
                    <img src="/logo-icon.png" alt="Vessel" className="login-card-logo-img" />
                  </div>
                  <div className="login-card-badge-meta">
                    <span className="login-card-title-text">VESSEL</span>
                    <span className="login-card-subtitle-text">FINANCE MANAGEMENT</span>
                  </div>
                </div>

                <div className="login-card-status-pill">
                  <div className="card-status-dot-wrap">
                    <span className="card-status-dot" />
                    <span className="card-status-text">
                      {mode === 'login' ? 'SYSTEM ONLINE' : mode === 'register' ? 'NEW REGISTRATION' : 'SECURITY RESET'}
                    </span>
                  </div>
                  <div className="card-status-bars">
                    <span className="status-bar-line" />
                    <span className="status-bar-line" />
                    <span className="status-bar-line" />
                    <span className="status-bar-line" />
                  </div>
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

            {isMobile ? (
              <button
                type="submit"
                className="login-submit-btn"
                disabled={isLoading || rateLimitSeconds > 0}
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  margin: '4px 0 0 0',
                }}
              >
                {isLoading ? (
                  <div className="btn-spinner" />
                ) : (
                  <>
                    <span>
                      {mode === 'login'
                        ? 'Sign In'
                        : mode === 'register'
                        ? 'Create My Account'
                        : 'Reset Password'}
                    </span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            ) : (
              <DodgeField
                patience={3}
                fieldHeight={46}
                reach={45}
                radius={110}
                falloff={2}
                fleeDuration={130}
                returnDuration={620}
                returnBounce={0.1}
                axis="both"
                wall="clamp"
                disabled={isLoading || rateLimitSeconds > 0 || mode !== 'login'}
                onCatch={() => console.log('caught')}
              >
                {({ dodges, gave }) => (
                  <button
                    type="submit"
                    className="login-submit-btn"
                    disabled={isLoading || rateLimitSeconds > 0}
                    style={{
                      width: '100%',
                      maxWidth: '100%',
                      margin: '0 auto',
                    }}
                  >
                    {isLoading ? (
                      <div className="btn-spinner" />
                    ) : (
                      <>
                        <span>
                          {mode === 'login'
                            ? gave
                              ? 'Okay, okay · Sign In'
                              : dodges
                              ? `Nope x${dodges} · Catch me`
                              : 'Sign In'
                            : mode === 'register'
                            ? 'Create My Account'
                            : 'Reset Password'}
                        </span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                )}
              </DodgeField>
            )}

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
      </main>
    </div>
  );
};
