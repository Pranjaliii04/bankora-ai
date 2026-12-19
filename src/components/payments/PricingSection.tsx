/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck, IndianRupee, Sparkles } from 'lucide-react';
import { EXAM_PASS_PLANS, FREE_EXPERIMENT_PLAN, ExamPassPlanId } from '../../types/payments.ts';
import { useLanguage } from '../../context/LanguageContext.tsx';

interface PricingSectionProps {
  onSelectPlan: (planId: ExamPassPlanId) => void;
  onClaimFreePass?: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPlan,
  onClaimFreePass,
}) => {
  const { t } = useLanguage();

  return (
    <section id="pricing" className="py-16 md:py-24 bg-[#F8FAFC] dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-3 py-1 rounded-full">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>{t('pricing.kicker')}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
            {t('pricing.title')}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            {t('pricing.subtitle')}
          </p>
        </div>

        {/* Highlighted 6-Month Free Launch Experiment Card */}
        <div className="mb-10 rounded-3xl bg-gradient-to-r from-[#0c1a30] via-[#13294B] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-lg border border-blue-800/50">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-lg bg-teal-500/20 text-teal-300 border border-teal-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('pricing.freeExperimentBadge')}</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {t('pricing.freeExperimentTitle')}
                </h3>
                <span className="text-2xl font-black text-teal-300">₹0</span>
                <span className="text-sm text-slate-300 line-through">
                  ₹{FREE_EXPERIMENT_PLAN.originalPriceInr}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {t('pricing.freeExperimentDesc')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {FREE_EXPERIMENT_PLAN.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
              <button
                type="button"
                onClick={() => (onClaimFreePass ? onClaimFreePass() : onSelectPlan('pass_free_6m'))}
                className="px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0c1a30] font-extrabold text-sm shadow-md flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors min-h-[44px]"
              >
                <span>{t('pricing.freeExperimentCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-slate-300 text-center sm:text-right">
                No card or UPI mandate required
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {EXAM_PASS_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                plan.isPopular
                  ? 'bg-[#0c1a30] text-white border-2 border-[#1D4ED8] shadow-xl md:-translate-y-1'
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                      plan.isPopular
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                    }`}
                  >
                    {plan.badge}
                  </span>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      plan.isPopular ? 'text-teal-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {plan.durationLabel}
                  </span>
                </div>

                <h3
                  className={`text-xl font-extrabold ${
                    plan.isPopular ? 'text-white' : 'text-[#0c1a30] dark:text-white'
                  }`}
                >
                  {plan.name}
                </h3>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    plan.isPopular ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {plan.tagline}
                </p>

                <div className="mt-5 pb-5 border-b border-slate-200/20 dark:border-slate-700/60 flex items-baseline gap-2">
                  <span
                    className={`text-3xl sm:text-4xl font-black ${
                      plan.isPopular ? 'text-white' : 'text-[#0c1a30] dark:text-white'
                    }`}
                  >
                    ₹{plan.priceInr}
                  </span>
                  <span className="text-sm line-through text-slate-400 dark:text-slate-500">
                    ₹{plan.originalPriceInr}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      plan.isPopular ? 'text-teal-300' : 'text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    One-time UPI
                  </span>
                </div>

                <ul className="mt-5 space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.isPopular ? 'text-teal-400' : 'text-teal-600 dark:text-teal-400'
                        }`}
                      />
                      <span className={plan.isPopular ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(plan.id)}
                className={`mt-7 w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-all min-h-[44px] ${
                  plan.isPopular
                    ? 'bg-[#1D4ED8] hover:bg-blue-600 text-white shadow-md'
                    : 'bg-[#0c1a30] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
                }`}
              >
                <span>{t('pricing.unlockUpi')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>Supports Google Pay, PhonePe, Paytm &amp; BHIM UPI</span>
          </span>
          <span>•</span>
          <span>Powered by Razorpay &amp; Cashfree PG</span>
          <span>•</span>
          <span>No auto-debit / no hidden recurring charges</span>
        </div>
      </div>
    </section>
  );
};
