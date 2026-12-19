/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  StudentTarget,
  TargetExam,
  TargetStage,
  PreparationLevel,
  WeakSubject,
  TargetOutcome,
} from '../../types/targetCoach.ts';
import {
  X,
  Target,
  Calendar,
  Clock,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Award,
} from 'lucide-react';

interface SetTargetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (target: StudentTarget) => void;
  initialTarget?: StudentTarget | null;
  userId: string;
}

const EXAMS: TargetExam[] = [
  'IBPS PO',
  'IBPS Clerk',
  'IBPS SO',
  'SBI PO',
  'SBI Clerk',
  'SBI CBO',
  'IBPS RRB PO',
  'IBPS RRB Clerk',
  'IDBI JAM',
  'RBI Grade B',
  'RBI Grade A',
  'RBI Assistant',
  'NABARD Grade A',
  'SEBI Grade A',
  'SIDBI Grade A',
  'NICL AO',
  'NICL Assistant',
  'NIACL AO',
  'NIACL Assistant',
  'LIC AAO',
  'LIC ADO',
  'OICL AO',
  'UIIC AO',
  'GIC Scale I',
];

const STAGES: TargetStage[] = ['Prelims', 'Mains', 'Both'];

const LEVELS: PreparationLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

const WEAK_SUBJECT_OPTIONS: WeakSubject[] = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'General Awareness',
  'Computer Knowledge',
];

const OUTCOMES: TargetOutcome[] = [
  'Improve speed',
  'Improve accuracy',
  'Clear the exam',
  'Improve overall performance',
];

