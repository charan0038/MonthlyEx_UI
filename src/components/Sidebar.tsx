import React from 'react';
import {
  Ship,
  CalendarDays,
  CalendarRange,
  Landmark,
  BarChart3,
  Layers,
  Calculator,
  FileText,
  Sparkles,
  LogOut,
  LogIn,
} from 'lucide-react';
import { getShortMonthName } from '../utils/formatters';
import type { User } from '../types';

interface SidebarProps {
  currentYear: number;
  currentMonth: number;
  activeDashboard: 'monthly' | 'weekly' | 'yearly' | 'emi';
  user: User | null;
  isOfflineOrWaking?: boolean;
  onChangeDashboard: (dashboard: 'monthly' | 'weekly' | 'yearly' | 'emi') => void;
  onOpenCategories?: () => void;
  onOpenCalculator?: () => void;
  onExportPdf: () => void;
  onOpenWhatsNew?: () => void;
  onOpenProfile?: () => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onReconnect?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentYear,
  currentMonth,
  activeDashboard,
  user,
  isOfflineOrWaking = false,
  onChangeDashboard,
  onOpenCategories,
  onOpenCalculator,
  onExportPdf,
  onOpenWhatsNew,
  onOpenProfile,
  onOpenAuthModal,
  onLogout,
  onReconnect,
}) => {
  const shortMonth = getShortMonthName(currentMonth, currentYear).split(' ')[0];

  return (
    <aside className="app-sidebar" aria-label="Primary Navigation">
      <div className="sidebar-top">
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark">
            <Ship size={19} strokeWidth={2.2} />
          </div>
          <div className="sidebar-brand-meta">
            <div className="sidebar-brand-title-row">
              <span className="sidebar-brand-name">Vessel</span>
              <span className="sidebar-brand-badge">PRO</span>
            </div>
            <span className="sidebar-brand-tag">Wealth &amp; Cashflow</span>
          </div>
        </div>

        {/* Overview Views */}
        <div className="sidebar-section">
          <span className="sidebar-section-label">Overview</span>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeDashboard === 'monthly' ? 'active' : ''}`}
            onClick={() => onChangeDashboard('monthly')}
          >
            <span className="sidebar-nav-btn-left">
              <CalendarDays size={16} />
              <span>Monthly Tracker</span>
            </span>
            <span className="sidebar-nav-pill">{shortMonth}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeDashboard === 'weekly' ? 'active' : ''}`}
            onClick={() => onChangeDashboard('weekly')}
          >
            <span className="sidebar-nav-btn-left">
              <CalendarRange size={16} />
              <span>Weekly Report</span>
            </span>
            <span className="sidebar-nav-pill">7-Day</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeDashboard === 'emi' ? 'active' : ''}`}
            onClick={() => onChangeDashboard('emi')}
          >
            <span className="sidebar-nav-btn-left">
              <Landmark size={16} />
              <span>Dues &amp; Loans</span>
            </span>
            <span className="sidebar-nav-pill">EMIs</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-btn ${activeDashboard === 'yearly' ? 'active' : ''}`}
            onClick={() => onChangeDashboard('yearly')}
          >
            <span className="sidebar-nav-btn-left">
              <BarChart3 size={16} />
              <span>Annual Analytics</span>
            </span>
            <span className="sidebar-nav-pill">{currentYear}</span>
          </button>
        </div>

        {/* Workspace Utilities */}
        <div className="sidebar-section">
          <span className="sidebar-section-label">Workspace</span>

          {onOpenCategories && (
            <button type="button" className="sidebar-nav-btn" onClick={onOpenCategories}>
              <span className="sidebar-nav-btn-left">
                <Layers size={16} />
                <span>Categories</span>
              </span>
            </button>
          )}

          {onOpenCalculator && (
            <button type="button" className="sidebar-nav-btn" onClick={onOpenCalculator}>
              <span className="sidebar-nav-btn-left">
                <Calculator size={16} />
                <span>Calculator</span>
              </span>
            </button>
          )}

          <button type="button" className="sidebar-nav-btn" onClick={onExportPdf}>
            <span className="sidebar-nav-btn-left">
              <FileText size={16} />
              <span>Export PDF</span>
            </span>
          </button>

          {onOpenWhatsNew && (
            <button type="button" className="sidebar-nav-btn" onClick={onOpenWhatsNew}>
              <span className="sidebar-nav-btn-left">
                <Sparkles size={16} />
                <span>Release Notes</span>
              </span>
              <span className="sidebar-alert-dot" />
            </button>
          )}
        </div>
      </div>

      {/* Footer: User Account */}
      <div className="sidebar-footer">
        {user ? (
          <div className="sidebar-user-card">
            <div
              className="sidebar-user-main"
              onClick={onOpenProfile}
              title="Open Profile & Security Settings"
            >
              <div className="sidebar-user-avatar">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="sidebar-user-meta">
                <span className="sidebar-user-name">{user.fullName}</span>
                <span
                  className="sidebar-user-status"
                  onClick={(e) => {
                    if (isOfflineOrWaking && onReconnect) {
                      e.stopPropagation();
                      onReconnect();
                    }
                  }}
                >
                  <span className={`sidebar-status-dot ${isOfflineOrWaking ? 'syncing' : ''}`} />
                  {isOfflineOrWaking ? 'Syncing...' : 'Connected'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <button type="button" className="sidebar-nav-btn" onClick={onOpenAuthModal}>
            <span className="sidebar-nav-btn-left">
              <LogIn size={16} />
              <span>Sign In</span>
            </span>
          </button>
        )}
      </div>
    </aside>
  );
};
