/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ChevronRight,
  X,
  ArrowRight,
  CheckCircle2,
  Building2,
  Landmark,
  Shield,
  Sprout,
  Briefcase,
} from 'lucide-react';
import {
  AVAILABLE_EXAMS,
  EXAM_CATEGORIES,
  ExamDefinition,
  ExamSectorCategory,
} from '../context/PreferencesContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { FREE_MODE } from '../config/features.ts';

type FilterTab = 'all' | ExamSectorCategory;

export const SupportedExams: React.FC = () => {
  const { t } = useLanguage();
  const { navigate } = useNavigation();
  const { isAuthenticated } = useAuth();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [activeExamModal, setActiveExamModal] = useState<ExamDefinition | null>(null);

  const filteredExams =
    activeFilter === 'all'
      ? AVAILABLE_EXAMS
      : AVAILABLE_EXAMS.filter((e) => e.category === activeFilter);

  const getCategoryLabel = (cat: ExamSectorCategory) => {
    const found = EXAM_CATEGORIES.find((c) => c.id === cat);
    return found ? found.label : 'Banking';
  };

  const getCategoryIcon = (cat: ExamSectorCategory) => {
    switch (cat) {
      case 'psu-bank':
        return Building2;
      case 'rrb':
        return Sprout;
      case 'regulatory':
        return Landmark;
      case 'insurance':
        return Shield;
      case 'private-coop':
        return Briefcase;
    }
  };

  const handleStartExamPrep = () => {
    setActiveExamModal(null);
    if (isAuthenticated) {
      navigate('/exams');
    } else {
      sessionStorage.setItem('bankora_redirect_after_login', '/exams');
      navigate('/login');
    }
  };

  return (
    <section id="exams" className="py-16 md:py-24 bg-[#F8FAFC] dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10">
          <div className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
            {t('exams.kicker')}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight text-balance">
            {t('exams.title')}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            {t('exams.subtitle')}
          </p>
        </div>

        {/* Category Filter Segmented Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
              activeFilter === 'all'
                ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8] shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
            }`}
          >
            <span>
              {t('exams.filterAll')} ({AVAILABLE_EXAMS.length})
            </span>
          </button>

          {EXAM_CATEGORIES.map((cat) => {
            const Icon = getCategoryIcon(cat.id);
            const active = activeFilter === cat.id;
            const count = AVAILABLE_EXAMS.filter((e) => e.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveFilter(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8] shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>
                  {cat.label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Exam Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="bg-white dark:bg-slate-950 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 transition-all hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div>
                    <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 tracking-wide">
                      {exam.authority}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#0c1a30] dark:text-white mt-0.5">
                      {exam.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    {getCategoryLabel(exam.category)}
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  {exam.cadre}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                  {exam.shortDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('exams.activeStatus')}</span>
                </span>
                <button
                  onClick={() => setActiveExamModal(exam)}
                  type="button"
                  className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t('exams.exploreBtn')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exam Details & Direct Practice Modal */}
      {activeExamModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0c1a30]/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5">
            <button
              onClick={() => setActiveExamModal(null)}
              type="button"
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 pr-6">
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                {activeExamModal.authority} · {getCategoryLabel(activeExamModal.category)}
              </span>
              <h3 className="text-2xl font-extrabold text-[#0c1a30] dark:text-white">
                {activeExamModal.name}
              </h3>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{activeExamModal.cadre}</p>
            </div>

            <div className="bg-blue-50/70 dark:bg-blue-950/40 p-4 rounded-xl border border-blue-100 dark:border-blue-900/60 text-slate-700 dark:text-slate-200 space-y-2 text-xs leading-relaxed">
              <p>{activeExamModal.shortDescription}</p>
              <div className="pt-2 border-t border-blue-200/60 dark:border-blue-800/60 text-blue-900 dark:text-blue-200 font-semibold">
                {FREE_MODE
                  ? '100% Free Access: Syllabus tracker, Timed Mock & Sectional Drills, Flashcards, and Speed Games.'
                  : 'Included Free: Syllabus tracker, Timed Mock & Sectional Drills, Flashcards, and AI Study Coach.'}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={handleStartExamPrep}
                className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Select {activeExamModal.code} &amp; Start</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveExamModal(null)}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
