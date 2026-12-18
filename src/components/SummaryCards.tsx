import React, { useRef, useState, type MouseEvent } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Scale,
  AlertCircle,
  Wallet,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  budgetLeft: number;
  usedPercentage: number;
  isBudgetSet?: boolean;
  theme?: 'dark' | 'light';
}

interface KpiCardShellProps {
  children: React.ReactNode;
  spotlightColor?: string;
  className?: string;
  theme?: 'dark' | 'light';
}

const KpiCardShell: React.FC<KpiCardShellProps> = ({
  children,
  spotlightColor = 'rgba(16, 185, 129, 0.08)',
  className = '',
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '16px',
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
      }}
      className={`spotlight-card ${className}`}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div
        style={{
          pointerEvents: 'none',
          position: 'absolute',
          inset: 0,
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(280px circle at ${mousePos.x}px ${mousePos.y}px, ${spotlightColor}, transparent 75%)`,
          transition: 'opacity 0.22s ease',
        }}
      />

      {isDark && (
        <div
          style={{
            pointerEvents: 'none',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent)',
          }}
        />
      )}

      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
};

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  totalIncome,
  totalExpense,
  netBalance,
  budgetLeft,
  usedPercentage,
  isBudgetSet = true,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';

  const cards = [
    {
      label: 'Total Inflow',
      value: formatINR(totalIncome),
      valueColor: isDark ? '#fafafa' : '#09090b',
      icon: <ArrowUpRight size={17} strokeWidth={2.2} />,
      iconBg: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ecfdf5',
      iconColor: isDark ? '#34d399' : '#059669',
      dotColor: '#10b981',
      caption: 'Earned this month',
      spotlight: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.05)',
    },
    {
      label: 'Total Outflow',
      value: formatINR(totalExpense),
      valueColor: isDark ? '#fafafa' : '#09090b',
      icon: <ArrowDownRight size={17} strokeWidth={2.2} />,
      iconBg: isDark ? 'rgba(244, 63, 94, 0.12)' : '#fff1f2',
      iconColor: isDark ? '#fb7185' : '#e11d48',
      dotColor: '#f43f5e',
      caption: isBudgetSet ? `${Math.round(usedPercentage)}% of monthly budget` : 'Spent this month',
      spotlight: isDark ? 'rgba(244, 63, 94, 0.09)' : 'rgba(244, 63, 94, 0.04)',
    },
    {
      label: 'Net Cash Position',
      value: formatINR(netBalance),
      valueColor:
        netBalance >= 0
          ? isDark ? '#34d399' : '#059669'
          : isDark ? '#fb7185' : '#e11d48',
      icon: <Scale size={17} strokeWidth={2.1} />,
      iconBg: isDark
        ? netBalance >= 0 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)'
        : netBalance >= 0 ? '#ecfdf5' : '#fff1f2',
      iconColor:
        netBalance >= 0
          ? isDark ? '#34d399' : '#059669'
          : isDark ? '#fb7185' : '#e11d48',
      dotColor: netBalance >= 0 ? '#10b981' : '#f43f5e',
      caption: netBalance >= 0 ? 'Surplus cash flow' : 'Spending exceeded inflow',
      spotlight: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.05)',
    },
    {
      label: 'Budget Remaining',
      value: isBudgetSet ? formatINR(budgetLeft) : 'Not Set',
      valueColor: !isBudgetSet
        ? isDark ? '#71717a' : '#71717a'
        : budgetLeft < 0
        ? isDark ? '#fb7185' : '#e11d48'
        : isDark ? '#fafafa' : '#09090b',
      icon: budgetLeft < 0 ? <AlertCircle size={17} strokeWidth={2.1} /> : <Wallet size={17} strokeWidth={2.1} />,
      iconBg: isDark
        ? budgetLeft < 0 ? 'rgba(244, 63, 94, 0.12)' : 'rgba(99, 102, 241, 0.12)'
        : budgetLeft < 0 ? '#fff1f2' : '#eef2ff',
      iconColor:
        budgetLeft < 0
          ? isDark ? '#fb7185' : '#e11d48'
          : isDark ? '#818cf8' : '#4f46e5',
      dotColor: !isBudgetSet ? '#71717a' : budgetLeft < 0 ? '#f43f5e' : '#6366f1',
      caption: !isBudgetSet
        ? 'Configure monthly cap'
        : budgetLeft < 0
        ? `Over by ${formatINR(Math.abs(budgetLeft))}`
        : `${Math.max(0, Math.round(100 - usedPercentage))}% allowance left`,
      spotlight: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(79, 70, 229, 0.04)',
    },
  ];

  return (
    <section
      className="summary-grid"
      aria-label="Financial Summary Cards"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
      }}
    >
      {cards.map((card) => (
        <KpiCardShell
          key={card.label}
          theme={theme}
          className="stat-card"
          spotlightColor={card.spotlight}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: isDark ? '#a1a1aa' : '#71717a',
              }}
            >
              {card.label}
            </span>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: card.iconBg,
                color: card.iconColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {card.icon}
            </div>
          </div>

          <div
            className="tabular-nums"
            style={{
              marginTop: '14px',
              fontSize: '28px',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: card.valueColor,
              lineHeight: 1.15,
            }}
          >
            {card.value}
          </div>

          <div
            style={{
              marginTop: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '12px',
              fontWeight: 500,
              color: isDark ? '#a1a1aa' : '#52525b',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: card.dotColor,
                flexShrink: 0,
              }}
            />
            <span>{card.caption}</span>
          </div>
        </KpiCardShell>
      ))}
    </section>
  );
};
