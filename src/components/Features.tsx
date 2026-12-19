/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  CheckSquare,
  Timer,
  FileText,
  BrainCircuit,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface FeatureItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  badge: string;
  highlights: string[];
}

const FEATURES: FeatureItem[] = [
  {
    icon: CheckSquare,
    title: 'Practice Questions',
    description:
      'Curated question banks categorized by subject, chapter, and difficulty level—spanning Quantitative Aptitude, Reasoning Ability, and English Language.',
    badge: 'Feature Preview',
    highlights: ['Topic-wise categorization', 'Difficulty filtering', 'Step-by-step solutions'],
  },
  {
    icon: Timer,
    title: 'Timed Mock Tests',
    description:
      'Full-length and sectional test simulations configured with exact official timers (20 minutes per section) and standard negative marking penalties (-0.25).',
    badge: 'Feature Preview',
    highlights: ['20-minute sectional timer', 'Negative marking rules', 'Exam interface replica'],
  },
  {
    icon: FileText,
    title: 'Previous-Year Papers',
    description:
      'Organized archives of past question sets from SBI, IBPS, and RRB recruitments to help you recognize recurring patterns and high-frequency question types.',
    badge: 'Feature Preview',
    highlights: ['SBI, IBPS & RRB cycles', 'Memory-based question sets', 'Trend analysis'],
  },
  {
    icon: BrainCircuit,
    title: 'AI Study Assistant',
    description:
      'Intelligent diagnostic guidance designed to monitor time spent per question, uncover persistent weakness patterns, and recommend targeted review modules.',
    badge: 'Feature Preview',
    highlights: ['Pacing diagnostics', 'Weak-spot detection', 'Targeted recommendations'],
  },
];

interface FeaturesProps {
  onStartPreparing?: () => void;
}

export const Features: React.FC<FeaturesProps> = ({ onStartPreparing }) => {
  return (
    <section id="features" className="py-16 md:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-14">
          <div className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
            Platform Capabilities
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
            Comprehensive Tools for Serious Banking Aspirants
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Bankora AI is designed around the core pillars needed to clear competitive banking cutoffs. Here is a preview of what is being built.
          </p>
        </div>

        {/* 4 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-[#F8FAFC] dark:bg-slate-900 rounded-2xl p-7 sm:p-8 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-600 transition-all hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#1D4ED8] dark:text-blue-400 shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white mb-2.5">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {item.description}
                  </p>

                  <div className="space-y-1.5 pt-4 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                      Planned Highlights:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.highlights.map((h, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Part of Bankora AI Suite</span>
                  <span className="font-mono text-[11px] text-slate-400">0{idx + 1} / 04</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Informative Note */}
        <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-8">
          * Note: Feature cards above are interactive previews representing the upcoming platform architecture.
        </p>
      </div>
    </section>
  );
};
