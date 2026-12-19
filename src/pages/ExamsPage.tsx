/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import {
  usePreferences,
  AVAILABLE_EXAMS,
  EXAM_CATEGORIES,
  ExamSectorCategory,
  PreparationStage,
  PreparationLevel
} from '../context/PreferencesContext.tsx';
import {
  CheckSquare,
  Square,
  CheckCircle2,
  Calendar,
  ArrowRight,
  AlertCircle,
  Info,
} from 'lucide-react';

export const ExamsPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { preferences, savePreferences } = usePreferences();

  // Local form state initialized with saved preferences
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>(preferences.selectedExamIds);
  const [stage, setStage] = useState<PreparationStage>(preferences.stage);
  const [level, setLevel] = useState<PreparationLevel>(preferences.level);
  const [targetDate, setTargetDate] = useState<string>(preferences.targetDate || '');
  const [dailyHours, setDailyHours] = useState<number>(preferences.dailyHours || 4);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Restore when preferences change
  useEffect(() => {
    setSelectedExamIds(preferences.selectedExamIds);
    setStage(preferences.stage);
    setLevel(preferences.level);
    setTargetDate(preferences.targetDate || '');
    setDailyHours(preferences.dailyHours || 4);
  }, [preferences]);

  const [sectorFilter, setSectorFilter] = useState<'all' | ExamSectorCategory>('all');

  const visibleExams =
    sectorFilter === 'all'
      ? AVAILABLE_EXAMS
      : AVAILABLE_EXAMS.filter((e) => e.category === sectorFilter);

  const handleToggleExam = (id: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setSelectedExamIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSelectAll = () => {
    setErrorMessage(null);
    if (selectedExamIds.length === AVAILABLE_EXAMS.length) {
      setSelectedExamIds(['sbi-po']);
    } else {
      setSelectedExamIds(AVAILABLE_EXAMS.map((e) => e.id));
    }
  };

  const handleSave = async (redirectAfter = false) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (selectedExamIds.length === 0) {
      setErrorMessage('Please select at least one target examination before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await savePreferences({
        selectedExamIds,
        stage,
        level,
        targetDate,
        dailyHours,
      });

      if (result.success) {
        setSuccessMessage('Your exam preferences and study parameters were saved successfully.');
        if (redirectAfter) {
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
        }
      } else {
        setErrorMessage(result.error || 'Failed to save preferences.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred while saving your preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout
      pageTitle="Target Exam Selection &amp; Study Preferences"
      pageDescription="Customize your preparation track across Public Sector Banks, RRBs, RBI &amp; Regulatory Bodies, Insurance (NICL, LIC, NIACL, OICL, UIIC), and Private/Co-op Banks."
      breadcrumbs={[{ label: 'Exam Preferences' }]}
    >
      <div className="space-y-8 max-w-6xl">
        {/* Status Messages */}
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-3 animate-in fade-in duration-150"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="font-medium">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm flex items-start gap-3 animate-in fade-in duration-150"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="font-medium">{successMessage}</div>
          </div>
        )}

        {/* Section 1: Target Examinations Multi-Selection */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-bold text-[#0c1a30] dark:text-white flex items-center gap-2">
                <span>1. Select Your Target Examinations</span>
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  · {selectedExamIds.length} Selected
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose from all {AVAILABLE_EXAMS.length} Banking, RRB, Regulatory, Insurance, and Cooperative exams.
              </p>
            </div>

            <button
              onClick={handleSelectAll}
              type="button"
              className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              {selectedExamIds.length === AVAILABLE_EXAMS.length
                ? 'Reset to Default'
                : `Select All ${AVAILABLE_EXAMS.length} Exams`}
            </button>
          </div>

          {/* Sector Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSectorFilter('all')}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                sectorFilter === 'all'
                  ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              All ({AVAILABLE_EXAMS.length})
            </button>
            {EXAM_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSectorFilter(cat.id)}
                className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  sectorFilter === cat.id
                    ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white border-[#0c1a30] dark:border-[#1D4ED8]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
                }`}
              >
                {cat.label} ({AVAILABLE_EXAMS.filter((e) => e.category === cat.id).length})
              </button>
            ))}
          </div>

          {/* Selectable Exam Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleExams.map((exam) => {
              const isSelected = selectedExamIds.includes(exam.id);
              return (
                <div
                  key={exam.id}
                  onClick={() => handleToggleExam(exam.id)}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-6 border transition-all cursor-pointer flex flex-col justify-between select-none ${
                    isSelected
                      ? 'border-[#1D4ED8] dark:border-blue-500 ring-2 ring-[#1D4ED8]/20 dark:ring-blue-500/20 shadow-md bg-blue-50/20 dark:bg-blue-950/30'
                      : 'border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div>
                        <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wide">
                          {exam.authority}
                        </span>
                        <h3 className="text-xl font-extrabold text-[#0c1a30] dark:text-white mt-0.5">
                          {exam.name}
                        </h3>
                      </div>

                      <div className="shrink-0 mt-0.5">
                        {isSelected ? (
                          <div className="w-6 h-6 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center shadow-2xs">
                            <CheckSquare className="w-4 h-4 fill-current text-white" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-lg border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 flex items-center justify-center hover:border-slate-400">
                            <Square className="w-4 h-4 text-transparent" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Cadre: {exam.cadre}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                      {exam.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className={`font-semibold ${isSelected ? 'text-[#1D4ED8] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`}>
                      {isSelected ? 'Included in Study Track' : 'Click to Select'}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                      {isSelected ? 'Active' : 'Optional'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Preparation Parameters (Stage, Level, Target Date) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-7">
          <div>
            <h2 className="text-lg font-bold text-[#0c1a30] dark:text-white mb-1">
              2. Preparation Parameters &amp; Goals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize your preparation stage, current proficiency, and optional exam timing milestone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
            {/* 2.1 Preparation Stage */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Target Evaluation Stage
              </label>
              <div className="space-y-2">
                {[
                  { id: 'prelims', title: 'Prelims Only', desc: 'Focus strictly on speed, basic calculations & sectional cutoffs' },
                  { id: 'mains', title: 'Mains Only', desc: 'Advanced multi-variable puzzles, deep DI & descriptive writing' },
                  { id: 'both', title: 'Prelims and Mains (Recommended)', desc: 'Balanced dual-phase preparation covering speed and advanced logic' },
                ].map((item) => (
                  <label
                    key={item.id}
                    onClick={() => setStage(item.id as PreparationStage)}
                    className={`block p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      stage === item.id
                        ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-[#0c1a30] dark:text-white ring-1 ring-[#1D4ED8] dark:ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                      {stage === item.id && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed block">
                      {item.desc}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 2.2 Preparation Level */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Current Preparation Level
              </label>
              <div className="space-y-2">
                {[
                  { id: 'beginner', title: 'Beginner', desc: 'Starting preparation; learning formulas, grammar rules & puzzle types' },
                  { id: 'intermediate', title: 'Intermediate', desc: 'Familiar with syllabus; focusing on speed, accuracy & negative marking' },
                  { id: 'advanced', title: 'Advanced', desc: 'Consistent mock attempts; targeting high score buffer above past cutoffs' },
                ].map((item) => (
                  <label
                    key={item.id}
                    onClick={() => setLevel(item.id as PreparationLevel)}
                    className={`block p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      level === item.id
                        ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 font-semibold text-[#0c1a30] dark:text-white ring-1 ring-[#1D4ED8] dark:ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-slate-900 dark:text-white">{item.title}</span>
                      {level === item.id && (
                        <span className="w-2 h-2 rounded-full bg-[#1D4ED8] dark:bg-blue-400" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed block">
                      {item.desc}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 2.3 Optional Target Date */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Target Exam Date <span className="text-slate-400 dark:text-slate-500 font-normal lowercase">(optional)</span>
              </label>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Provide an optional target date if your official examination date has been scheduled or if you have a personal milestone in mind.
                </p>

                <div className="space-y-1.5">
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 min-h-[42px] text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8]"
                    />
                  </div>
                  {targetDate && (
                    <button
                      type="button"
                      onClick={() => setTargetDate('')}
                      className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
                    >
                      Clear target date (leave unknown)
                    </button>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                  Note: Official notifications dictate actual exam dates. Bankora AI does not invent or assume dates.
                </div>
              </div>
            </div>
          </div>

          {/* Storage & Privacy Note */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Persistence Notice:</strong> Your selected preferences are currently persisted locally on this device under your student account. They will automatically be migrated once the cloud database integration is provisioned.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {selectedExamIds.length === 0 ? (
                <span className="text-rose-600 dark:text-rose-400 font-semibold">Select at least 1 examination to enable saving</span>
              ) : (
                <span>Ready to apply preferences to your dashboard</span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                disabled={isSaving || selectedExamIds.length === 0}
                onClick={() => handleSave(false)}
                className="flex-1 sm:flex-none px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Preferences'}
              </button>

              <button
                type="button"
                disabled={isSaving || selectedExamIds.length === 0}
                onClick={() => handleSave(true)}
                className="flex-1 sm:flex-none px-6 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>Save &amp; Continue to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
