/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  symbolOnly?: boolean;
  variant?: 'default' | 'light';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  showTagline = false,
  symbolOnly = false,
  variant = 'default',
}) => {
  const isLight = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Redesigned Geometric Shield + Ascending Crest Emblem */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bankoraLogoBg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0c1a30" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="bankoraLogoAccent" x1="10" y1="26" x2="27" y2="9" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill="url(#bankoraLogoBg)" />
        {/* Outer precision shield notch */}
        <path
          d="M18 5.5L28 9.5V17.5C28 23.4 23.7 28.4 18 30.5C12.3 28.4 8 23.4 8 17.5V9.5L18 5.5Z"
          stroke="#93C5FD"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        {/* Rising Twin Ledger Bars + Growth Apex */}
        <rect x="11.5" y="18.5" width="3.2" height="7" rx="1" fill="#F8FAFC" />
        <rect x="16.4" y="14.5" width="3.2" height="11" rx="1" fill="#E2E8F0" />
        <path
          d="M21.3 11.2C21.3 10.65 21.75 10.2 22.3 10.2H24.2C24.75 10.2 25.2 10.65 25.2 11.2V24.5C25.2 25.05 24.75 25.5 24.2 25.5H22.3C21.75 25.5 21.3 25.05 21.3 24.5V11.2Z"
          fill="url(#bankoraLogoAccent)"
        />
        {/* Crown Apex Spark */}
        <path
          d="M11.5 14.2L17.6 9.4L24.5 12.2"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!symbolOnly && (
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1.5 leading-none">
            <span
              className={`font-extrabold text-xl tracking-tight ${
                isLight ? 'text-white' : 'text-[#0c1a30] dark:text-white'
              }`}
            >
              Bankora
            </span>
            <span
              className={`text-sm font-extrabold tracking-wide ${
                isLight ? 'text-teal-300' : 'text-[#0D9488] dark:text-teal-300'
              }`}
            >
              AI
            </span>
          </div>
          {showTagline && (
            <span
              className={`text-[10px] font-medium tracking-wide mt-0.5 leading-none ${
                isLight ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Prepare Smart. Practice Better. Achieve More.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