export const SetTargetModal: React.FC<SetTargetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTarget,
  userId,
}) => {
  const [examName, setExamName] = useState<TargetExam>('IBPS PO');
  const [stage, setStage] = useState<TargetStage>('Prelims');
  const [targetScore, setTargetScore] = useState<number>(72);
  const [maxMarks, setMaxMarks] = useState<number>(100);
  const [targetExamDate, setTargetExamDate] = useState<string>('');
  const [currentMockScore, setCurrentMockScore] = useState<string>('');
  const [dailyHours, setDailyHours] = useState<number>(4);
  const [preparationLevel, setPreparationLevel] = useState<PreparationLevel>('Intermediate');
  const [weakSubjects, setWeakSubjects] = useState<WeakSubject[]>(['Quantitative Aptitude']);
  const [targetOutcome, setTargetOutcome] = useState<TargetOutcome>('Clear the exam');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-adjust default max marks when exam or stage changes
  useEffect(() => {
    if (!initialTarget) {
      if (examName.includes('RRB') && stage === 'Prelims') {
        setMaxMarks(80);
        if (targetScore > 80) setTargetScore(58);
      } else if (stage === 'Prelims') {
        setMaxMarks(100);
        if (targetScore > 100) setTargetScore(72);
      } else if (stage === 'Mains') {
        setMaxMarks(200);
        if (targetScore < 100) setTargetScore(135);
      } else {
        setMaxMarks(100);
      }
    }
  }, [examName, stage, initialTarget]);

  // Populate initial values on edit
  useEffect(() => {
    if (initialTarget) {
      setExamName(initialTarget.examName);
      setStage(initialTarget.stage);
      setTargetScore(initialTarget.targetScore);
      setMaxMarks(initialTarget.maxMarks);
      setTargetExamDate(initialTarget.targetExamDate || '');
      setCurrentMockScore(
        initialTarget.currentMockScore !== null && initialTarget.currentMockScore !== undefined
          ? String(initialTarget.currentMockScore)
          : ''
      );
      setDailyHours(initialTarget.dailyHours);
      setPreparationLevel(initialTarget.preparationLevel);
      setWeakSubjects(initialTarget.weakSubjects || []);
      setTargetOutcome(initialTarget.targetOutcome);
    } else {
      setExamName('IBPS PO');
      setStage('Prelims');
      setTargetScore(72);
      setMaxMarks(100);
      setTargetExamDate('');
      setCurrentMockScore('');
      setDailyHours(4);
      setPreparationLevel('Intermediate');
      setWeakSubjects(['Quantitative Aptitude']);
      setTargetOutcome('Clear the exam');
    }
    setErrors({});
  }, [initialTarget, isOpen]);

  if (!isOpen) return null;

  const toggleWeakSubject = (sub: WeakSubject) => {
    setWeakSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!targetScore || targetScore <= 0) {
      newErrors.targetScore = 'Target score must be greater than 0.';
    } else if (targetScore > maxMarks) {
      newErrors.targetScore = `Target score cannot exceed maximum marks (${maxMarks}).`;
    }

    if (!maxMarks || maxMarks <= 0) {
      newErrors.maxMarks = 'Maximum marks must be greater than 0.';
    }

    if (!dailyHours || dailyHours < 1 || dailyHours > 16) {
      newErrors.dailyHours = 'Daily study time should be between 1 and 16 hours.';
    }

    if (currentMockScore !== '') {
      const numCurrent = Number(currentMockScore);
      if (isNaN(numCurrent) || numCurrent < 0) {
        newErrors.currentMockScore = 'Current score must be 0 or a positive number.';
      } else if (numCurrent > maxMarks) {
        newErrors.currentMockScore = `Current score cannot exceed maximum marks (${maxMarks}).`;
      }
    }

    if (targetExamDate) {
      const selected = new Date(targetExamDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        newErrors.targetExamDate = 'Exam date must be today or in the future.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedCurrent = currentMockScore.trim() !== '' ? Number(currentMockScore) : null;

    const targetPayload: StudentTarget = {
      id: initialTarget ? initialTarget.id : 'target_' + Date.now().toString(36),
      userId,
      examName,
      stage,
      targetScore: Number(targetScore),
      maxMarks: Number(maxMarks),
      targetExamDate: targetExamDate.trim() || undefined,
      currentMockScore: parsedCurrent,
      dailyHours: Number(dailyHours),
      preparationLevel,
      weakSubjects,
      targetOutcome,
      status: initialTarget ? initialTarget.status : 'active',
      createdAt: initialTarget ? initialTarget.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(targetPayload);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#0c1a30]/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0c1a30] to-[#1D4ED8] p-5 sm:p-6 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
              <Target className="w-5 h-5 text-teal-300" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold">
                {initialTarget ? 'Edit Preparation Target' : 'Set My Banking Exam Target'}
              </h3>
              <p className="text-xs text-blue-100">
                Calibrate your goal for AI-guided study planning, pacing, and achievement tracking.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* 1. Target Exam & Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Target Exam <span className="text-rose-500">*</span>
              </label>
              <select
                value={examName}
                onChange={(e) => setExamName(e.target.value as TargetExam)}
                className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-[#0c1a30] dark:text-white focus:outline-hidden focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/50 transition-all cursor-pointer"
              >
                {EXAMS.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Target Stage <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 min-h-[42px]">
                {STAGES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStage(st)}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      stage === st
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Target Score & Maximum Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Target Score (Marks) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max={maxMarks}
                step="0.25"
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold text-[#0c1a30] dark:text-white focus:outline-hidden focus:border-[#1D4ED8] ${
                  errors.targetScore ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                }`}
                placeholder="e.g. 72"
              />
              {errors.targetScore && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.targetScore}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Maximum Marks <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="20"
                max="300"
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold text-[#0c1a30] dark:text-white focus:outline-hidden focus:border-[#1D4ED8] ${
                  errors.maxMarks ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                }`}
                placeholder="100 or 200"
              />
              {errors.maxMarks && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.maxMarks}
                </p>
              )}
            </div>
          </div>

          {/* 3. Target Exam Date & Current Mock Score */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Target Exam Date <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8] ${
                    errors.targetExamDate ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
              </div>
              {errors.targetExamDate && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.targetExamDate}
                </p>
              )}
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1">
                Leave blank if official notification date is not yet announced.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Current Mock Score <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
              </label>
              <input
                type="number"
                min="0"
                max={maxMarks}
                step="0.25"
                value={currentMockScore}
                onChange={(e) => setCurrentMockScore(e.target.value)}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] ${
                  errors.currentMockScore ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'
                }`}
                placeholder="e.g. 54.5"
              />
              {errors.currentMockScore && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.currentMockScore}
                </p>
              )}
              <span className="text-[11px] text-slate-400 dark:text-slate-500 block mt-1">
                If unknown, the coach will use your diagnostic mock test history.
              </span>
            </div>
          </div>

          {/* 4. Daily Study Time Available & Preparation Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Daily Study Hours Available <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="12"
                  step="0.5"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
                <span className="w-14 text-center px-2 py-1 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#1D4ED8] dark:text-blue-300 font-bold text-xs rounded-lg shrink-0">
                  {dailyHours}h
                </span>
              </div>
              {errors.dailyHours && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.dailyHours}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Current Preparation Level <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 min-h-[40px]">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPreparationLevel(lvl)}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      preparationLevel === lvl
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Weak Subjects */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Weak Subjects / Focus Sections <span className="text-slate-400 dark:text-slate-500 font-normal">(Select all that apply)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {WEAK_SUBJECT_OPTIONS.map((sub) => {
                const isChecked = weakSubjects.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleWeakSubject(sub)}
                    className={`min-h-[40px] p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                      isChecked
                        ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <span>{sub}</span>
                    {isChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Target Outcome */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Target Outcome <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OUTCOMES.map((out) => (
                <button
                  key={out}
                  type="button"
                  onClick={() => setTargetOutcome(out)}
                  className={`min-h-[40px] p-2.5 rounded-xl border text-center text-xs font-semibold transition-all cursor-pointer ${
                    targetOutcome === out
                      ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 shadow-2xs'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {out}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
            >
              <Target className="w-4 h-4" />
              <span>{initialTarget ? 'Update Target' : 'Save & Set Target'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
