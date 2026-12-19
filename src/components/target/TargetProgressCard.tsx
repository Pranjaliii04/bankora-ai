/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { StudentTarget } from '../../types/targetCoach.ts';
import { useStudyTasks } from '../../context/TaskContext.tsx';
import { getSectionalTestHistory } from '../../utils/practiceStorage.ts';
import { calculateStudentAnalytics } from '../../utils/analyticsCalculations.ts';
import {
  Target,
  Trophy,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Edit2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Award,
} from 'lucide-react';

interface TargetProgressCardProps {
  target: StudentTarget;
  onEdit: () => void;
  onToggleStatus: (status: 'active' | 'completed' | 'paused') => void;
  onOpenPlan: () => void;
  onOpenCoach: () => void;
}

export const TargetProgressCard: React.FC<TargetProgressCardProps> = ({
  target,
  onEdit,
  onToggleStatus,
  onOpenPlan,
  onOpenCoach,
}) => {
  const { tasks } = useStudyTasks();

  // 1. Calculate real mock history from saved tests
  const sectionalMocks = useMemo(() => {
    const list = getSectionalTestHistory(target.userId);
    return list.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }, [target.userId]);

  const latestMock = sectionalMocks.length > 0 ? sectionalMocks[0] : null;
  const previousMock = sectionalMocks.length > 1 ? sectionalMocks[1] : null;

  // Actual score to display: either latest completed mock test, or self-reported currentMockScore
  const actualLatestScore = latestMock
    ? Number(latestMock.score.toFixed(2))
    : target.currentMockScore !== null && target.currentMockScore !== undefined
    ? Number(target.currentMockScore)
    : null;

  // Score improvement trend
  const scoreImprovement = useMemo(() => {
    if (latestMock && previousMock) {
      return Number((latestMock.score - previousMock.score).toFixed(2));
    }
    return null;
  }, [latestMock, previousMock]);

  // Days remaining calculation
  const daysRemaining = useMemo(() => {
    if (!target.targetExamDate) return null;
    const examTime = new Date(target.targetExamDate).getTime();
    const nowTime = new Date().setHours(0, 0, 0, 0);
    const diff = Math.ceil((examTime - nowTime) / (1000 * 60 * 60 * 24));
    return diff;
  }, [target.targetExamDate]);

  // Task completion calculation from real TaskContext
  const totalPlannedTasks = tasks.length;
  const completedPlannedTasks = tasks.filter((t) => t.completed).length;
  const taskProgressPercent = totalPlannedTasks > 0
    ? Math.round((completedPlannedTasks / totalPlannedTasks) * 100)
    : 0;

  // Real student weak areas from analytics
  const analytics = useMemo(() => {
    return calculateStudentAnalytics(target.userId, 'all');
  }, [target.userId]);

  const weakTopics = useMemo(() => {
    if (analytics.needsImprovementTopics.length > 0) {
      return analytics.needsImprovementTopics.slice(0, 3).map((t) => t.topicName);
    }
    return target.weakSubjects || [];
  }, [analytics.needsImprovementTopics, target.weakSubjects]);

  // Score gap
  const scoreGap = actualLatestScore !== null
    ? Math.max(0, Number((target.targetScore - actualLatestScore).toFixed(1)))
    : null;

  // Next recommended action
  const nextRecommendedAction = useMemo(() => {
    if (actualLatestScore === null) {
      return {
        label: 'Take a Diagnostic Mock Test',
        sub: 'Establish your true score baseline under timed exam conditions',
        path: '/mock-tests',
      };
    }
    if (analytics.needsImprovementTopics.length > 0) {
      const topWeak = analytics.needsImprovementTopics[0];
      return {
        label: `Strengthen ${topWeak.topicName}`,
        sub: `Accuracy is currently ${topWeak.accuracyPercentage}%. Target 90%+ on untimed drills.`,
        path: `/practice/${topWeak.subject}`,
      };
    }
    return {
      label: 'Execute Today’s Scheduled Tasks',
      sub: 'Maintain daily discipline to steadily close the target score gap',
      path: '#study-tasks',
    };
  }, [actualLatestScore, analytics.needsImprovementTopics]);

  return (
    <div className="bg-gradient-to-br from-[#0c1a30] via-[#0f2442] to-[#1D4ED8] rounded-3xl p-4 sm:p-6 lg:p-7 text-white shadow-md border border-blue-900/40 dark:border-slate-700/60 relative overflow-hidden space-y-5 sm:space-y-6">
      {/* Background Accent Graphics */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-32 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header Row: Target Title, Exam Stage & Action Controls */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 tracking-wide uppercase">
              Active Target
            </span>
            <span className="text-xs font-semibold text-blue-200">
              {target.examName} · {target.stage} Stage
            </span>
            {target.status === 'paused' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Paused
              </span>
            )}
            {target.status === 'completed' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Achieved
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-mono">
              {target.targetScore} <span className="text-sm font-normal text-blue-200">/ {target.maxMarks} marks</span>
            </h3>
            <span className="text-xs text-slate-300 font-medium">
              Goal: {target.targetOutcome}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPlan}
            className="px-3.5 py-2 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span>Study Plan</span>
          </button>

          <button
            type="button"
            onClick={onOpenCoach}
            className="px-3.5 py-2 min-h-[38px] rounded-xl bg-teal-500 hover:bg-teal-600 text-[#0c1a30] text-xs font-bold shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0c1a30]" />
            <span>Ask AI Coach</span>
          </button>

          <button
            type="button"
            onClick={onEdit}
            className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all cursor-pointer"
            title="Edit Target Parameters"
            aria-label="Edit Target Parameters"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          {target.status === 'active' ? (
            <button
              type="button"
              onClick={() => onToggleStatus('paused')}
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-amber-500/20 text-white/80 hover:text-amber-300 transition-all cursor-pointer"
              title="Pause Target"
              aria-label="Pause Target"
            >
              <Pause className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleStatus('active')}
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-emerald-500/20 text-white/80 hover:text-emerald-300 transition-all cursor-pointer"
              title="Resume Target"
              aria-label="Resume Target"
            >
              <Play className="w-4 h-4" />
            </button>
          )}

          {target.status !== 'completed' && (
            <button
              type="button"
              onClick={() => onToggleStatus('completed')}
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-emerald-500/20 text-white/80 hover:text-emerald-300 transition-all cursor-pointer"
              title="Mark as Completed"
              aria-label="Mark as Completed"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1: Latest Actual Mock Score */}
        <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-xs text-blue-200">
            <span>Latest Mock Score</span>
            <Trophy className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-white font-mono">
              {actualLatestScore !== null ? `${actualLatestScore}` : '—'}
            </span>
            {actualLatestScore !== null && (
              <span className="text-[11px] text-blue-300">/ {target.maxMarks}</span>
            )}
          </div>
          <div className="text-[11px] text-slate-300 pt-1">
            {latestMock ? (
              <span className="text-teal-300 flex items-center gap-1 font-medium">
                Verified test record
              </span>
            ) : actualLatestScore !== null ? (
              'Self-reported baseline'
            ) : (
              <span className="text-amber-300">Diagnostic needed</span>
            )}
          </div>
        </div>

        {/* Metric 2: Score Gap & Trend */}
        <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-xs text-blue-200">
            <span>Score Gap to Target</span>
            <TrendingUp className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-white font-mono">
              {scoreGap !== null ? `${scoreGap}` : '—'}
            </span>
            <span className="text-[11px] text-blue-300">marks to go</span>
          </div>
          <div className="text-[11px] text-slate-300 pt-1">
            {scoreImprovement !== null ? (
              <span
                className={`font-bold ${
                  scoreImprovement >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {scoreImprovement >= 0 ? `+${scoreImprovement}` : scoreImprovement} vs last mock
              </span>
            ) : (
              <span>Take another mock to track trend</span>
            )}
          </div>
        </div>

        {/* Metric 3: Target Exam Countdown */}
        <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-xs text-blue-200">
            <span>Target Exam Date</span>
            <Calendar className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-white font-mono">
              {daysRemaining !== null
                ? daysRemaining > 0
                  ? `${daysRemaining}d`
                  : 'Today'
                : 'Flexible'}
            </span>
            <span className="text-[11px] text-blue-300">
              {daysRemaining !== null ? 'remaining' : 'timeline'}
            </span>
          </div>
          <div className="text-[11px] text-slate-300 pt-1">
            {target.targetExamDate ? target.targetExamDate : 'Notification awaited'}
          </div>
        </div>

        {/* Metric 4: Tasks Progress */}
        <div className="bg-white/10 backdrop-blur-xs p-4 rounded-2xl border border-white/10 space-y-1">
          <div className="flex items-center justify-between text-xs text-blue-200">
            <span>Planned Tasks</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-white font-mono">
              {completedPlannedTasks} / {totalPlannedTasks}
            </span>
            <span className="text-[11px] text-teal-300 font-bold">{taskProgressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-teal-400 rounded-full transition-all duration-300"
              style={{ width: `${taskProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: Current Weak Areas & Recommended Action */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-white/10">
        {/* Left: Weak Subjects & Preparation Level */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-blue-200 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            <span>Target Focus & Weak Topics</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {weakTopics.length > 0 ? (
              weakTopics.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs font-medium border border-white/15"
                >
                  {topic}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-300">No weak topics logged.</span>
            )}
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-200 border border-blue-400/30">
              Level: {target.preparationLevel}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-200 border border-teal-400/30">
              {target.dailyHours} hrs/day
            </span>
          </div>
        </div>

        {/* Right: Next Recommended Action */}
        <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/15 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-teal-300 uppercase tracking-wider block">
              Next Priority Action
            </span>
            <h5 className="text-xs font-bold text-white">{nextRecommendedAction.label}</h5>
            <p className="text-[11px] text-slate-300 line-clamp-1">{nextRecommendedAction.sub}</p>
          </div>
          <a
            href={nextRecommendedAction.path}
            className="px-3 py-1.5 rounded-xl bg-white text-[#0c1a30] hover:bg-blue-50 text-xs font-bold shrink-0 transition-colors inline-flex items-center gap-1 shadow-xs"
          >
            <span>Start</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
