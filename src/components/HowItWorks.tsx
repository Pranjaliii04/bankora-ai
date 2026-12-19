/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, CheckSquare2, TrendingUp, ArrowRight } from 'lucide-react';

interface HowItWorksProps {
  onStartPreparing: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartPreparing }) => {
  const steps = [
    {
      step: '01',
      title: 'Choose Your Exam',
      description:
        'Select your target examination—IBPS PO, IBPS Clerk, SBI PO, SBI Clerk, IBPS RRB PO, or IBPS RRB Clerk—to calibrate syllabus topics and timing rules.',
      icon: Target,
    },
    {
      step: '02',
      title: 'Practice and Take Mock Tests',
      description:
        'Work through topic-wise practice question banks, section-level speed drills, and full-length timed mock tests that replicate the real testing interface.',
      icon: CheckSquare2,
    },
    {
      step: '03',
      title: 'Track Your Progress',
      description:
        'Review syllabus coverage across Quant, Reasoning, and English, identify time sinks per question, and eliminate negative marking mistakes.',
      icon: TrendingUp,
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-16">
          <div className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
            Simple 3-Step Flow
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
            How Bankora AI Works
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            A clear and structured study pathway designed to take you from initial syllabus review to confident exam readiness.
          </p>
        </div>

        {/* 3 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-[#F8FAFC] dark:bg-slate-900 rounded-2xl p-7 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-blue-300 dark:hover:border-blue-600 transition-all hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-black text-[#1D4ED8] dark:text-blue-400 font-mono">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#1D4ED8] dark:text-blue-400 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white mb-3">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-5 mt-6 border-t border-slate-200/70 dark:border-slate-800 text-xs text-teal-700 dark:text-teal-300 font-medium flex items-center justify-between">
                  <span>Step {item.step} of 03</span>
                  <span className="text-slate-400 font-mono">Structured</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Prompt */}
        <div className="mt-14 bg-[#0c1a30] dark:bg-slate-900 rounded-2xl p-8 sm:p-10 text-white border border-transparent dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Begin Your Preparation Today
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Explore your target examination track, review syllabus topics, and start practicing with intention.
            </p>
          </div>
          <button
            onClick={onStartPreparing}
            type="button"
            className="shrink-0 px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-semibold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-400 min-h-[44px]"
          >
            <span>Start Preparing</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
