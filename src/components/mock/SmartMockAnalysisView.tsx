/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MinusCircle,
  TrendingUp,
  Target,
  Sparkles,
  BookOpen,
  Brain,
  Calculator,
  ArrowRight,
  RotateCcw,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  Filter,
  Eye,
  Check,
  Plus,
  Zap,
  BarChart2,
  FileCheck,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  HelpCircle,
  ListTodo,
  ExternalLink,
  Sliders,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';
import { useStudyTasks, TaskSubject, TaskPriority } from '../../context/TaskContext.tsx';
import { SectionalTestAttempt, PracticeSubject, QuestionReviewItem, PracticeDifficulty } from '../../types/practice.ts';
import { StudentTarget } from '../../types/targetCoach.ts';
import { getActiveTarget } from '../../utils/targetStorage.ts';
import { getSectionalTestHistory } from '../../utils/practiceStorage.ts';
import {
  diagnoseMockPerformance,
  calculateTopicMetrics,
  calculateDifficultyMetrics,
  calculateSectionBreakdowns,
  generateMockImprovementPlan,
} from '../../utils/mockAnalysisCalculations.ts';
import {
  MockPerformanceDiagnosis,
  AiMockCoachCommentary,
  PersonalizedImprovementPlan,
  ImprovementPlanTask,
} from '../../types/mockAnalysis.ts';
import { getTodayDateString } from '../../utils/dailyCoachStorage.ts';
import { submitAnswerKeyReport } from '../../utils/answerEvaluation.ts';
import {
  ALL_STATES_CUTOFFS,
  CUTOFF_CATEGORIES,
  CUTOFF_EXAMS_LIST,
  CutoffCategory,
  CutoffExamId,
  evaluateMockCutoffGap,
  getSavedStateCutoffPref,
  mapAppExamCodeToCutoffId,
  saveStateCutoffPref,
} from '../../data/stateCutoffsData.ts';

interface SmartMockAnalysisViewProps {
  attempt: SectionalTestAttempt;
  onRetakeTest?: () => void;
  onBackToCatalog?: () => void;
  className?: string;
}

