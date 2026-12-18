import React from 'react';
import {
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  SlidersHorizontal,
  Coins,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';

interface BudgetCardProps {
  budgetLimit: number;
  totalExpense: number;
  budgetLeft: number;
  usedPercentage: number;
  netBalance?: number;
  isBudgetSet?: boolean;
  isEndOfMonth?: boolean;
  isRolloverTransferred?: boolean;
  theme?: 'dark' | 'light';
  onOpenBudgetModal: () => void;
  onCashCheckout?: () => void;
  onRolloverBalance?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  budgetLimit,
  totalExpense,
  budgetLeft,
  usedPercentage,
  netBalance = 0,
  isBudgetSet = true,
  isEndOfMonth: _isEndOfMonth = false,
  isRolloverTransferred = false,
  theme = 'dark',
  onOpenBudgetModal,
  onCashCheckout,
  onRolloverBalance,
}) => {
  const isDark = theme === 'dark';
  const isDanger = isBudgetSet && budgetLimit > 0 && totalExpense > budgetLimit;
  const isWarning = isBudgetSet && !isDanger && budgetLimit > 0 && totalExpense >= budgetLimit * 0.8;

  const excessAmount = Math.max(0, totalExpense - budgetLimit);
  let baseBarPercent = 0;
  let excessBarPercent = 0;

  if (isBudgetSet && budgetLimit > 0) {
    if (totalExpense <= budgetLimit) {
      baseBarPercent = Math.min(100, Math.max(0, usedPercentage));
      excessBarPercent = 0;
    } else {
      baseBarPercent = (budgetLimit / totalExpense) * 100;
      excessBarPercent = (excessAmount / totalExpense) * 100;
    }
  }

  return (
    <section
      className="budget-banner-card"
      aria-label="Monthly Budget Progress"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '16px',
        padding: '24px 26px',
        marginBottom: '20px',
      }}
    >
      {/* Top Executive Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: isDark ? '#a1a1aa' : '#71717a',
              }}
            >
              Monthly Budget Allocation
            </span>

            {!isBudgetSet ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: isDark ? 'rgba(161, 161, 170, 0.1)' : '#f4f4f5',
                  color: isDark ? '#a1a1aa' : '#52525b',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e4e4e7',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                Not Set
              </span>
            ) : isDanger ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: isDark ? 'rgba(244, 63, 94, 0.12)' : '#fff1f2',
                  color: isDark ? '#fda4af' : '#be123c',
                  border: isDark ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid #fecdd3',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f43f5e' }} />
                Over by {Math.round(usedPercentage - 100)}%
              </span>
            ) : isWarning ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: isDark ? 'rgba(245, 158, 11, 0.12)' : '#fffbeb',
                  color: isDark ? '#fcd34d' : '#b45309',
                  border: isDark ? '1px solid rgba(245, 158, 11, 0.28)' : '1px solid #fde68a',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <AlertCircle size={12} /> {Math.round(usedPercentage)}% Utilized
              </span>
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ecfdf5',
                  color: isDark ? '#6ee7b7' : '#047857',
                  border: isDark ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid #a7f3d0',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={12} /> On Track
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
            <span
              className="tabular-nums"
              style={{
                fontSize: '28px',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: isDark ? '#fafafa' : '#09090b',
                lineHeight: 1.1,
              }}
            >
              {isBudgetSet ? formatINR(budgetLimit) : 'Not Configured'}
            </span>
            {isBudgetSet && (
              <span
                className="tabular-nums"
                style={{
                  fontSize: '13px',
                  fontWeight: 500,
                  color: isDark ? '#a1a1aa' : '#71717a',
                }}
              >
                {formatINR(totalExpense)} spent so far
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenBudgetModal}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 13px',
            borderRadius: '10px',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(15, 23, 42, 0.12)',
            background: isDark ? '#181b24' : '#ffffff',
            color: isDark ? '#f4f4f5' : '#09090b',
            fontSize: '12.5px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: isDark ? 'none' : '0 1px 2px rgba(15, 23, 42, 0.05)',
            transition: 'all 0.16s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#10b981';
            e.currentTarget.style.color = '#10b981';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.12)';
            e.currentTarget.style.color = isDark ? '#f4f4f5' : '#09090b';
          }}
        >
          <SlidersHorizontal size={13} />
          <span>Adjust Budget</span>
        </button>
      </div>

      {/* Slim Precision Progress Track */}
      <div>
        <div
          style={{
            position: 'relative',
            height: '8px',
            width: '100%',
            overflow: 'hidden',
            borderRadius: '999px',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.07)' : '#e4e4e7',
            display: 'flex',
          }}
        >
          <div
            style={{
              width: `${baseBarPercent}%`,
              height: '100%',
              borderRadius: '999px',
              background: isDanger
                ? '#10b981'
                : isWarning
                ? 'linear-gradient(90deg, #10b981 0%, #f59e0b 100%)'
                : 'linear-gradient(90deg, #059669 0%, #34d399 100%)',
              transition: 'width 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
          {excessBarPercent > 0 && (
            <div
              className="animate-hazard-stripes"
              style={{
                width: `${excessBarPercent}%`,
                height: '100%',
                borderRadius: '999px',
                transition: 'width 0.45s ease',
              }}
            />
          )}
        </div>

        {/* Sub-Indicators */}
        <div
          className="tabular-nums"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '10px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {!isBudgetSet ? (
              <span style={{ color: isDark ? '#71717a' : '#71717a' }}>
                Click "Adjust Budget" to set a monthly spending cap
              </span>
            ) : isDanger ? (
              <span style={{ color: isDark ? '#fda4af' : '#dc2626', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                <AlertTriangle size={13} color="#f43f5e" />
                Exceeded limit by {formatINR(excessAmount)}
              </span>
            ) : (
              <span style={{ color: isDark ? '#34d399' : '#059669', fontWeight: 600 }}>
                {formatINR(budgetLeft)} remaining
              </span>
            )}
          </div>

          <div style={{ color: isDanger ? '#f43f5e' : (isDark ? '#a1a1aa' : '#52525b'), fontWeight: 600 }}>
            {isBudgetSet ? `${Math.round(usedPercentage)}% used` : '0% used'}
          </div>
        </div>
      </div>

      {/* Bottom Surplus Settlement Row */}
      {netBalance > 0 && (onCashCheckout || onRolloverBalance) && (
        <div
          className="budget-settlement-row"
          style={{
            marginTop: '18px',
            paddingTop: '16px',
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(15, 23, 42, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div className="budget-surplus-info" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: isDark ? '#a1a1aa' : '#52525b' }}>
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
              }}
            />
            <span>Available Surplus:</span>
            <strong
              className="tabular-nums"
              style={{
                color: isDark ? '#fafafa' : '#09090b',
                fontSize: '13.5px',
                fontWeight: 700,
              }}
            >
              {formatINR(netBalance)}
            </strong>
          </div>

          <div className="budget-settlement-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {onCashCheckout && (
              <button
                type="button"
                className="budget-action-btn-cash"
                onClick={onCashCheckout}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 13px',
                  borderRadius: '9px',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(15, 23, 42, 0.12)',
                  background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#ffffff',
                  color: isDark ? '#e4e4e7' : '#27272a',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.07)' : '#f4f4f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.03)' : '#ffffff';
                }}
              >
                <Coins size={13} color="#f59e0b" />
                <span>Cash Checkout ({formatINR(netBalance)})</span>
              </button>
            )}

            {isRolloverTransferred ? (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 13px',
                  borderRadius: '9px',
                  border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #a7f3d0',
                  background: isDark ? 'rgba(16, 185, 129, 0.1)' : '#ecfdf5',
                  color: isDark ? '#34d399' : '#047857',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={13} />
                <span>Rolled Over ({formatINR(netBalance)})</span>
              </div>
            ) : onRolloverBalance ? (
              <button
                type="button"
                className="budget-action-btn-rollover"
                onClick={onRolloverBalance}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 13px',
                  borderRadius: '9px',
                  border: isDark ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid #09090b',
                  background: isDark ? 'rgba(16, 185, 129, 0.14)' : '#09090b',
                  color: isDark ? '#6ee7b7' : '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                <span>Rollover to Next Month ({formatINR(netBalance)})</span>
                <ArrowRight size={13} />
              </button>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
};
