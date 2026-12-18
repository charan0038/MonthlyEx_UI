import React, { useState, useRef, useEffect } from 'react';
import {
  Ship,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  FileText,
  Sun,
  Moon,
  Plus,
  LogIn,
  LogOut,
  Layers,
  Calculator,
  Sparkles,
} from 'lucide-react';

import { getMonthName, getShortMonthName } from '../utils/formatters';
import type { User } from '../types';

interface NavbarProps {
  currentYear: number;
  currentMonth: number;
  theme: 'dark' | 'light';
  user: User | null;
  activeDashboard?: 'monthly' | 'weekly' | 'yearly' | 'emi';
  isOfflineOrWaking?: boolean;
  onReconnect?: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onJumpToday: () => void;
  onSelectMonthYear?: (year: number, month: number) => void;
  onToggleTheme: () => void;
  onExportPdf: () => void;
  onOpenCategories?: () => void;
  onOpenCalculator?: () => void;
  onOpenWhatsNew?: () => void;
  onOpenAddModal: () => void;
  onOpenAuthModal: () => void;
  onOpenProfile?: () => void;
  onLogout: () => void;
}

const MONTHS_LIST = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const Navbar: React.FC<NavbarProps> = ({
  currentYear,
  currentMonth,
  theme,
  user,
  activeDashboard = 'monthly',
  onPrevMonth,
  onNextMonth,
  onJumpToday,
  onSelectMonthYear,
  onToggleTheme,
  onExportPdf,
  onOpenCategories,
  onOpenCalculator,
  onOpenWhatsNew,
  onOpenAddModal,
  onOpenAuthModal,
  onOpenProfile,
  onLogout,
}) => {
  const [isMonthCalendarOpen, setIsMonthCalendarOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState<number>(currentYear);
  const monthPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPickerYear(currentYear);
  }, [currentYear, isMonthCalendarOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(e.target as Node)) {
        setIsMonthCalendarOpen(false);
      }
    };
    if (isMonthCalendarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMonthCalendarOpen]);

  const pageMeta = (() => {
    if (activeDashboard === 'weekly') {
      return {
        title: 'Weekly Cash Flow',
        subtitle: '7-day spending breakdown & week-over-week trends',
      };
    }
    if (activeDashboard === 'emi') {
      return {
        title: 'Dues & Commitments',
        subtitle: 'Manage EMIs, loans, chit funds, and recurring obligations',
      };
    }
    if (activeDashboard === 'yearly') {
      return {
        title: `Annual Analytics (${currentYear})`,
        subtitle: 'Full-year cash flow performance and category distribution',
      };
    }
    return {
      title: `${getMonthName(currentMonth, currentYear)} Overview`,
      subtitle: 'Income, spending velocity, budget allocation & ledger',
    };
  })();

  return (
    <header className="app-topbar">
      <div className="topbar-left">
        {/* Mobile Brand Mark */}
        <div className="topbar-mobile-brand">
          <div className="sidebar-brand-mark" style={{ width: 32, height: 32, borderRadius: 9 }}>
            <Ship size={17} strokeWidth={2.2} />
          </div>
          <span className="sidebar-brand-name" style={{ fontSize: 16 }}>
            Vessel
          </span>
        </div>

        {/* Desktop Page Heading */}
        <div className="topbar-desktop-title-wrap">
          <h1 className="topbar-page-title">{pageMeta.title}</h1>
          <p className="topbar-page-subtitle">{pageMeta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        {activeDashboard === 'monthly' && (
          <>
            <div className="month-picker-pill" ref={monthPickerRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="month-nav-btn"
                onClick={onPrevMonth}
                title="Previous Month"
                aria-label="Previous Month"
              >
                <ChevronLeft size={15} />
              </button>

              <button
                type="button"
                className="month-display month-display-interactive"
                onClick={() => setIsMonthCalendarOpen(!isMonthCalendarOpen)}
                title="Select month & year"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  minWidth: 0,
                }}
              >
                <CalendarDays size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                <span className="month-display-text-full">{getMonthName(currentMonth, currentYear)}</span>
                <span className="month-display-text-short">{getShortMonthName(currentMonth, currentYear)}</span>
                <ChevronDown
                  size={13}
                  style={{
                    opacity: 0.6,
                    transform: isMonthCalendarOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.18s ease',
                    flexShrink: 0,
                  }}
                />
              </button>

              <button
                type="button"
                className="month-nav-btn"
                onClick={onNextMonth}
                title="Next Month"
                aria-label="Next Month"
              >
                <ChevronRight size={15} />
              </button>

              {isMonthCalendarOpen && (
                <div
                  className="navbar-month-calendar-modal"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    zIndex: 9999,
                    minWidth: '272px',
                    backgroundColor: theme === 'dark' ? '#171a21' : '#ffffff',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.12)' : '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '14px',
                    boxShadow: theme === 'dark'
                      ? '0 20px 44px -8px rgba(0,0,0,0.75)'
                      : '0 20px 40px -8px rgba(15,23,42,0.12)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                      paddingBottom: '10px',
                      borderBottom: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPickerYear((y) => y - 1)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        border: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                      title="Previous Year"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                      {pickerYear}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickerYear((y) => y + 1)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        border: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                      title="Next Year"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '6px',
                      marginBottom: '12px',
                    }}
                  >
                    {MONTHS_LIST.map((mName, idx) => {
                      const isCurrentSelected = currentYear === pickerYear && currentMonth === idx;
                      const isCurrentActualMonth =
                        new Date().getFullYear() === pickerYear && new Date().getMonth() === idx;

                      return (
                        <button
                          key={mName}
                          type="button"
                          onClick={() => {
                            onSelectMonthYear?.(pickerYear, idx);
                            setIsMonthCalendarOpen(false);
                          }}
                          style={{
                            padding: '8px 6px',
                            borderRadius: '9px',
                            border: isCurrentSelected
                              ? '1px solid #10b981'
                              : isCurrentActualMonth
                              ? '1px solid rgba(16,185,129,0.4)'
                              : theme === 'dark'
                              ? '1px solid rgba(255,255,255,0.06)'
                              : '1px solid #e2e8f0',
                            background: isCurrentSelected
                              ? '#10b981'
                              : isCurrentActualMonth
                              ? 'rgba(16,185,129,0.1)'
                              : theme === 'dark'
                              ? 'rgba(255,255,255,0.03)'
                              : '#ffffff',
                            color: isCurrentSelected
                              ? '#ffffff'
                              : isCurrentActualMonth
                              ? '#10b981'
                              : 'var(--text-main)',
                            fontSize: '12.5px',
                            fontWeight: isCurrentSelected ? 700 : 500,
                            cursor: 'pointer',
                          }}
                        >
                          {mName}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '10px',
                      borderTop: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToday();
                        setIsMonthCalendarOpen(false);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#10b981',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      This Month
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMonthCalendarOpen(false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button type="button" className="today-quick-btn" onClick={onJumpToday} title="Jump to this month">
              <span className="today-text-full">Today</span>
              <span className="today-text-short">Today</span>
            </button>
          </>
        )}

        {/* Mobile-only quick tools (Desktop accesses these from Left Sidebar) */}
        {onOpenCategories && (
          <button
            type="button"
            className="icon-action-btn topbar-mobile-only"
            onClick={onOpenCategories}
            title="Categories"
            aria-label="Categories"
          >
            <Layers size={16} />
          </button>
        )}

        {onOpenCalculator && (
          <button
            type="button"
            className="icon-action-btn topbar-mobile-only"
            onClick={onOpenCalculator}
            title="Calculator"
            aria-label="Calculator"
          >
            <Calculator size={16} />
          </button>
        )}

        <button
          type="button"
          className="icon-action-btn topbar-mobile-only"
          onClick={onExportPdf}
          title="Export PDF"
          aria-label="Export PDF"
        >
          <FileText size={16} />
        </button>

        {onOpenWhatsNew && (
          <button
            type="button"
            className="icon-action-btn topbar-mobile-only"
            onClick={onOpenWhatsNew}
            title="Release Notes"
            aria-label="Release Notes"
          >
            <Sparkles size={16} />
          </button>
        )}

        {/* Theme Toggle */}
        <button
          type="button"
          className="icon-action-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Mobile Account Avatar & Logout */}
        {user ? (
          <div className="topbar-mobile-only" style={{ alignItems: 'center', gap: '6px' }}>
            <div
              className="sidebar-user-avatar"
              style={{ width: 32, height: 32, cursor: 'pointer' }}
              onClick={onOpenProfile}
              title="Profile Settings"
            >
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <button
              type="button"
              className="icon-action-btn"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn-signin topbar-mobile-only"
            onClick={onOpenAuthModal}
            title="Sign In"
          >
            <LogIn size={15} />
          </button>
        )}

        {/* Desktop Primary Action */}
        <button
          type="button"
          className="exec-primary-btn btn-desktop-add"
          onClick={onOpenAddModal}
        >
          <Plus size={16} strokeWidth={2.4} />
          <span>Add Transaction</span>
        </button>
      </div>
    </header>
  );
};
