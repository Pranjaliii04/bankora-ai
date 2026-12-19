/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Calendar,
  Clock,
  X,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import {
  AVAILABLE_EXAMS,
  EXAM_CATEGORIES,
  ExamSectorCategory,
  usePreferences,
} from '../../context/PreferencesContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const { preferences, savePreferences } = usePreferences();
  const { t } = useLanguage();

  const [categoryFilter, setCategoryFilter] = useState<'all' | ExamSectorCategory>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    preferences.selectedExamIds.length > 0 ? preferences.selectedExamIds : ['sbi-po', 'ibps-po']
  );
  const [targetDate, setTargetDate] = useState<string>(preferences.targetDate || '');
  const [dailyHours, setDailyHours] = useState<number>(preferences.dailyHours || 4);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const visibleExams =
    categoryFilter === 'all'
      ? AVAILABLE_EXAMS
      : AVAILABLE_EXAMS.filter((e) => e.category === categoryFilter);

  const toggleExam = (id: string) => {
    setErrorMsg(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setErrorMsg('Please select at least 1 target exam to continue.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    const res = await savePreferences({
      selectedExamIds: selectedIds,
      stage: preferences.stage || 'both',
      level: preferences.level || 'intermediate',
      targetDate,
      dailyHours,
    });
    setSaving(false);
    if (res.success) {
      onSaved?.();
      onClose();
    } else {
      setErrorMsg(res.error || 'Could not save preferences.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
      className="fixed inset-0 z-50 bg-[#0c1a30]/65 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4 bg-[#F8FAFC] dark:bg-slate-950">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0c1a30] dark:bg-slate-800 text-teal-300 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="onboarding-modal-title" className="text-lg sm:text-xl font-extrabold text-[#0c1a30] dark:text-white">
                {t('onboarding.title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {t('onboarding.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close onboarding modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Category Filter Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0c1a30] dark:text-slate-200 uppercase tracking-wider">
                {t('onboarding.chooseExams')} ({selectedIds.length})
              </span>
              <span className="text-[11px] text-teal-700 dark:text-teal-300 font-semibold">
                {AVAILABLE_EXAMS.length} Exams Available
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  categoryFilter === 'all'
                    ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                }`}
              >
                {t('onboarding.filterAll')} ({AVAILABLE_EXAMS.length})
              </button>
              {EXAM_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === cat.id
                      ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500'
                  }`}
                >
                  {cat.shortLabel} ({AVAILABLE_EXAMS.filter((e) => e.category === cat.id).length})
                </button>
              ))}
            </div>

            {/* Selectable Exams Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-1">
              {visibleExams.map((exam) => {
                const selected = selectedIds.includes(exam.id);
                return (
                  <button
                    key={exam.id}
                    type="button"
                    onClick={() => toggleExam(exam.id)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      selected
                        ? 'border-[#1D4ED8] bg-blue-50/70 dark:bg-blue-950/50 text-[#0c1a30] dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {selected ? (
                      <CheckSquare className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0c1a30] dark:text-white truncate">{exam.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{exam.authority}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Exam Date & Daily Study Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0c1a30] dark:text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                <span>{t('onboarding.targetDate')}</span>
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-white bg-white dark:bg-slate-800 focus:outline-hidden focus:border-[#1D4ED8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#0c1a30] dark:text-slate-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700 dark:text-teal-300" />
                <span>
                  {t('onboarding.dailyHours')}: <strong className="tabular-nums">{dailyHours}h / day</strong>
                </span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {[2, 4, 6, 8, 10].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDailyHours(hrs)}
                    className={`py-2 rounded-xl border text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                      dailyHours === hrs
                        ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              {t('onboarding.skipBtn')}
            </button>
            <button
              type="submit"
              disabled={saving || selectedIds.length === 0}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{saving ? 'Saving...' : t('onboarding.saveBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
