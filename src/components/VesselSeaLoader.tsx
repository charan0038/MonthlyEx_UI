import React from 'react';
import './VesselSeaLoader.css';

interface VesselSeaLoaderProps {
  variant?: 'fullscreen' | 'inline';
  theme?: 'dark' | 'light';
  message?: string;
  subtitle?: string;
}

export const VesselSeaLoader: React.FC<VesselSeaLoaderProps> = ({
  variant = 'inline',
  theme = 'dark',
  message = 'Sailing through your finances...',
  subtitle = 'Vessel Finance OS',
}) => {
  const containerClass =
    variant === 'fullscreen' ? 'vessel-loader-overlay' : 'vessel-loader-inline';

  return (
    <div className={containerClass} data-theme={theme} role="status" aria-live="polite">
      <div className="vessel-sea-stage">
        <div className="vessel-sky-glow" />

        {/* Floating Rupee & Savings Sparkles */}
        <span className="vessel-coin-sparkle c1">₹</span>
        <span className="vessel-coin-sparkle c2">+₹</span>
        <span className="vessel-coin-sparkle c3">✦</span>

        {/* Animated Ship Carrying Gold/Emerald Savings Vault */}
        <div className="vessel-ship-bob">
          <svg
            width="136"
            height="86"
            viewBox="0 0 136 86"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Mast & Sail */}
            <rect x="64" y="8" width="3" height="44" rx="1.5" fill="#94a3b8" />
            <path
              d="M67 10 C88 15, 98 28, 99 44 L67 44 Z"
              fill="url(#sailGrad)"
            />
            <path
              d="M63 14 C48 20, 42 32, 41 44 L63 44 Z"
              fill="url(#sailSecondary)"
              opacity="0.92"
            />

            {/* Savings Chest / Coin Cargo Stack on Deck */}
            <rect x="34" y="40" width="22" height="14" rx="3.5" fill="#f59e0b" />
            <rect x="34" y="40" width="22" height="5" rx="2.5" fill="#fbbf24" />
            <circle cx="45" cy="48" r="2.2" fill="#78350f" />

            {/* Golden Coins Stacked Beside Chest */}
            <ellipse cx="62" cy="51" rx="7" ry="2.6" fill="#fbbf24" />
            <ellipse cx="62" cy="48" rx="7" ry="2.6" fill="#fde047" />
            <ellipse cx="62" cy="45" rx="7" ry="2.6" fill="#facc15" />

            {/* Ship Bridge / Cabin */}
            <rect x="74" y="41" width="22" height="13" rx="3" fill="#e2e8f0" />
            <rect x="78" y="44" width="5" height="4" rx="1" fill="#0f172a" />
            <rect x="86" y="44" width="5" height="4" rx="1" fill="#0f172a" />

            {/* Ship Hull */}
            <path
              d="M16 52 L120 52 C115 66, 102 74, 88 74 L38 74 C26 74, 19 65, 16 52 Z"
              fill="url(#hullGrad)"
            />
            {/* Emerald Waterline Stripe */}
            <path
              d="M20 58 L116 58 L112 63 L23 63 Z"
              fill="#34d399"
              opacity="0.9"
            />

            {/* Portholes */}
            <circle cx="42" cy="55" r="2" fill="#f8fafc" opacity="0.85" />
            <circle cx="56" cy="55" r="2" fill="#f8fafc" opacity="0.85" />
            <circle cx="70" cy="55" r="2" fill="#f8fafc" opacity="0.85" />
            <circle cx="84" cy="55" r="2" fill="#f8fafc" opacity="0.85" />

            <defs>
              <linearGradient id="sailGrad" x1="67" y1="10" x2="99" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffffff" />
                <stop offset="1" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="sailSecondary" x1="41" y1="14" x2="63" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a7f3d0" />
                <stop offset="1" stopColor="#10b981" />
              </linearGradient>
              <linearGradient id="hullGrad" x1="16" y1="52" x2="120" y2="74" gradientUnits="userSpaceOnUse">
                <stop stopColor="#0f172a" />
                <stop offset="0.55" stopColor="#1e293b" />
                <stop offset="1" stopColor="#059669" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="vessel-wake-line" />

        {/* Layered Parallax Ocean Waves */}
        <div className="vessel-waves-wrap">
          <svg
            className="vessel-wave-svg vessel-wave-back"
            viewBox="0 0 480 54"
            preserveAspectRatio="none"
          >
            <path
              d="M0 24 Q 30 10, 60 24 T 120 24 T 180 24 T 240 24 T 300 24 T 360 24 T 420 24 T 480 24 L 480 54 L 0 54 Z"
              fill="#6366f1"
            />
          </svg>
          <svg
            className="vessel-wave-svg vessel-wave-front"
            viewBox="0 0 480 54"
            preserveAspectRatio="none"
          >
            <path
              d="M0 28 Q 30 16, 60 28 T 120 28 T 180 28 T 240 28 T 300 28 T 360 28 T 420 28 T 480 28 L 480 54 L 0 54 Z"
              fill="url(#oceanFrontGrad)"
            />
            <defs>
              <linearGradient id="oceanFrontGrad" x1="0" y1="16" x2="0" y2="54" gradientUnits="userSpaceOnUse">
                <stop stopColor="#10b981" />
                <stop offset="1" stopColor="#047857" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="vessel-loader-meta">
        <span className="vessel-loader-brand">{subtitle}</span>
        <span className="vessel-loader-msg">{message}</span>
        <div className="vessel-loader-bar-track">
          <div className="vessel-loader-bar-fill" />
        </div>
      </div>
    </div>
  );
};
