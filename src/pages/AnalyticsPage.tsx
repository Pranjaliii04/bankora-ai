/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  calculateStudentAnalytics,
  DateRangeFilter,
  TopicAnalyticsItem,
  RecommendationItem,
} from '../utils/analyticsCalculations.ts';
import { getActiveTarget } from '../utils/targetStorage.ts';
import {
  BarChart3,
  TrendingUp,
  Clock,
  Target,
  AlertCircle,
  CheckCircle2,
  Play,
  Info,
  Layers,
  ArrowRight,
  Calculator,
  Brain,
  BookOpen,
  Timer,
  ShieldCheck,
  Zap,
  Filter,
  Flame,
  Award,
  ChevronRight,
  TrendingDown,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const { selectedExam, navigate } = useNavigation();
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  // Date Filter State: '7d' | '30d' | 'all'
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [topicTab, setTopicTab] = useState<'all' | 'strong' | 'needs_improvement' | 'insufficient'>('all');

  // Compute live analytics based on student's actual attempt logs
  const analytics = useMemo(() => {
    return calculateStudentAnalytics(userId, dateFilter);
  }, [userId, dateFilter]);

  // Active Target Coach Goal
  const activeTarget = useMemo(() => {
    return getActiveTarget(userId);
  }, [userId]);

  // Format seconds to mm:ss or hh:mm
  const formatDuration = (totalSeconds: number) => {
    if (totalSeconds <= 0) return '0m 00s';
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${seconds < 10 ? '0' : ''}${seconds}s`;
  };

  // Filtered topics according to topic matrix tab
  const displayedTopics = useMemo(() => {
    switch (topicTab) {
      case 'strong':
        return analytics.strongTopics;
      case 'needs_improvement':
        return analytics.needsImprovementTopics;
      case 'insufficient':
        return analytics.insufficientTopics;
      case 'all':
      default:
        return analytics.topics;
    }
  }, [topicTab, analytics]);

  return (
    <AppLayout
      pageTitle="Performance Analytics"
      pageDescription="Comprehensive diagnostic metrics, subject accuracy, topic strength classification, test pacing, and deterministic recommendations calibrated for banking examinations."
      breadcrumbs={[{ label: 'Analytics' }]}
    >
      <div className="space-y-8 max-w-6xl">
        {/* 1. TOP HEADER & DATE RANGE FILTER BAR */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded border border-blue-200 dark:border-blue-800 inline-flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
                <span>Deterministic Diagnostic Engine</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                {selectedExam.name} ({selectedExam.cadre})
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
              Performance Analytics &amp; Accuracy Tracking
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
              Calculated strictly from your completed practice sets and timed mock tests. No simulated or arbitrary metrics.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start lg:self-auto w-full lg:w-auto">
            {/* Date Range Selector Pills */}
            <div className="flex items-center gap-1 sm:gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold overflow-x-auto no-scrollbar">
              <span className="text-slate-400 pl-2 pr-1 hidden sm:inline-flex items-center gap-1 shrink-0">
                <Filter className="w-3.5 h-3.5" />
                <span>Range:</span>
              </span>
              <button
                type="button"
                onClick={() => setDateFilter('7d')}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl cursor-pointer transition-all whitespace-nowrap ${
                  dateFilter === '7d'
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Last 7 Days
              </button>
              <button
                type="button"
                onClick={() => setDateFilter('30d')}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl cursor-pointer transition-all whitespace-nowrap ${
                  dateFilter === '30d'
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Last 30 Days
              </button>
              <button
                type="button"
                onClick={() => setDateFilter('all')}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl cursor-pointer transition-all whitespace-nowrap ${
                  dateFilter === 'all'
                    ? 'bg-[#1D4ED8] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Time
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('/exam-readiness')}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>AI Exam Readiness Predictor</span>
              <ArrowRight className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            </button>
          </div>
        </div>

        {/* Active Target Banner */}
        {activeTarget && (
          <div className="bg-gradient-to-r from-[#0c1a30] via-blue-950 to-[#1D4ED8] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-900/60 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                <Target className="w-5 h-5 text-teal-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-400/20 text-teal-300 border border-teal-400/30 uppercase tracking-wider">
                    Active Target Calibrated
                  </span>
                  <span className="text-xs font-semibold text-blue-200">
                    {activeTarget.examName} ({activeTarget.stage})
                  </span>
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  Target: {activeTarget.targetScore}/{activeTarget.maxMarks} Marks · Goal: {activeTarget.targetOutcome}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/study-planner')}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-white text-[#0c1a30] hover:bg-blue-50 text-xs font-bold shrink-0 self-start sm:self-auto cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-xs"
            >
              <span>View Target Coach Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 2. OVERALL PERFORMANCE KPI CARDS */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
              <span>Overall Preparation Metrics</span>
            </h2>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
              Filter: {dateFilter === 'all' ? 'All Time' : dateFilter === '7d' ? 'Past 7 Days' : 'Past 30 Days'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Overall Accuracy */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Overall Accuracy</span>
                  <Target className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                </div>
                <div className="text-3xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                  {analytics.overallAccuracy !== null ? (
                    `${analytics.overallAccuracy}%`
                  ) : (
                    <span className="text-sm font-bold text-slate-400 dark:text-slate-500 font-sans">
                      Not available yet
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {analytics.totalAttempted > 0
                    ? `${analytics.totalCorrect} correct out of ${analytics.totalAttempted} attempted`
                    : 'Awaiting your first practice drill attempts'}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Benchmark Target:</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">≥ 80.0% Prelims</span>
              </div>
            </div>

            {/* 2. Questions Attempted vs Presented */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Questions Attempted</span>
                  <TrendingUp className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                </div>
                <div className="text-3xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                  {analytics.totalAttempted}
                  <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-1.5 font-sans">
                    / {analytics.totalPresented} presented
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{analytics.totalCorrect} Correct</span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">{analytics.totalIncorrect} Incorrect</span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="text-slate-400 dark:text-slate-500">{analytics.totalUnanswered} Skipped</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Attempt Rate:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono">
                  {analytics.totalPresented > 0
                    ? `${Math.round((analytics.totalAttempted / analytics.totalPresented) * 100)}%`
                    : '--'}
                </span>
              </div>
            </div>

            {/* 3. Average Pace & Time Logged */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Average Pace</span>
                  <Clock className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
                </div>
                <div className="text-3xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                  {analytics.overallAvgSecondsPerQuestion !== null
                    ? `${analytics.overallAvgSecondsPerQuestion}s`
                    : '--'}
                  <span className="text-xs font-normal text-slate-400 dark:text-slate-500 ml-1 font-sans">/ Q</span>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Total practice time: <strong className="text-slate-600 dark:text-slate-300">{formatDuration(analytics.totalDurationSeconds)}</strong>
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Ideal Speed:</span>
                <span className="font-semibold text-indigo-700 dark:text-indigo-400">≤ 60s per Question</span>
              </div>
            </div>

            {/* 4. Tests & Sessions Completed */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Completed Sessions</span>
                  <Award className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                </div>
                <div className="text-3xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                  {analytics.practiceSessionsCount + analytics.mockTestsCount}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  <strong className="text-slate-600 dark:text-slate-300">{analytics.practiceSessionsCount}</strong> topic sets · <strong className="text-slate-600 dark:text-slate-300">{analytics.mockTestsCount}</strong> mock tests
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Test Engine:</span>
                <span className="font-semibold text-purple-700 dark:text-purple-400">Timed TCS-iON</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. EMPTY STATE NOTICE (WHEN 0 ATTEMPTS RECORDED) */}
        {!analytics.hasAnyData && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-dashed border-slate-200 dark:border-slate-700 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                No Test or Practice Attempts Recorded Yet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Take your first practice drill in Quantitative Aptitude, Reasoning Ability, or English Language to calibrate your personal accuracy and pacing diagnostics.
              </p>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/practice/quant')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Start Quant Drills</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/practice/reasoning')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Brain className="w-3.5 h-3.5" />
                <span>Start Reasoning Drills</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/practice/english')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Start English Drills</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. SUBJECT-WISE ANALYTICS (3 DEDICATED CARDS) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Subject-Wise Sectional Performance
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Breakdown of questions attempted, correct/incorrect responses, accuracy %, and pacing per section.
              </p>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono hidden sm:inline">3 Core Sections</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Quantitative Aptitude */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                        Quantitative Aptitude
                      </h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">Prelims &amp; Mains</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                    {analytics.subjects.quant.accuracyPercentage !== null
                      ? `${analytics.subjects.quant.accuracyPercentage}%`
                      : 'Not available yet'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Section Accuracy</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono">
                      {analytics.subjects.quant.accuracyPercentage !== null
                        ? `${analytics.subjects.quant.accuracyPercentage}%`
                        : 'No attempts'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, analytics.subjects.quant.accuracyPercentage || 0)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Attempted / Total</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.quant.attemptedCount} / {analytics.subjects.quant.totalPresented}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Correct / Wrong</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      <span className="text-emerald-700 dark:text-emerald-400">{analytics.subjects.quant.correctCount}</span> /{' '}
                      <span className="text-rose-600 dark:text-rose-400">{analytics.subjects.quant.incorrectCount}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Sessions Done</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.quant.sessionsCompleted} sets
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Average Pace</div>
                    <div className="font-mono font-bold text-blue-700 dark:text-blue-400">
                      {analytics.subjects.quant.avgSecondsPerQuestion !== null
                        ? `${analytics.subjects.quant.avgSecondsPerQuestion}s/Q`
                        : '--'}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/practice/quant')}
                className="w-full py-2.5 min-h-[40px] px-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Practice Quant Drills</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Reasoning Ability */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold">
                      <Brain className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                        Reasoning Ability
                      </h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">Puzzles &amp; Analytical</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                    {analytics.subjects.reasoning.accuracyPercentage !== null
                      ? `${analytics.subjects.reasoning.accuracyPercentage}%`
                      : 'Not available yet'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Section Accuracy</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono">
                      {analytics.subjects.reasoning.accuracyPercentage !== null
                        ? `${analytics.subjects.reasoning.accuracyPercentage}%`
                        : 'No attempts'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, analytics.subjects.reasoning.accuracyPercentage || 0)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Attempted / Total</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.reasoning.attemptedCount} / {analytics.subjects.reasoning.totalPresented}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Correct / Wrong</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      <span className="text-emerald-700 dark:text-emerald-400">{analytics.subjects.reasoning.correctCount}</span> /{' '}
                      <span className="text-rose-600 dark:text-rose-400">{analytics.subjects.reasoning.incorrectCount}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Sessions Done</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.reasoning.sessionsCompleted} sets
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Average Pace</div>
                    <div className="font-mono font-bold text-teal-700 dark:text-teal-400">
                      {analytics.subjects.reasoning.avgSecondsPerQuestion !== null
                        ? `${analytics.subjects.reasoning.avgSecondsPerQuestion}s/Q`
                        : '--'}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/practice/reasoning')}
                className="w-full py-2.5 min-h-[40px] px-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Practice Reasoning Drills</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* English Language */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-bold">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                        English Language
                      </h4>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">Reading Comp &amp; Grammar</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">
                    {analytics.subjects.english.accuracyPercentage !== null
                      ? `${analytics.subjects.english.accuracyPercentage}%`
                      : 'Not available yet'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Section Accuracy</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono">
                      {analytics.subjects.english.accuracyPercentage !== null
                        ? `${analytics.subjects.english.accuracyPercentage}%`
                        : 'No attempts'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, analytics.subjects.english.accuracyPercentage || 0)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Attempted / Total</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.english.attemptedCount} / {analytics.subjects.english.totalPresented}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Correct / Wrong</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      <span className="text-emerald-700 dark:text-emerald-400">{analytics.subjects.english.correctCount}</span> /{' '}
                      <span className="text-rose-600 dark:text-rose-400">{analytics.subjects.english.incorrectCount}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Sessions Done</div>
                    <div className="font-mono font-bold text-[#0c1a30] dark:text-white">
                      {analytics.subjects.english.sessionsCompleted} sets
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Average Pace</div>
                    <div className="font-mono font-bold text-indigo-700 dark:text-indigo-400">
                      {analytics.subjects.english.avgSecondsPerQuestion !== null
                        ? `${analytics.subjects.english.avgSecondsPerQuestion}s/Q`
                        : '--'}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/practice/english')}
                className="w-full py-2.5 min-h-[40px] px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Practice English Drills</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. TOPIC-WISE STRENGTHS AND WEAKNESSES MATRIX */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Topic-Wise Strength &amp; Weakness Matrix
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Transparent threshold classification: Strong (≥75% with ≥3 Qs), Needs Improvement (&lt;60% with ≥3 Qs), Insufficient (&lt;3 Qs).
              </p>
            </div>

            {/* Matrix Tabs */}
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar gap-1">
              <button
                type="button"
                onClick={() => setTopicTab('all')}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                  topicTab === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                All Topics ({analytics.topics.length})
              </button>
              <button
                type="button"
                onClick={() => setTopicTab('strong')}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                  topicTab === 'strong' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Strong ({analytics.strongTopics.length})
              </button>
              <button
                type="button"
                onClick={() => setTopicTab('needs_improvement')}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                  topicTab === 'needs_improvement' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Needs Focus ({analytics.needsImprovementTopics.length})
              </button>
              <button
                type="button"
                onClick={() => setTopicTab('insufficient')}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg cursor-pointer transition-all whitespace-nowrap ${
                  topicTab === 'insufficient' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Insufficient (&lt;3 Qs) ({analytics.insufficientTopics.length})
              </button>
            </div>
          </div>

          {/* Topics List or Empty Table */}
          {displayedTopics.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                No Topics in this Category
              </h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
                Complete more topic practice sets across Quant, Reasoning, and English to populate this matrix.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {displayedTopics.map((topic, idx) => {
                let badgeClass = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                if (topic.status === 'strong') {
                  badgeClass = 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
                } else if (topic.status === 'needs_improvement') {
                  badgeClass = 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800';
                } else if (topic.status === 'insufficient') {
                  badgeClass = 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
                }

                const subjectBadge =
                  topic.subject === 'quant'
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : topic.subject === 'reasoning'
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                    : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300';

                return (
                  <div
                    key={`${topic.subject}_${topic.topicName}_${idx}`}
                    className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${subjectBadge}`}>
                            {topic.subject.toUpperCase()}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badgeClass}`}>
                            {topic.statusLabel}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                          {topic.topicName}
                        </h4>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold font-mono text-[#0c1a30] dark:text-white">
                          {topic.accuracyPercentage !== null ? `${topic.accuracyPercentage}%` : '--'}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500">
                          {topic.attemptedCount} attempted
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span>✓ <strong className="text-emerald-700 dark:text-emerald-400 font-mono">{topic.correctCount}</strong></span>
                        <span>✗ <strong className="text-rose-600 dark:text-rose-400 font-mono">{topic.incorrectCount}</strong></span>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/practice/${topic.subject}`)}
                        className="text-blue-700 dark:text-blue-400 hover:underline font-semibold cursor-pointer text-xs flex items-center gap-0.5 min-h-[36px]"
                      >
                        <span>Drill Topic</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. MOCK-TEST ANALYSIS & SCORE HISTORY CHART */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Mock-Test &amp; Sectional Assessment Log
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Evaluation history for timed simulations with negative marking penalties and completion times.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/mock-tests')}
              className="px-4 py-2 min-h-[40px] rounded-xl bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-transparent dark:border-purple-800 text-xs font-semibold cursor-pointer flex items-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch Mock Test</span>
            </button>
          </div>

          {/* Score History Trend Visualization (requires >= 2 tests) */}
          {analytics.completedMockTests.length >= 2 ? (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#0c1a30] dark:text-white">
                  Score Progression Over Completed Mock Tests
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  {analytics.completedMockTests.length} tests recorded
                </span>
              </div>

              {/* Responsive SVG Bar / Trend Chart */}
              <div className="h-36 w-full flex items-end gap-2 sm:gap-3 pt-4 px-2 overflow-x-auto">
                {analytics.completedMockTests.slice(0, 8).reverse().map((test, idx) => {
                  const percent = Math.min(100, Math.round((test.score / (test.maxScore || 1)) * 100));
                  return (
                    <div key={test.id || idx} className="flex-1 min-w-[36px] flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200 opacity-80 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {test.score} pt
                      </div>
                      <div
                        className="w-full max-w-[48px] bg-gradient-to-t from-purple-700 to-indigo-500 rounded-t-lg transition-all group-hover:from-purple-600 group-hover:to-indigo-400"
                        style={{ height: `${Math.max(12, percent)}%` }}
                        title={`${test.testTitle}: ${test.score}/${test.maxScore} pts (${test.accuracyPercentage}%)`}
                      />
                      <div className="text-[9px] font-mono text-slate-400 dark:text-slate-500 truncate max-w-[54px] text-center">
                        {new Date(test.completedAt).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 text-right">
                * Heights represent normalized score achieved relative to maximum marks.
              </div>
            </div>
          ) : analytics.completedMockTests.length === 1 ? (
            <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800 flex items-start gap-3 text-xs text-blue-800 dark:text-blue-200">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <strong>1 Completed Mock Test Logged:</strong> At least 2 completed mock tests are required to plot an objective score progression trend line. Complete a second test to unlock comparative charts.
              </div>
            </div>
          ) : (
            <div className="py-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto">
                <Timer className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white">
                No Mock Tests Completed in this Date Range
              </h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
                Sectional tests enforce real exam time limits (e.g. 10m or 20m) and official negative marking.
              </p>
            </div>
          )}

          {/* List of completed tests */}
          {analytics.completedMockTests.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                Attempt Details ({analytics.completedMockTests.length})
              </h4>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
                {analytics.completedMockTests.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 uppercase">
                          {t.subject.toUpperCase()} · {t.stage.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                          {new Date(t.completedAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#0c1a30] dark:text-white">
                        {t.testTitle}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 text-[10px] block">Score</span>
                        <span className="font-bold text-purple-800 dark:text-purple-300">
                          {t.score} / {t.maxScore} pts
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 text-[10px] block">Accuracy</span>
                        <span className="font-bold text-teal-700 dark:text-teal-400">
                          {t.accuracyPercentage}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 text-[10px] block">Attempted</span>
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {t.attemptedCount} / {t.totalQuestions}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 dark:text-slate-500 text-[10px] block">Time Taken</span>
                        <span className="font-bold text-indigo-700 dark:text-indigo-400">
                          {formatDuration(t.timeTakenSeconds || t.durationSeconds)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/mock-tests')}
                        className="px-3 py-1.5 min-h-[36px] rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-bold border border-teal-200 dark:border-teal-800 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        <span>Smart Analysis</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 7. TIME & ACCURACY PACING ANALYSIS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Average Pacing Breakdown Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Clock className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Pacing &amp; Speed Analysis
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300 font-medium">Overall Average Time Per Question</span>
                <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 text-sm shrink-0">
                  {analytics.overallAvgSecondsPerQuestion !== null
                    ? `${analytics.overallAvgSecondsPerQuestion} seconds`
                    : 'Awaiting Timing Logs'}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                  <span>Quantitative Aptitude Pace</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {analytics.subjects.quant.avgSecondsPerQuestion !== null
                      ? `${analytics.subjects.quant.avgSecondsPerQuestion}s / Q`
                      : '--'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                  <span>Reasoning Ability Pace</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {analytics.subjects.reasoning.avgSecondsPerQuestion !== null
                      ? `${analytics.subjects.reasoning.avgSecondsPerQuestion}s / Q`
                      : '--'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                  <span>English Language Pace</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {analytics.subjects.english.avgSecondsPerQuestion !== null
                      ? `${analytics.subjects.english.avgSecondsPerQuestion}s / Q`
                      : '--'}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-200">Examination Pacing Rule:</strong> In IBPS &amp; SBI Prelims, 100 questions must be answered within 60 minutes (36 seconds per question net average; 45–55s for Quant &amp; Reasoning, 25–35s for English).
              </div>
            </div>
          </div>

          {/* Recent Performance Change Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <TrendingUp className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Recent Historical Change (Trend)
              </h3>
            </div>

            {analytics.trend.hasSufficientData ? (
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">Accuracy Trajectory</span>
                    <span
                      className={`font-mono font-bold text-sm inline-flex items-center gap-1 ${
                        (analytics.trend.accuracyDelta || 0) >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {(analytics.trend.accuracyDelta || 0) >= 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {(analytics.trend.accuracyDelta || 0) > 0 ? '+' : ''}
                      {analytics.trend.accuracyDelta}%
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Earlier Sessions: {analytics.trend.earlierAccuracy}%</span>
                    <span>Recent Sessions: {analytics.trend.recentAccuracy}%</span>
                  </div>
                </div>

                {analytics.trend.earlierAvgPace !== null && analytics.trend.recentAvgPace !== null && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">Pacing Trajectory</span>
                      <span className="font-mono font-bold text-sm text-indigo-700 dark:text-indigo-400 text-right">
                        {analytics.trend.recentAvgPace}s/Q
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                          ({(analytics.trend.paceDeltaSeconds || 0) <= 0 ? 'Faster by ' : 'Slower by '}
                          {Math.abs(analytics.trend.paceDeltaSeconds || 0)}s)
                        </span>
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Earlier Pace: {analytics.trend.earlierAvgPace}s/Q</span>
                      <span>Recent Pace: {analytics.trend.recentAvgPace}s/Q</span>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Calculated by partitioning your {analytics.trend.attemptCount} completed practice sessions into chronological halves.
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Insufficient History for Trend Comparison
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
                  At least 4 completed practice sessions are required to calculate comparative accuracy and speed shifts over time.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 8. PERSONALIZED DETERMINISTIC RECOMMENDATIONS */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Targeted Preparation Recommendations
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Deterministic guidance derived strictly from your real topic accuracy, pacing thresholds, and session counts.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">Rule-Based Guidance</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.recommendations.map((rec) => {
              const borderClass =
                rec.priority === 'high'
                  ? 'border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-950/40'
                  : rec.priority === 'medium'
                  ? 'border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/40'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60';

              const badgeColor =
                rec.priority === 'high'
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  : rec.priority === 'medium'
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';

              return (
                <div
                  key={rec.id}
                  className={`p-5 rounded-2xl border ${borderClass} flex flex-col justify-between space-y-4`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${badgeColor}`}>
                        {rec.priority.toUpperCase()} PRIORITY
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    </div>

                    <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white leading-snug">
                      {rec.title}
                    </h4>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rec.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(rec.actionPath)}
                    className="w-full py-2.5 min-h-[40px] px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                  >
                    <span>{rec.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