export const SmartMockAnalysisView: React.FC<SmartMockAnalysisViewProps> = ({
  attempt,
  onRetakeTest,
  onBackToCatalog,
  className = '',
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const { navigate, selectedExam } = useNavigation();
  const { addTask } = useStudyTasks();

  // State-Wise Cutoff Gap Comparison State (persisted per user preference)
  const initialPref = useMemo(() => getSavedStateCutoffPref(), []);
  const [cutoffExamId, setCutoffExamId] = useState<CutoffExamId>(() =>
    attempt.examCode
      ? mapAppExamCodeToCutoffId(attempt.examCode)
      : initialPref.examId || mapAppExamCodeToCutoffId(selectedExam?.id)
  );
  const [cutoffStateName, setCutoffStateName] = useState<string>(initialPref.state);
  const [cutoffCategory, setCutoffCategory] = useState<CutoffCategory>(initialPref.category);

  const cutoffEvaluation = useMemo(() => {
    return evaluateMockCutoffGap({
      rawScore: attempt.score,
      rawMaxScore: attempt.maxScore,
      examId: cutoffExamId,
      stateName: cutoffStateName,
      category: cutoffCategory,
      stage: attempt.stage === 'mains' ? 'mains' : 'prelims',
    });
  }, [attempt.score, attempt.maxScore, attempt.stage, cutoffExamId, cutoffStateName, cutoffCategory]);

  // Active student target
  const activeTarget: StudentTarget | null = useMemo(() => {
    return getActiveTarget(userId);
  }, [userId]);

  // All historical attempts for this student (excluding current if already stored)
  const allHistory: SectionalTestAttempt[] = useMemo(() => {
    const list = getSectionalTestHistory(userId);
    return list.filter((a) => a.id !== attempt.id);
  }, [userId, attempt.id]);

  // Detailed Calculated Diagnosis
  const diagnosis: MockPerformanceDiagnosis = useMemo(() => {
    return diagnoseMockPerformance(attempt, allHistory, activeTarget);
  }, [attempt, allHistory, activeTarget]);

  // Topic metrics
  const topicMetrics = useMemo(() => {
    return calculateTopicMetrics(attempt.questionReviews || []);
  }, [attempt.questionReviews]);

  // Difficulty metrics
  const difficultyMetrics = useMemo(() => {
    return calculateDifficultyMetrics(attempt.questionReviews || []);
  }, [attempt.questionReviews]);

  // Section breakdown
  const sectionBreakdown = useMemo(() => {
    return calculateSectionBreakdowns(attempt);
  }, [attempt]);

  // Active review filter tab
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'correct' | 'skipped'>('all');

  // AI Coach state
  const [aiCommentary, setAiCommentary] = useState<AiMockCoachCommentary | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Personalized Improvement Plan state
  const [isPlanModalOpen, setIsPlanModalOpen] = useState<boolean>(false);
  const [improvementPlan, setImprovementPlan] = useState<PersonalizedImprovementPlan>(() =>
    generateMockImprovementPlan(attempt, diagnosis, activeTarget)
  );
  const [planTasksToInclude, setPlanTasksToInclude] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    improvementPlan.recommendedTasks.forEach((t) => {
      initial[t.id] = t.included;
    });
    return initial;
  });
  const [planSuccessNotice, setPlanSuccessNotice] = useState<string | null>(null);

  // Question Answer Key Report State
  const [reportModalQuestion, setReportModalQuestion] = useState<QuestionReviewItem | null>(null);
  const [reportReason, setReportReason] = useState<string>('Incorrect Answer Key');
  const [reportComment, setReportComment] = useState<string>('');
  const [reportSuccessNotice, setReportSuccessNotice] = useState<string | null>(null);

  const handleSubmitQuestionReport = () => {
    if (!reportModalQuestion) return;
    submitAnswerKeyReport({
      questionId: reportModalQuestion.questionId,
      questionText: reportModalQuestion.questionText,
      topicName: reportModalQuestion.topicName,
      selectedAnswer:
        reportModalQuestion.selectedOptionIndex !== null
          ? reportModalQuestion.options[reportModalQuestion.selectedOptionIndex] || 'None'
          : 'Skipped',
      correctAnswerExpected:
        reportModalQuestion.options[reportModalQuestion.correctOptionIndex] || 'Option',
      reason: reportReason,
      studentComment: reportComment.trim(),
      userId,
    });
    setReportSuccessNotice(
      `Issue report filed for "${reportModalQuestion.topicName || 'Question'}". Our curriculum audit team will review this key.`
    );
    setReportModalQuestion(null);
    setTimeout(() => setReportSuccessNotice(null), 5000);
  };

  // Comparison State
  const [selectedCompareAttemptId, setSelectedCompareAttemptId] = useState<string>(
    allHistory[0]?.id || ''
  );
  const compareAttempt: SectionalTestAttempt | undefined = useMemo(() => {
    return allHistory.find((a) => a.id === selectedCompareAttemptId);
  }, [allHistory, selectedCompareAttemptId]);

  // Fetch or trigger AI Coach commentary on mount
  useEffect(() => {
    let isMounted = true;
    const fetchAiCoach = async () => {
      setIsAiLoading(true);
      setAiError(null);
      try {
        const res = await fetch('/api/mock-analysis/ai-coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attempt,
            diagnosis,
            activeTarget,
          }),
        });

        if (!res.ok) {
          throw new Error('Coach service temporarily unavailable');
        }

        const data = await res.json();
        if (isMounted && data.commentary) {
          setAiCommentary(data.commentary);
        }
      } catch (err: unknown) {
        if (isMounted) {
          setAiError('Personalized AI commentary is currently running in diagnostic verified mode.');
        }
      } finally {
        if (isMounted) {
          setIsAiLoading(false);
        }
      }
    };

    fetchAiCoach();
    return () => {
      isMounted = false;
    };
  }, [attempt, diagnosis, activeTarget]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Percentage score
  const percentageScore = useMemo(() => {
    return attempt.maxScore > 0 ? Number(((attempt.score / attempt.maxScore) * 100).toFixed(1)) : 0;
  }, [attempt.score, attempt.maxScore]);

  // Average time per attempted question
  const avgSecondsPerAttemptedQ = useMemo(() => {
    return attempt.attemptedCount > 0 ? Math.round(attempt.timeTakenSeconds / attempt.attemptedCount) : 0;
  }, [attempt.timeTakenSeconds, attempt.attemptedCount]);

  // Filtered Question Reviews
  const filteredQuestions = useMemo(() => {
    const list = attempt.questionReviews || [];
    switch (reviewFilter) {
      case 'correct':
        return list.filter((q) => q.isCorrect);
      case 'incorrect':
        return list.filter((q) => q.selectedOptionIndex !== null && !q.isCorrect);
      case 'skipped':
        return list.filter((q) => q.selectedOptionIndex === null);
      case 'all':
      default:
        return list;
    }
  }, [attempt.questionReviews, reviewFilter]);

  // Filter count badges
  const filterCounts = useMemo(() => {
    const list = attempt.questionReviews || [];
    return {
      all: list.length,
      correct: list.filter((q) => q.isCorrect).length,
      incorrect: list.filter((q) => q.selectedOptionIndex !== null && !q.isCorrect).length,
      skipped: list.filter((q) => q.selectedOptionIndex === null).length,
    };
  }, [attempt.questionReviews]);

  // Practice shortcut router
  const handlePracticeTopic = (topicName: string, subject?: PracticeSubject) => {
    const subj = subject || attempt.subject;
    if (subj === 'quant') navigate('/practice/quant');
    else if (subj === 'reasoning') navigate('/practice/reasoning');
    else if (subj === 'english') navigate('/practice/english');
    else {
      const lower = topicName.toLowerCase();
      if (lower.includes('syllogism') || lower.includes('puzzle') || lower.includes('inequal') || lower.includes('coding') || lower.includes('blood')) {
        navigate('/practice/reasoning');
      } else if (lower.includes('error') || lower.includes('cloze') || lower.includes('reading') || lower.includes('para')) {
        navigate('/practice/english');
      } else {
        navigate('/practice/quant');
      }
    }
  };

  // Confirm and Add Improvement Plan to Study Planner
  const handleConfirmPlan = async () => {
    const todayStr = getTodayDateString();
    let addedCount = 0;

    for (const task of improvementPlan.recommendedTasks) {
      if (planTasksToInclude[task.id]) {
        try {
          await addTask({
            title: task.title,
            subject: task.subject as TaskSubject,
            date: todayStr,
            durationMinutes: task.durationMinutes,
            priority: task.priority as TaskPriority,
            notes: `[Mock Remediation: ${task.reason}] Target: ${task.questionTarget} Qs`,
            completed: false,
          });
          addedCount++;
        } catch (err) {
          console.warn('Failed to add plan task to context:', err);
        }
      }
    }

    setPlanSuccessNotice(`Successfully added ${addedCount} targeted task${addedCount === 1 ? '' : 's'} to your Study Planner!`);
    setTimeout(() => {
      setIsPlanModalOpen(false);
      setPlanSuccessNotice(null);
    }, 2200);
  };

  return (
    <div className={`space-y-8 ${className}`}>
      {/* 1. TOP RESULT & SCORE HERO BANNER */}
      <div className="bg-[#0c1a30] text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase tracking-wider">
                Smart Mock Analysis
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-xs text-slate-300 font-semibold">
                {attempt.stage.toUpperCase()} Test Evaluation
              </span>
              {diagnosis.isPreliminary && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Preliminary (1st Attempt)
                </span>
              )}
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {attempt.testTitle}
            </h2>
            <p className="text-xs text-slate-400">
              Completed on {new Date(attempt.completedAt).toLocaleString()} · Evaluated with TCS-iON marking rules (+{attempt.markingScheme.correctMark.toFixed(2)} / -{attempt.markingScheme.negativeMark.toFixed(2)})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onBackToCatalog && (
              <button
                type="button"
                onClick={onBackToCatalog}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                Mock Catalog
              </button>
            )}

            {onRetakeTest && (
              <button
                type="button"
                onClick={onRetakeTest}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake Test</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsPlanModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create My Improvement Plan</span>
            </button>
          </div>
        </div>

        {/* METRICS KPI CARDS (AUTHENTIC CALCULATED STATS) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Final Score */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Total Score
            </span>
            <div className="text-2xl font-black text-teal-300 font-mono">
              {attempt.score}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              out of {attempt.maxScore} ({percentageScore}%)
            </div>
          </div>

          {/* Accuracy */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Overall Accuracy
            </span>
            <div className="text-2xl font-black text-blue-400 font-mono">
              {attempt.accuracyPercentage}%
            </div>
            <div className="text-[11px] text-slate-400">
              {attempt.correctCount} of {attempt.attemptedCount} attempted
            </div>
          </div>

          {/* Correct */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Correct
            </span>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {attempt.correctCount}
            </div>
            <div className="text-[11px] text-emerald-400 font-mono">
              +{(attempt.correctCount * attempt.markingScheme.correctMark).toFixed(2)} raw pts
            </div>
          </div>

          {/* Incorrect & Negative Penalty */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Incorrect / Penalty
            </span>
            <div className="text-2xl font-black text-rose-400 font-mono">
              {attempt.incorrectCount}
            </div>
            <div className="text-[11px] text-rose-400 font-mono">
              -{diagnosis.negativeMarkPenalty} pts penalty
            </div>
          </div>

          {/* Skipped */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Skipped / Left
            </span>
            <div className="text-2xl font-black text-slate-300 font-mono">
              {attempt.unansweredCount}
            </div>
            <div className="text-[11px] text-slate-400">
              0.00 penalty risk
            </div>
          </div>

          {/* Time & Pace */}
          <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Time &amp; Avg Pace
            </span>
            <div className="text-xl sm:text-2xl font-black text-amber-300 font-mono">
              {formatTime(attempt.timeTakenSeconds)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {avgSecondsPerAttemptedQ}s / attempted Q
            </div>
          </div>
        </div>

        {/* COMPARISON WITH PREVIOUS TEST (IF AVAILABLE) */}
        {diagnosis.historicalComparison?.hasComparison && (
          <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 font-medium">Comparison vs Previous Attempt:</span>
              <span
                className={`font-bold font-mono px-2 py-0.5 rounded flex items-center gap-1 ${
                  diagnosis.historicalComparison.scoreDelta >= 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {diagnosis.historicalComparison.scoreDelta >= 0 ? '+' : ''}
                {diagnosis.historicalComparison.scoreDelta} Marks
              </span>
              <span
                className={`font-semibold font-mono px-2 py-0.5 rounded ${
                  diagnosis.historicalComparison.accuracyDelta >= 0
                    ? 'text-teal-300'
                    : 'text-amber-300'
                }`}
              >
                {diagnosis.historicalComparison.accuracyDelta >= 0 ? '+' : ''}
                {diagnosis.historicalComparison.accuracyDelta}% Accuracy
              </span>
            </div>

            <span className="text-slate-400 text-[11px]">
              Calculated on actual saved submission logs
            </span>
          </div>
        )}
      </div>

      {/* 1.5. ALL-INDIA STATE-WISE CUTOFF GAP VERDICT CARD */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border shadow-xs space-y-4 ${
          cutoffEvaluation.isCleared
            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800'
            : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span
                className={`px-2.5 py-0.5 rounded border ${
                  cutoffEvaluation.isCleared
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-rose-600 text-white border-rose-700'
                }`}
              >
                {cutoffEvaluation.isCleared ? 'Cutoff Cleared' : 'Cutoff Shortfall Alert'}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {cutoffEvaluation.examName} ({cutoffEvaluation.stage === 'mains' ? 'Mains' : 'Prelims'}) · {cutoffStateName} ({cutoffCategory})
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-[#0c1a30] dark:text-white leading-snug">
              {cutoffEvaluation.verdictHeadline}
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Your normalized score is <strong className="font-mono text-[#0c1a30] dark:text-white tabular-nums">{cutoffEvaluation.scaledScore}</strong> / {cutoffEvaluation.cutoffMaxMarks} against your state&apos;s <strong className="font-mono text-[#0c1a30] dark:text-white tabular-nums">{cutoffEvaluation.cutoffMarks}</strong> cutoff mark ({cutoffEvaluation.scorePercentage}% raw test score).
              {!cutoffEvaluation.isCleared &&
                ` Avoiding ${Math.max(1, Math.ceil(cutoffEvaluation.deficitMarks / 1.25))} unforced wrong guesses helps close this ${cutoffEvaluation.deficitMarks}-mark gap.`}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center shrink-0">
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Scaled Score</span>
              <span className="text-base font-black font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                {cutoffEvaluation.scaledScore}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">State Cutoff</span>
              <span className="text-base font-black font-mono text-[#0c1a30] dark:text-white tabular-nums">
                {cutoffEvaluation.cutoffMarks}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                {cutoffEvaluation.isCleared ? 'Lead' : 'Less By'}
              </span>
              <span
                className={`text-base font-black font-mono tabular-nums ${
                  cutoffEvaluation.isCleared
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {cutoffEvaluation.isCleared
                  ? `+${cutoffEvaluation.surplusMarks}`
                  : `-${cutoffEvaluation.deficitMarks}`}
              </span>
            </div>
          </div>
        </div>

        {/* Inline Exam / State / Category Switcher */}
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              Exam Benchmark
            </label>
            <select
              value={cutoffExamId}
              onChange={(e) => {
                const nextExam = e.target.value as CutoffExamId;
                setCutoffExamId(nextExam);
                saveStateCutoffPref({
                  examId: nextExam,
                  state: cutoffStateName,
                  category: cutoffCategory,
                });
              }}
              className="w-full p-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer"
            >
              {CUTOFF_EXAMS_LIST.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              Your State / UT (All India)
            </label>
            <select
              value={cutoffStateName}
              onChange={(e) => {
                const nextState = e.target.value;
                setCutoffStateName(nextState);
                saveStateCutoffPref({
                  examId: cutoffExamId,
                  state: nextState,
                  category: cutoffCategory,
                });
              }}
              className="w-full p-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer"
            >
              {ALL_STATES_CUTOFFS.map((st) => (
                <option key={st.state} value={st.state}>
                  {st.state} ({st.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
              Category
            </label>
            <select
              value={cutoffCategory}
              onChange={(e) => {
                const nextCat = e.target.value as CutoffCategory;
                setCutoffCategory(nextCat);
                saveStateCutoffPref({
                  examId: cutoffExamId,
                  state: cutoffStateName,
                  category: nextCat,
                });
              }}
              className="w-full p-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer"
            >
              {CUTOFF_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. TARGET PROGRESS & GAP CALIBRATION BANNER */}
      {diagnosis.targetComparison.hasTarget && activeTarget && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                Exam Target Benchmark
              </span>
              <span className="text-xs font-semibold text-slate-700">
                {activeTarget.examName} ({activeTarget.stage})
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-[#0c1a30]">
              Target Goal: {activeTarget.targetScore} / {activeTarget.maxMarks} Marks · Latest Score: {attempt.score} Marks
            </h3>

            <p className="text-xs text-slate-500 leading-relaxed">
              {diagnosis.targetComparison.targetMilestoneMessage} {diagnosis.targetComparison.scaleNote}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            {diagnosis.targetComparison.daysRemaining !== null && (
              <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <div className="text-[10px] uppercase font-bold text-slate-400">Exam Countdown</div>
                <div className="text-sm font-black text-[#0c1a30] font-mono">
                  {diagnosis.targetComparison.daysRemaining} Days
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/study-planner')}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <span>View Target Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3. PERFORMANCE DIAGNOSIS (ACCURACY, SPEED, WEAKNESSES) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Strongest & Weakest Areas */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Subject &amp; Topic Diagnosis
            </h3>
          </div>

          <div className="space-y-3">
            {/* Strongest */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                Strongest Topic in Test
              </span>
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                {diagnosis.strongestArea ? diagnosis.strongestArea.name : 'General Questions'}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400">
                {diagnosis.strongestArea
                  ? `${diagnosis.strongestArea.accuracy}% accuracy (${diagnosis.strongestArea.sampleSize} Qs attempted)`
                  : 'Maintain steady pace'}
              </div>
            </div>

            {/* Weakest */}
            <div className="p-3.5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1">
              <span className="text-[10px] font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                Weakest Topic (Priority Focus)
              </span>
              <div className="text-sm font-bold text-rose-900 dark:text-rose-100">
                {diagnosis.weakestArea ? diagnosis.weakestArea.name : 'None critically weak'}
              </div>
              <div className="text-xs text-rose-700 dark:text-rose-400">
                {diagnosis.weakestArea
                  ? `${diagnosis.weakestArea.accuracy}% accuracy (${diagnosis.weakestArea.sampleSize} Qs attempted)`
                  : 'Solid consistency across all tested topics'}
              </div>
            </div>
          </div>
        </div>

        {/* Speed vs Accuracy Balance */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Speed vs. Accuracy Calibration
            </h3>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 dark:text-slate-400">Pacing Speed:</span>
              <span className="font-bold text-slate-800 dark:text-white">{diagnosis.speedAccuracyDiagnosis.speedStatus} ({avgSecondsPerAttemptedQ}s/Q)</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 dark:text-slate-400">Accuracy Precision:</span>
              <span className="font-bold text-slate-800 dark:text-white">{diagnosis.speedAccuracyDiagnosis.accuracyStatus} ({attempt.accuracyPercentage}%)</span>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
              {diagnosis.speedAccuracyDiagnosis.summary}
            </div>
          </div>
        </div>

        {/* Negative Marking & Trap Audit */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Penalty &amp; Trap Questions
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Negative Marks Incurred:</span>
              <span className="font-extrabold text-rose-600 dark:text-rose-400 font-mono">-{diagnosis.negativeMarkPenalty} pts</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Unforced Errors (Wrong):</span>
              <span className="font-extrabold text-slate-800 dark:text-white font-mono">{attempt.incorrectCount} questions</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 dark:text-slate-400">Skipped (Zero Risk):</span>
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">{attempt.unansweredCount} questions</span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
              {attempt.incorrectCount > 0
                ? `Eliminating negative penalty losses would have raised your score to ${(attempt.score + diagnosis.negativeMarkPenalty).toFixed(2)} marks.`
                : 'Excellent mark discipline: zero negative marks incurred in this test!'}
            </p>
          </div>
        </div>
      </div>

      {/* 4. AI MOCK-TEST COACH SECTION */}
      <div className="bg-gradient-to-br from-slate-900 via-[#0c1a30] to-blue-950 text-white rounded-3xl p-6 sm:p-8 border border-blue-900/60 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-300 border border-teal-400/30 uppercase tracking-wider">
                <Sparkles className="w-3 h-3 text-teal-300" />
                <span>AI Mock-Test Coach</span>
              </span>

              {aiCommentary?.isLiveAi ? (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Live Gemini 3.8 Analysis
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                  Bankora Verified Engine
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white">
              Personalized Performance Breakdown &amp; Next Actions
            </h3>
            <p className="text-xs text-slate-400 max-w-xl">
              Honest, data-grounded insights analyzing where raw marks were won, where penalties were lost, and how to calibrate for your next mock.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsPlanModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-black shadow-xs cursor-pointer transition-all shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Apply Improvement Plan</span>
          </button>
        </div>

        {isAiLoading ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-teal-400 border-t-transparent animate-spin mx-auto" />
            <div className="text-xs text-slate-400">
              Analyzing question times, penalty deductions, and target gap milestones...
            </div>
          </div>
        ) : aiCommentary ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. What Went Well */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                <span>What Went Well</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                {aiCommentary.whatWentWell.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            {/* 2. Where Lost Marks */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Where Marks Were Lost</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                {aiCommentary.whereLostMarks.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            {/* 3. Prioritized Topics */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-2">
              <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                <span>Priority Topics to Drill</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                {aiCommentary.prioritizedTopics.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>

            {/* 4. Speed & Accuracy Balance */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-1.5">
              <div className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Speed vs. Accuracy Strategy</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {aiCommentary.speedAccuracyBalance}
              </p>
            </div>

            {/* 5. What to Do Differently in Next Mock */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-1.5">
              <div className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
                <span>Next Mock Tactical Change</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {aiCommentary.nextMockAdvice}
              </p>
            </div>

            {/* 6. Step Toward Saved Target */}
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/80 space-y-1.5">
              <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Next Step Toward Target Score</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {aiCommentary.nextTargetStep}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-800/60 rounded-2xl text-xs text-slate-400">
            {aiError || 'Diagnostic commentary is ready.'}
          </div>
        )}
      </div>

      {/* 5. TOPIC-WISE & DIFFICULTY BREAKDOWN TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
              Topic &amp; Difficulty Breakdown
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Based on actual question metadata
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Topic Performance List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Topic Breakdown ({topicMetrics.length} Topics Tested)
            </h4>
            <div className="space-y-2">
              {topicMetrics.map((top) => (
                <div
                  key={top.topicName}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0c1a30] dark:text-white truncate">
                        {top.topicName}
                      </span>
                      {top.status === 'insufficient_sample' ? (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          1 Q (Preliminary)
                        </span>
                      ) : top.accuracyPercentage >= 75 ? (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                          Strong
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 font-semibold">
                          Needs Practice
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {top.correctCount} correct · {top.incorrectCount} incorrect · {top.totalQuestions} total
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    <span className="text-sm font-extrabold font-mono text-slate-800 dark:text-white">
                      {top.accuracyPercentage}%
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePracticeTopic(top.topicName)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer transition-colors"
                    >
                      Practice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Accuracy by Difficulty Level
            </h4>
            <div className="space-y-3">
              {difficultyMetrics.map((diff) => (
                <div
                  key={diff.difficulty}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2"
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800 dark:text-white">
                      {diff.difficulty} Questions ({diff.totalQuestions} Qs)
                    </span>
                    <span className="font-mono font-extrabold text-[#0c1a30] dark:text-white">
                      {diff.accuracyPercentage}% ({diff.correctCount}/{diff.attemptedCount} attempted)
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        diff.difficulty === 'Easy'
                          ? 'bg-emerald-500'
                          : diff.difficulty === 'Moderate'
                          ? 'bg-blue-600'
                          : 'bg-purple-600'
                      }`}
                      style={{ width: `${diff.accuracyPercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6. QUESTION-BY-QUESTION REVIEW WITH VERIFIED EXPLANATIONS */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
              Question-by-Question Detailed Review
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect original questions, your recorded choices, verified correct answers, and step-by-step solutions.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reviewFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({filterCounts.all})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('incorrect')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reviewFilter === 'incorrect'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-2xs font-bold'
                  : 'text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300'
              }`}
            >
              Incorrect ({filterCounts.incorrect})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('correct')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reviewFilter === 'correct'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-2xs font-bold'
                  : 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300'
              }`}
            >
              Correct ({filterCounts.correct})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('skipped')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                reviewFilter === 'skipped'
                  ? 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Skipped ({filterCounts.skipped})
            </button>
          </div>
        </div>

        {/* Question Cards List */}
        {reportSuccessNotice && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-2xl text-xs flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{reportSuccessNotice}</span>
            </span>
            <button
              onClick={() => setReportSuccessNotice(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs cursor-pointer ml-2"
            >
              ✕
            </button>
          </div>
        )}
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
              No questions found in this category.
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const wasAttempted = q.selectedOptionIndex !== null;
              const isCorrect = q.isCorrect;

              return (
                <div
                  key={q.questionId}
                  className={`p-5 rounded-2xl border transition-all ${
                    !wasAttempted
                      ? 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'
                      : isCorrect
                      ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700/60 pb-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-6 h-6 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-mono font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {q.topicName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded border bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700">
                        {q.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center flex-wrap gap-2">
                      {!wasAttempted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                          <MinusCircle className="w-3 h-3 text-slate-400" />
                          <span>Skipped (0.00 pts)</span>
                        </span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Correct (+{attempt.markingScheme.correctMark.toFixed(2)} pts)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 dark:text-rose-200 bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2 py-0.5 rounded">
                          <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                          <span>Incorrect (-{attempt.markingScheme.negativeMark.toFixed(2)} pts)</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handlePracticeTopic(q.topicName)}
                        className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 ml-2 cursor-pointer"
                      >
                        <span>Practice Topic</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setReportModalQuestion(q);
                          setReportReason('Incorrect Answer Key');
                          setReportComment('');
                        }}
                        className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 hover:underline inline-flex items-center gap-1 ml-1 cursor-pointer"
                        title="Report issue in answer key or explanation"
                      >
                        <AlertCircle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <span>Report Issue</span>
                      </button>
                    </div>
                  </div>

                  {/* Passage context if available */}
                  {q.passageContext && (
                    <div className="mb-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-serif">
                      <strong className="block text-[10px] uppercase font-sans text-slate-400 font-bold mb-1">
                        Passage / Problem Context:
                      </strong>
                      {q.passageContext}
                    </div>
                  )}

                  {/* Question Text */}
                  <h4 className="text-sm font-semibold text-[#0c1a30] dark:text-white leading-relaxed mb-4">
                    {q.questionText}
                  </h4>

                  {/* Options List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = q.selectedOptionIndex === optIdx;
                      const isOptionCorrect = q.correctOptionIndex === optIdx;

                      let optClass = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                      if (isOptionCorrect) {
                        optClass = 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 font-bold';
                      } else if (isSelected && !isCorrect) {
                        optClass = 'bg-rose-100 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-100 font-semibold';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${optClass}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-black/5 dark:bg-white/10 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>

                          <div className="shrink-0 flex items-center gap-1 text-[10px] font-bold">
                            {isSelected && (
                              <span className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/15 text-slate-800 dark:text-slate-100">
                                Your Choice
                              </span>
                            )}
                            {isOptionCorrect && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                                Correct Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Step-by-Step Explanation */}
                  {q.explanation ? (
                    <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-xl space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 flex items-center gap-1">
                        <Check className="w-3 h-3 text-blue-700 dark:text-blue-400" />
                        <span>Verified Solution Logic &amp; Shortcuts:</span>
                      </div>
                      <p className="text-xs text-blue-950 dark:text-blue-100 leading-relaxed whitespace-pre-line">
                        {q.explanation}
                      </p>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] text-slate-500 dark:text-slate-400 italic">
                      Detailed explanation unavailable for this sample item.
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 7. COMPARE MOCK-TEST ATTEMPTS SIDE-BY-SIDE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
              Compare with Past Mock Attempts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select any past saved test to compare score changes, accuracy shifts, and pacing trends side-by-side.
            </p>
          </div>

          {allHistory.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Compare with:</span>
              <select
                value={selectedCompareAttemptId}
                onChange={(e) => setSelectedCompareAttemptId(e.target.value)}
                className="text-xs font-semibold px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                {allHistory.map((past, i) => (
                  <option key={past.id} value={past.id}>
                    Attempt #{allHistory.length - i}: {past.testTitle} ({past.score} pts · {new Date(past.completedAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {allHistory.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-1">
            <strong className="block text-slate-700 dark:text-slate-200">No Previous Attempts Recorded Yet</strong>
            This was your first completed mock test! Complete additional sectional or full mocks to unlock comparative progression charts.
          </div>
        ) : compareAttempt ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            {/* Current Test Column */}
            <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                  Current Test (Latest)
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {new Date(attempt.completedAt).toLocaleDateString()}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">{attempt.testTitle}</h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Score</span>
                  <span className="text-lg font-black text-[#0c1a30] dark:text-white font-mono">{attempt.score} / {attempt.maxScore}</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Accuracy</span>
                  <span className="text-lg font-black text-blue-700 dark:text-blue-400 font-mono">{attempt.accuracyPercentage}%</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Wrong (Penalty)</span>
                  <span className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono">-{diagnosis.negativeMarkPenalty} pts</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Average Pace</span>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">{avgSecondsPerAttemptedQ}s / Q</span>
                </div>
              </div>
            </div>

            {/* Compared Test Column */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Comparison Baseline
                </span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {new Date(compareAttempt.completedAt).toLocaleDateString()}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">{compareAttempt.testTitle}</h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Score</span>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-200 font-mono">{compareAttempt.score} / {compareAttempt.maxScore}</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Accuracy</span>
                  <span className="text-lg font-black text-slate-700 dark:text-slate-200 font-mono">{compareAttempt.accuracyPercentage}%</span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Wrong (Penalty)</span>
                  <span className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono">
                    -{(compareAttempt.incorrectCount * compareAttempt.markingScheme.negativeMark).toFixed(2)} pts
                  </span>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block uppercase">Average Pace</span>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">
                    {compareAttempt.attemptedCount > 0 ? Math.round(compareAttempt.timeTakenSeconds / compareAttempt.attemptedCount) : 0}s / Q
                  </span>
                </div>
              </div>

              {/* Deltas summary pill */}
              <div className="pt-2 text-xs flex items-center justify-between font-semibold">
                <span className="text-slate-700 dark:text-slate-300">Net Progression:</span>
                <span
                  className={`font-mono ${
                    attempt.score >= compareAttempt.score ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {attempt.score >= compareAttempt.score ? '+' : ''}
                  {(attempt.score - compareAttempt.score).toFixed(2)} Marks (
                  {attempt.accuracyPercentage >= compareAttempt.accuracyPercentage ? '+' : ''}
                  {attempt.accuracyPercentage - compareAttempt.accuracyPercentage}% Accuracy)
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* 8. PERSONALIZED IMPROVEMENT PLAN MODAL */}
      {isPlanModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0c1a30]/70 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150 overflow-y-auto"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-300 uppercase tracking-wider">
                  Personalized Improvement Plan
                </span>
                <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white">
                  Target Remediation Strategy for {improvementPlan.targetExam}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Generated from your recent error patterns. Review and customize before adding these tasks to your active Study Planner.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {/* Success Notice */}
            {planSuccessNotice && (
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-emerald-900 dark:text-emerald-200 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{planSuccessNotice}</span>
              </div>
            )}

            {/* Top 3 Priorities */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                3 Highest-Priority Improvement Areas
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {improvementPlan.topPriorities.map((pri) => (
                  <div
                    key={pri.priorityRank}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1 text-xs"
                  >
                    <div className="flex justify-between items-center text-[10px] font-bold text-teal-800 dark:text-teal-300">
                      <span>Priority #{pri.priorityRank}</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-mono">{pri.targetScoreLift}</span>
                    </div>
                    <div className="font-bold text-[#0c1a30] dark:text-white leading-tight">{pri.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{pri.rationale}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Tasks to Add to Study Planner */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Recommended Study Tasks
                </h4>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Select which tasks to schedule in your Study Planner
                </span>
              </div>

              <div className="space-y-2.5">
                {improvementPlan.recommendedTasks.map((t) => (
                  <div
                    key={t.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                      planTasksToInclude[t.id]
                        ? 'bg-blue-50/50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800'
                        : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!planTasksToInclude[t.id]}
                      onChange={(e) =>
                        setPlanTasksToInclude((prev) => ({ ...prev, [t.id]: e.target.checked }))
                      }
                      className="mt-1 w-4 h-4 text-blue-600 rounded cursor-pointer"
                    />

                    <div className="flex-1 space-y-1 min-w-0 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#0c1a30] dark:text-white">{t.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200">
                          {t.subject}
                        </span>
                        <span className="text-[10px] font-mono text-blue-700 dark:text-blue-400">
                          {t.durationMinutes} mins
                        </span>
                        {t.questionTarget > 0 && (
                          <span className="text-[10px] text-purple-700 dark:text-purple-400">
                            {t.questionTarget} Qs Target
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{t.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Mock Condition */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <strong className="block font-bold">Recommended Condition for Next Mock:</strong>
              <p>{improvementPlan.nextMockRecommendation.condition}</p>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmPlan}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Selected Tasks to My Study Planner</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Question / Answer Key Issue Modal */}
      {reportModalQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Report Answer Key or Question Issue
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportModalQuestion(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="font-semibold text-slate-800 dark:text-white">
                  {reportModalQuestion.topicName || 'Practice Question'}
                </div>
                <div className="text-slate-600 dark:text-slate-300 line-clamp-3 italic">
                  "{reportModalQuestion.questionText}"
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nature of the Issue:
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="Incorrect Answer Key">Incorrect Answer Key (Authoritative key seems wrong)</option>
                  <option value="Ambiguous or Incomplete Question">Ambiguous or Incomplete Question</option>
                  <option value="Duplicate or Missing Options">Duplicate or Missing Options</option>
                  <option value="Explanation Error or Typo">Explanation Error or Typo</option>
                  <option value="Other Discrepancy">Other Discrepancy</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Your Explanation / Calculation (Optional):
                </label>
                <textarea
                  value={reportComment}
                  onChange={(e) => setReportComment(e.target.value)}
                  rows={3}
                  placeholder="Provide your reasoning, formula derivation, or why the current key is incorrect..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-normal focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <p className="text-[11px] text-slate-400">
                Reports are saved to your student profile audit log and flagged for curriculum review. Unverified questions are marked with 0 score delta.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setReportModalQuestion(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitQuestionReport}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Submit Issue Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
