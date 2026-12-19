/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  Calendar,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Award,
  BookOpen,
  ArrowUpRight,
  Sparkles,
  BarChart3,
  Target,
  Info,
  Play
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useStudyTasks } from '../context/TaskContext.tsx';
import { calculateStudentAnalytics } from '../utils/analyticsCalculations.ts';
import { getAuthenticSyllabusProgress, getAuthenticStreak } from '../utils/studentProgress.ts';
import { getActiveTarget } from '../utils/targetStorage.ts';

interface ExamTab {
  id: string;
  name: string;
  stage: string;
  targetFocus: string;
}

const EXAM_PRESETS: ExamTab[] = [
  {
    id: 'sbi-po',
    name: 'SBI PO 2026',
    stage: 'Prelims Focus',
    targetFocus: 'Speed Drills · High-Level Puzzles',
  },
  {
    id: 'ibps-po',
    name: 'IBPS PO 2026',
    stage: 'Prelims & Mains',
    targetFocus: 'Data Interpretation · Sectional Speed',
  },
  {
    id: 'ibps-rrb-po',
    name: 'IBPS RRB PO',
    stage: 'Scale I Officer',
    targetFocus: 'Arithmetic Word Problems · Syllogism',
  },
];

export const DashboardPreview: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { navigate } = useNavigation();
  const { tasks } = useStudyTasks();
  const [activeExam, setActiveExam] = useState<string>('sbi-po');

  const currentExam = EXAM_PRESETS.find((e) => e.id === activeExam) || EXAM_PRESETS[0];

  // Authentic calculations
  const syllabus = useMemo(() => {
    const isPrelims = currentExam.stage.toLowerCase().includes('prelims');
    return getAuthenticSyllabusProgress(
      user?.id || 'guest',
      tasks,
      currentExam.id,
      isPrelims ? 'prelims' : 'both'
    );
  }, [user?.id, tasks, currentExam.id, currentExam.stage]);

  const streak = useMemo(() => {
    return getAuthenticStreak(user?.id || 'guest', tasks);
  }, [user?.id, tasks]);

  const studentAnalytics = useMemo(() => {
    return calculateStudentAnalytics(user?.id || 'guest', 'all');
  }, [user?.id]);

  const activeTarget = useMemo(() => {
    return getActiveTarget(user?.id || 'guest');
  }, [user?.id]);

  // Real completed practice modules from authentic syllabus catalog
  const completedModulesCount = syllabus.modulesSummary.completedModules;
  const totalModulesCount = syllabus.modulesSummary.totalModules;

  // Pace formatting
  const formattedPace =
    studentAnalytics.overallAvgSecondsPerQuestion !== null
      ? `${studentAnalytics.overallAvgSecondsPerQuestion}s / Question`
      : '-- / Question';

  const paceSubtext =
    studentAnalytics.overallAvgSecondsPerQuestion !== null
      ? studentAnalytics.overallAvgSecondsPerQuestion <= 45
        ? 'Optimal for Prelims speed'
        : 'Focus on question elimination'
      : 'Calibrates after first drill';

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden">
      {/* Top Bar of Student Dashboard Window */}
      <div className="bg-[#0c1a30] dark:bg-slate-950 px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-white border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
          </div>
          <span className="text-xs text-slate-300 font-medium ml-2">
            {isAuthenticated ? 'Your Active Aspirant Workspace' : 'Aspirant Workspace Preview'}
          </span>
          <span className="text-slate-500 text-xs hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-xs text-teal-400 font-medium hidden sm:inline">
            {isAuthenticated ? 'Live Student Record' : 'Sample Exam Track'}
          </span>
        </div>

        {/* Exam Switcher Tabs */}
        <div className="flex items-center flex-wrap bg-slate-900/90 p-0.5 rounded-lg border border-slate-700/60 text-xs">
          {EXAM_PRESETS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveExam(tab.id)}
              className={`px-2.5 sm:px-3 py-1 rounded-md font-medium transition-all cursor-pointer ${
                activeExam === tab.id
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* Distinction Badge: Live vs Demo Preview */}
      {!isAuthenticated && (
        <div className="bg-blue-50/90 dark:bg-blue-950/40 border-b border-blue-200/80 dark:border-blue-900/60 px-4 sm:px-6 py-2.5 flex items-center justify-between text-xs text-blue-900 dark:text-blue-200">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[10px] uppercase tracking-wider bg-blue-200 dark:bg-blue-900 text-blue-900 dark:text-blue-100 px-2 py-0.5 rounded">
              Sample Preview
            </span>
            <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">
              Demonstration layout. Sign in to record live attempts and view your authentic progress.
            </span>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-white underline cursor-pointer shrink-0"
          >
            Sign in to track live &rarr;
          </button>
        </div>
      )}

      {/* Dashboard Body */}
      <div className="p-4 sm:p-6 lg:p-7 bg-[#F8FAFC] dark:bg-slate-950/60 space-y-6">
        {/* Upper Grid: Study Progress + Exam Preparation Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Main Progress Overview (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white flex items-center gap-2">
                    <span>Subject-wise Syllabus Progress</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span>{currentExam.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-700 dark:text-teal-300 font-medium">{currentExam.stage}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums">
                    {syllabus.overallPercentage}%
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Total Coverage
                  </span>
                </div>
              </div>

              {/* Progress Bars for Core Subjects */}
              <div className="space-y-3.5">
                {/* Quant */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>Quantitative Aptitude</span>
                    <span className="text-slate-600 dark:text-slate-300 font-mono">
                      {syllabus.subjects.quant.percentage}% Completed
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8] rounded-full transition-all duration-500"
                      style={{ width: `${syllabus.subjects.quant.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Data Interpretation &amp; Arithmetic</span>
                    <span>
                      {syllabus.subjects.quant.completedTopicsCount} /{' '}
                      {syllabus.subjects.quant.totalTopicsCount} Topics
                    </span>
                  </div>
                </div>

                {/* Reasoning */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>Reasoning Ability</span>
                    <span className="text-slate-600 dark:text-slate-300 font-mono">
                      {syllabus.subjects.reasoning.percentage}% Completed
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all duration-500"
                      style={{ width: `${syllabus.subjects.reasoning.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Puzzles &amp; Seating Arrangements</span>
                    <span>
                      {syllabus.subjects.reasoning.completedTopicsCount} /{' '}
                      {syllabus.subjects.reasoning.totalTopicsCount} Topics
                    </span>
                  </div>
                </div>

                {/* English */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>English Language</span>
                    <span className="text-slate-600 dark:text-slate-300 font-mono">
                      {syllabus.subjects.english.percentage}% Completed
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${syllabus.subjects.english.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>Reading Comprehension &amp; Grammar</span>
                    <span>
                      {syllabus.subjects.english.completedTopicsCount} /{' '}
                      {syllabus.subjects.english.totalTopicsCount} Topics
                    </span>
                  </div>
                </div>

                {/* General & Banking Awareness */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    <span>General &amp; Banking Awareness (Mains)</span>
                    <span className="text-slate-600 dark:text-slate-300 font-mono">
                      {syllabus.subjects.generalAwareness.percentage}% Completed
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 rounded-full transition-all duration-500"
                      style={{ width: `${syllabus.subjects.generalAwareness.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>RBI Circulars &amp; Financial Terms</span>
                    <span>
                      {syllabus.subjects.generalAwareness.completedTopicsCount} /{' '}
                      {syllabus.subjects.generalAwareness.totalTopicsCount} Topics
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <span>
                  {syllabus.isAvailable ? (
                    completedModulesCount > 0
                      ? `${completedModulesCount} of ${totalModulesCount} practice modules completed`
                      : `0 of ${totalModulesCount} practice modules completed (No practice completed yet)`
                  ) : (
                    'Practice modules unavailable'
                  )}
                </span>
              </span>
              <span className="text-blue-700 dark:text-blue-400 font-medium">{currentExam.targetFocus}</span>
            </div>
          </div>

          {/* Target Exam Preparation Card (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
                  Target Exam Card
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded">
                  2026 Cycle
                </span>
              </div>

              <h4 className="text-lg font-bold text-[#0c1a30] dark:text-white mb-1">
                {activeTarget ? activeTarget.examName : currentExam.name} Preparation Track
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                Structured path tailored to the negative marking scheme (-0.25) and sectional time limits.
              </p>

              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Practice Pace</div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white mt-0.5 font-mono">
                    {formattedPace}
                  </div>
                  <div className="text-[10px] text-teal-700 dark:text-teal-300 font-medium">
                    {paceSubtext}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Streak</div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white mt-0.5 font-mono">
                    {streak.displayLabel}
                  </div>
                  <div className="text-[10px] text-blue-700 dark:text-blue-400 font-medium truncate" title={streak.subText}>
                    {streak.subText}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100/80 dark:border-blue-900/60 text-xs text-blue-900 dark:text-blue-200 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  <span>Adaptive Study Recommendation</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {completedModulesCount === 0
                    ? 'Start with a foundational 10-question drill in Simplification or Syllogisms to calibrate your accuracy baseline.'
                    : 'Target error elimination on moderate-difficulty word problems to widen your cutoff margin.'}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Current Phase</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {completedModulesCount >= 10 ? 'Speed & Accuracy Calibration' : 'Foundation Building'}
              </span>
            </div>
          </div>
        </div>

        {/* Lower Section: Practice & Recommended Drills */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                Recommended Practice Drills
              </h3>
            </div>
            <button
              onClick={() => navigate('/practice/quant')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Explore all modules &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Practice Item 1 */}
            <div className="p-3.5 rounded-lg border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 transition-colors bg-white dark:bg-slate-950/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-medium text-teal-700 dark:text-teal-300">Logical Reasoning</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    20 mins
                  </span>
                </div>
                <h5 className="text-sm font-semibold text-[#0c1a30] dark:text-white mb-1">
                  Reasoning: Puzzles &amp; Syllogisms
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Timed sectional simulation with instantaneous detailed explanations.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-teal-700 dark:text-teal-300 font-medium">Ready to start</span>
                <button
                  onClick={() => navigate('/practice/reasoning')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center cursor-pointer"
                >
                  Start <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            </div>

            {/* Practice Item 2 */}
            <div className="p-3.5 rounded-lg border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 transition-colors bg-white dark:bg-slate-950/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-medium text-blue-700 dark:text-blue-400">Speed Calculation</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    15 mins
                  </span>
                </div>
                <h5 className="text-sm font-semibold text-[#0c1a30] dark:text-white mb-1">
                  Quant: Approximation &amp; Series
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  25 Rapid-fire questions to build automatic calculation instincts.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-teal-700 dark:text-teal-300 font-medium">Daily Target</span>
                <button
                  onClick={() => navigate('/practice/quant')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center cursor-pointer"
                >
                  Start <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            </div>

            {/* Practice Item 3 */}
            <div className="p-3.5 rounded-lg border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 transition-colors bg-white dark:bg-slate-950/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span className="font-medium text-indigo-700 dark:text-indigo-400">Exam Readiness</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    Predictor
                  </span>
                </div>
                <h5 className="text-sm font-semibold text-[#0c1a30] dark:text-white mb-1">
                  AI Exam Readiness Assessment
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Analyze cutoff clearance probability and section-wise readiness based on your actual scores.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Readiness Coach</span>
                <button
                  onClick={() => navigate('/exam-readiness')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 flex items-center cursor-pointer"
                >
                  Check <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
