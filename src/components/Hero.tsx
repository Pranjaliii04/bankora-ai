/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowRight, ChevronRight, ShieldCheck, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { DashboardPreview } from './DashboardPreview.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { FREE_MODE, PAYMENTS_ENABLED } from '../config/features.ts';
import { AVAILABLE_EXAMS } from '../context/PreferencesContext.tsx';

interface HeroProps {
  onStartPreparing: () => void;
  onExploreFeatures: () => void;
  onClaimFreeExperiment?: () => void;
  onTryGuest?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onStartPreparing,
  onExploreFeatures,
  onClaimFreeExperiment,
  onTryGuest,
}) => {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      className="relative pt-10 pb-16 md:pt-16 md:pb-24 overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/60 dark:border-slate-800"
    >
      {/* Subtle light background grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f033_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f033_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#33415533_1px,transparent_1px),linear-gradient(to_bottom,#33415533_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Content */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          {/* Tagline & Free Mode Note */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-teal-800 dark:text-teal-300">
            <span>{t('hero.kicker')}</span>
            {FREE_MODE && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-[#1D4ED8] dark:text-blue-400">{t('free.badge')}</span>
              </>
            )}
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight leading-[1.15] text-balance">
            {t('hero.title')}
          </h1>

          {/* Supporting text */}
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {t('hero.subtitle')}
          </p>

          {/* Optional Trial Callout only when PAYMENTS_ENABLED && !FREE_MODE */}
          {PAYMENTS_ENABLED && !FREE_MODE && (
            <div className="mx-auto max-w-2xl rounded-2xl bg-gradient-to-r from-[#0c1a30] via-[#13294B] to-[#1D4ED8] text-white p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-md border border-blue-800/40">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-teal-300">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{t('hero.freeBannerTitle')}</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {t('hero.freeBannerSub')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClaimFreeExperiment || onStartPreparing}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0c1a30] font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
              >
                {t('hero.claimFreeBtn')}
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              onClick={FREE_MODE ? onStartPreparing : (onClaimFreeExperiment || onStartPreparing)}
              type="button"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[46px]"
            >
              <span>{FREE_MODE ? t('hero.startFreeBtn') : t('hero.startBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {onTryGuest && (
              <button
                onClick={onTryGuest}
                type="button"
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/70 text-teal-900 dark:text-teal-200 font-bold text-sm border border-teal-600/30 dark:border-teal-700 shadow-xs transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-600 min-h-[46px]"
              >
                <span>Try Guest Mode</span>
              </button>
            )}
            <button
              onClick={onExploreFeatures}
              type="button"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0c1a30] dark:text-white font-semibold text-sm border border-slate-300 dark:border-slate-700 shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 min-h-[46px]"
            >
              <span>{t('hero.exploreBtn')}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Trust indicators */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{AVAILABLE_EXAMS.length} Exams: IBPS, SBI, RRB, RBI, NABARD, SEBI &amp; Insurance</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>13 Indian Languages UI</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{FREE_MODE ? t('free.badge') : '180 Days Free Launch Experiment'}</span>
            </span>
          </div>
        </div>

        {/* Lightweight Dashboard Preview Window */}
        <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
};
