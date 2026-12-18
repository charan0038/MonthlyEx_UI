import React from 'react';
import { Sparkles, Zap } from 'lucide-react';

interface InsightsCardProps {
  insightMessage: string;
  theme?: 'dark' | 'light';
}

export const InsightsCard: React.FC<InsightsCardProps> = ({ insightMessage, theme = 'dark' }) => {
  const isDark = theme === 'dark';

  return (
    <section
      className="insights-card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '16px',
        padding: '16px 22px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: '14px',
          bottom: '14px',
          width: '3px',
          borderRadius: '0 4px 4px 0',
          background: '#6366f1',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '36px',
          height: '36px',
          minWidth: '36px',
          borderRadius: '10px',
          background: isDark ? 'rgba(99, 102, 241, 0.14)' : '#eef2ff',
          color: isDark ? '#818cf8' : '#4f46e5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Sparkles size={17} strokeWidth={2.2} />
      </div>

      <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              color: isDark ? '#a5b4fc' : '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Zap size={11} color={isDark ? '#818cf8' : '#4f46e5'} /> Executive Advisory
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '1px 6px',
              borderRadius: '999px',
              background: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ecfdf5',
              border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #a7f3d0',
              fontSize: '9.5px',
              fontFamily: 'ui-monospace, monospace',
              color: isDark ? '#34d399' : '#047857',
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: isDark ? '#34d399' : '#10b981',
              }}
            />{' '}
            Live
          </span>
        </div>

        <div
          style={{
            fontSize: '13.5px',
            color: isDark ? '#e2e8f0' : '#0f172a',
            fontWeight: 600,
            lineHeight: 1.5,
          }}
        >
          {insightMessage || 'Analyzing your spending patterns and comparing with previous trends...'}
        </div>
      </div>
    </section>
  );
};
