/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useStudyTasks, StudyTask } from '../context/TaskContext.tsx';
import { calculateExamReadiness, EXAM_BENCHMARKS } from '../utils/readinessCalculations.ts';
import { ExamReadinessReport, ReadinessCategory, CoachChatMessage, ReadinessNextStepItem } from '../types/readiness.ts';
import { TargetExam, TargetStage } from '../types/targetCoach.ts';
import { getActiveTarget } from '../utils/targetStorage.ts';
import {
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Target,
  Clock,
  Award,
  AlertCircle,
  CheckCircle2,
  Brain,
  Sparkles,
  BarChart3,
  ChevronRight,
  ArrowRight,
  Send,
  RotateCcw,
  Plus,
  HelpCircle,
  SlidersHorizontal,
  FileText,
  Info,
  Calendar,
  Layers,
  Check
} from 'lucide-react';

const SUPPORTED_EXAMS: TargetExam[] = [
  'SBI PO',
  'IBPS PO',
  'SBI Clerk',
  'IBPS Clerk',
  'IBPS SO',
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

const PRESET_COACH_QUESTIONS = [
  'How has my performance changed across my completed tests?',
  'Which section requires the most immediate attention before exam day?',
  'How far am I currently from my target score?',
  'What specific score buffer should I aim for in Prelims vs. Mains?',
  'What should my study priority be for the next 7 days?',
  'Am I ready for full-length timed tests or should I stick to sectional drills?',
];

export const ExamReadinessPage: React.FC = () => {
  const { user } = useAuth();
  const { navigate } = useNavigation();
  const { addTask } = useStudyTasks();

  const activeTarget = useMemo(() => getActiveTarget(user?.id || 'guest'), [user?.id]);

  // Selected Exam & Stage (defaults to student target or SBI PO Prelims)
  const [selectedExam, setSelectedExam] = useState<TargetExam>(
    (activeTarget?.examName as TargetExam) || 'SBI PO'
  );
  const [selectedStage, setSelectedStage] = useState<TargetStage>(
    activeTarget?.stage || 'Prelims'
  );

  // Compute live readiness report
  const report: ExamReadinessReport = useMemo(() => {
    return calculateExamReadiness(user?.id || 'guest', selectedExam, selectedStage);
  }, [user?.id, selectedExam, selectedStage]);

  // Coach Q&A state
  const [messages, setMessages] = useState<CoachChatMessage[]>([
    {
      id: 'welcome_coach',
      sender: 'assistant',
      text: `Hello! I am your **AI Exam Readiness Coach**. I analyze your authentic test scores, section accuracies, and pacing against official **${selectedExam} (${selectedStage})** benchmarks.\n\nClick any strategic question below or type your own question to receive tailored tactical guidance.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoadingCoach, setIsLoadingCoach] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Next steps plan modal & selection state
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planItems, setPlanItems] = useState<ReadinessNextStepItem[]>([]);
  const [isAddingTasks, setIsAddingTasks] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Sync planItems when report changes
  useEffect(() => {
    setPlanItems(report.nextStepsPlan.map((item) => ({ ...item, selected: true })));
  }, [report]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoadingCoach]);

  const handleAskCoach = async (questionText: string) => {
    if (!questionText.trim() || isLoadingCoach) return;

    const userMsg: CoachChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: questionText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoadingCoach(true);

    try {
      const res = await fetch('/api/readiness/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionText.trim(), report }),
      });

      if (!res.ok) throw new Error('Coach service unreachable');

      const data = await res.json();
      const botMsg: CoachChatMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Guidance calibrated to your latest test history.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: Boolean(data.isLiveAi),
        model: data.model || (data.isLiveAi ? 'gemini-2.5-flash' : 'Bankora Rule-Based Mentor'),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      // Offline / fallback response
      const botMsg: CoachChatMessage = {
        id: `bot_err_${Date.now()}`,
        sender: 'assistant',
        text: `**[Bankora AI Tactical Advisory · Offline Rule Engine]**\n*(Note: Live AI service is currently unreachable; providing deterministic guidance from your test records.)*\n\nFor ${report.examName} ${report.stage}, your current readiness score is **${report.readinessScore}/100** (${report.readinessCategory}). Prioritize your weakest section (${report.sections.quant.status === 'Needs Improvement' ? 'Quantitative Aptitude' : 'Reasoning Ability'}) and avoid wild guesses to eliminate -0.25 negative penalties.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: false,
        model: 'Bankora Rule Engine (Offline)',
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoadingCoach(false);
    }
  };

  const handleTogglePlanItem = (id: string) => {
    setPlanItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const handleSavePlanToPlanner = async () => {
    const selected = planItems.filter((i) => i.selected);
    if (selected.length === 0) return;

    setIsAddingTasks(true);
    const today = new Date().toISOString().split('T')[0];

    try {
      for (const item of selected) {
        let taskSubject: any = 'Quantitative Aptitude';
        if (item.subject.includes('Reasoning')) taskSubject = 'Reasoning Ability';
        else if (item.subject.includes('English')) taskSubject = 'English Language';
        else if (item.subject.includes('Mock')) taskSubject = 'Mock Test';
        else if (item.subject.includes('Revision')) taskSubject = 'Revision';

        await addTask({
          title: `[Readiness Coach] ${item.title}`,
          subject: taskSubject,
          date: today,
          durationMinutes: item.durationMinutes,
          priority: item.priority,
          notes: `${item.reason} — Suggested action: ${item.suggestedAction}`,
          completed: false,
        });
      }
      setAddedSuccess(true);
      setTimeout(() => {
        setIsPlanModalOpen(false);
        setAddedSuccess(false);
      }, 1500);
    } catch (err) {
      console.error('Failed to add readiness tasks to planner:', err);
    } finally {
      setIsAddingTasks(false);
    }
  };

  // Category badge styling helper
  const getCategoryBadgeClass = (category: ReadinessCategory) => {
    switch (category) {
      case 'Target Performance Demonstrated in Practice':
        return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
      case 'Approaching Target':
        return 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-700';
      case 'Progressing':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700';
      case 'Building Foundations':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700';
      case 'Insufficient Data':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
    }
  };

  const getSectionStatusBadge = (status: string) => {
    switch (status) {
      case 'Strong':
        return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Average':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Needs Improvement':
        return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <AppLayout
      pageTitle="AI Exam Readiness Predictor"
      pageDescription="Evidence-based preparation readiness evaluation grounded strictly in your completed tests, section accuracy, and banking cutoffs."
      breadcrumbs={[
        { label: 'Dashboard', path: '/dashboard' },
        { label: 'Exam Readiness' },
      ]}
    >
      <div className="space-y-7 max-w-6xl pb-12">
        {/* TOP SELECTOR & RECRUITMENT CALIBRATION BAR */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
                Preparation Predictor
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-600">·</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                IBPS &amp; SBI Recruitment Benchmarks
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-[#0c1a30] dark:text-white">
              {selectedExam} ({selectedStage}) Exam Readiness
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluates whether your practice results and mock test scores meet target cutoff thresholds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pl-2">Exam:</span>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value as TargetExam)}
                className="min-h-[36px] bg-white dark:bg-slate-900 text-xs font-bold text-[#0c1a30] dark:text-white py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              >
                {SUPPORTED_EXAMS.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pl-2">Stage:</span>
              <select
                value={selectedStage}
                onChange={(e) => setSelectedStage(e.target.value as TargetStage)}
                className="min-h-[36px] bg-white dark:bg-slate-900 text-xs font-bold text-[#0c1a30] dark:text-white py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              >
                <option value="Prelims">Prelims</option>
                <option value="Mains">Mains</option>
                <option value="Both">Prelims &amp; Mains</option>
              </select>
            </div>
          </div>
        </div>

        {/* 1. HERO READINESS GAUGE & CATEGORY CARD */}
        <div className="bg-gradient-to-br from-[#0c1a30] via-[#0f2747] to-[#1D4ED8] rounded-3xl p-6 sm:p-8 text-white border border-blue-900/40 shadow-md relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Big Score & Category */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-lg border shadow-xs ${getCategoryBadgeClass(
                    report.readinessCategory
                  )}`}
                >
                  {report.readinessCategory}
                </span>

                {report.isPreliminary && (
                  <span className="text-[11px] font-semibold text-amber-300 bg-amber-400/20 border border-amber-400/30 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    <span>Preliminary Diagnostic Baseline (1 test)</span>
                  </span>
                )}

                {!report.hasSufficientData && (
                  <span className="text-[11px] font-semibold text-rose-300 bg-rose-400/20 border border-rose-400/30 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>0 Mock Tests Completed</span>
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {report.hasSufficientData
                    ? `${report.readinessScore}/100 Preparation Readiness Index`
                    : 'Readiness Prediction Unavailable'}
                </h3>
                <p className="text-xs sm:text-sm text-blue-200 mt-2 leading-relaxed">
                  {report.coachSummary}
                </p>
              </div>

              {/* Status Comparison Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-white/10 border border-white/10 backdrop-blur-xs">
                  <div className="text-[11px] text-blue-200">Latest Mock Score</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">
                    {report.latestScore !== null ? `${report.latestScore}` : (
                      <span className="text-xs font-sans text-blue-200">No mock test completed yet</span>
                    )}
                    {report.latestScore !== null && (
                      <span className="text-xs text-blue-200 font-normal">
                        /{report.latestMaxMarks || 100}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-blue-200">
                    {report.latestCompletedDate ? `Completed: ${report.latestCompletedDate}` : `${report.mockTestsCompletedCount} tests done`}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/10 border border-white/10 backdrop-blur-xs">
                  <div className="text-[11px] text-blue-200">Cutoff Benchmark</div>
                  <div className="text-lg font-bold font-mono text-amber-300 mt-0.5">
                    ~{report.cutoffBenchmark}
                    <span className="text-xs text-blue-200 font-normal">
                      /{report.latestMaxMarks || 100}
                    </span>
                  </div>
                  <div className="text-[10px] text-blue-200">
                    {report.scoreGap !== null
                      ? report.scoreGap > 0
                        ? `Gap: ${report.scoreGap} marks`
                        : 'Exceeds cutoff'
                      : 'Standard merit'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/10 border border-white/10 backdrop-blur-xs">
                  <div className="text-[11px] text-blue-200">Syllabus Coverage</div>
                  <div className="text-lg font-bold font-mono text-teal-300 mt-0.5">
                    {report.syllabusCoverage.isAvailable
                      ? `${report.syllabusCoverage.percentage}%`
                      : 'Unavailable'}
                  </div>
                  <div className="text-[10px] text-teal-200 truncate" title={report.syllabusCoverage.statusLabel}>
                    {report.syllabusCoverage.isAvailable
                      ? `${report.syllabusCoverage.completedTopics} of ${report.syllabusCoverage.totalTopics} topics`
                      : 'Syllabus progress unavailable'}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/10 border border-white/10 backdrop-blur-xs">
                  <div className="text-[11px] text-blue-200">Overall Accuracy</div>
                  <div className="text-lg font-bold font-mono text-white mt-0.5">
                    {report.overallAccuracy !== null ? `${report.overallAccuracy}%` : (
                      <span className="text-xs font-sans text-blue-200">Not available yet</span>
                    )}
                  </div>
                  <div className="text-[10px] text-blue-200">Target ≥ 80%</div>
                </div>
              </div>
            </div>

            {/* Right: Circular Gauge / Diagnostic Callout */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-white/5 rounded-2xl border border-white/10 text-center">
              {report.hasSufficientData ? (
                <div className="space-y-3">
                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        className="text-white/10"
                        strokeWidth="10"
                        stroke="currentColor"
                        fill="transparent"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        className="text-teal-400 transition-all duration-1000 ease-out"
                        strokeWidth="10"
                        strokeDasharray={2 * Math.PI * 50}
                        strokeDashoffset={2 * Math.PI * 50 * (1 - report.readinessScore / 100)}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-black font-mono tracking-tight text-white">
                        {report.readinessScore}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-teal-300">
                        Readiness
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-blue-200 font-medium">
                    {report.scoreGap !== null && report.scoreGap > 0
                      ? `Bridge +${report.scoreGap} marks to hit target milestone`
                      : 'Target performance maintained'}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5 py-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center mx-auto border border-amber-400/30">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Diagnostic Test Required
                    </h4>
                    <p className="text-xs text-blue-200 mt-1 max-w-xs leading-relaxed">
                      Bankora AI does not fabricate readiness. Complete at least one 20-minute sectional or full mock test to unlock your readiness index.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/mock-tests')}
                    type="button"
                    className="px-4 py-2.5 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Take Diagnostic Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Disclaimer Banner */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] text-blue-200/90 leading-relaxed">
            <Info className="w-4 h-4 shrink-0 text-teal-300" />
            <span>
              <strong>Transparent Evaluation Notice:</strong> Exam readiness is an internal preparation indicator calculated from completed practice drills, accuracy rates, and historical cutoff patterns. It does not constitute an official qualification guarantee. Official cutoffs fluctuate annually based on total vacancies and applicant distribution.
            </span>
          </div>
        </div>

        {/* 2. SCORE & ACCURACY PROGRESSION TRENDS */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Score &amp; Accuracy Progression Across Mocks
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tracks score trajectory across consecutive completed test sessions.
              </p>
            </div>

            {report.scoreHistory.length >= 2 && (
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md border flex items-center gap-1 ${
                    report.scoreTrend === 'improving'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : report.scoreTrend === 'declining'
                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                      : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  }`}
                >
                  {report.scoreTrend === 'improving' ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : report.scoreTrend === 'declining' ? (
                    <TrendingDown className="w-3.5 h-3.5" />
                  ) : (
                    <MinusIcon className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {report.trendDelta >= 0 ? `+${report.trendDelta}` : report.trendDelta} pts vs Previous
                  </span>
                </span>
              </div>
            )}
          </div>

          {report.scoreHistory.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {report.scoreHistory.map((pt, idx) => (
                  <div
                    key={pt.testId}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Test #{idx + 1} · {pt.date}
                        </span>
                        <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white line-clamp-1 mt-0.5">
                          {pt.testTitle}
                        </h4>
                      </div>
                      <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2 py-0.5 rounded shrink-0">
                        {pt.accuracyPercentage}% Acc
                      </span>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                          {pt.score}
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">/{pt.maxScore}</span>
                        </span>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {pt.percentageScore}% Marks
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pt.score >= report.cutoffBenchmark
                              ? 'bg-teal-600'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${Math.min(100, pt.percentageScore)}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Time: {Math.round(pt.timeTakenSeconds / 60)} mins</span>
                      <span
                        className={`font-semibold ${
                          pt.score >= report.cutoffBenchmark ? 'text-teal-700 dark:text-teal-300' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {pt.score >= report.cutoffBenchmark ? 'Cleared Cutoff' : 'Below Cutoff'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center mx-auto">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                No Mock Test History Registered
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Progression charts require at least 1 completed test attempt. Practice sectional drills or take a full mock to build your score history.
              </p>
              <button
                onClick={() => navigate('/mock-tests')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Go to Mock Test Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* 3. SECTION-WISE READINESS CARDS (QUANT, REASONING, ENGLISH) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Sectional Preparation Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Analysis of accuracy %, questions attempted, and average pacing against section requirements.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
              Exam Target: ≥ 80% Accuracy
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Quantitative Aptitude */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-blue-700 dark:text-blue-400">Quantitative Aptitude</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${getSectionStatusBadge(
                      report.sections.quant.status
                    )}`}
                  >
                    {report.sections.quant.status}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                    {report.sections.quant.accuracyPercentage !== null
                      ? `${report.sections.quant.accuracyPercentage}%`
                      : '-- %'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {report.sections.quant.questionsAttempted} Qs Attempted
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, report.sections.quant.accuracyPercentage || 0)}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Pace:</span>
                  </span>
                  <span className="font-mono font-bold text-[#0c1a30] dark:text-white">
                    {report.sections.quant.averagePaceSeconds !== null
                      ? `${report.sections.quant.averagePaceSeconds}s / Q`
                      : '--'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  {report.sections.quant.recommendation}
                </p>
              </div>

              <button
                onClick={() => navigate('/practice/quant')}
                className="w-full py-2.5 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Practice Quant Drills &rarr;
              </button>
            </div>

            {/* Reasoning Ability */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-400">Reasoning Ability</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${getSectionStatusBadge(
                      report.sections.reasoning.status
                    )}`}
                  >
                    {report.sections.reasoning.status}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                    {report.sections.reasoning.accuracyPercentage !== null
                      ? `${report.sections.reasoning.accuracyPercentage}%`
                      : '-- %'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {report.sections.reasoning.questionsAttempted} Qs Attempted
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="h-full bg-teal-600 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, report.sections.reasoning.accuracyPercentage || 0)}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Pace:</span>
                  </span>
                  <span className="font-mono font-bold text-[#0c1a30] dark:text-white">
                    {report.sections.reasoning.averagePaceSeconds !== null
                      ? `${report.sections.reasoning.averagePaceSeconds}s / Q`
                      : '--'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  {report.sections.reasoning.recommendation}
                </p>
              </div>

              <button
                onClick={() => navigate('/practice/reasoning')}
                className="w-full py-2.5 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Practice Reasoning Drills &rarr;
              </button>
            </div>

            {/* English Language */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400">English Language</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${getSectionStatusBadge(
                      report.sections.english.status
                    )}`}
                  >
                    {report.sections.english.status}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                    {report.sections.english.accuracyPercentage !== null
                      ? `${report.sections.english.accuracyPercentage}%`
                      : '-- %'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {report.sections.english.questionsAttempted} Qs Attempted
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, report.sections.english.accuracyPercentage || 0)}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Pace:</span>
                  </span>
                  <span className="font-mono font-bold text-[#0c1a30] dark:text-white">
                    {report.sections.english.averagePaceSeconds !== null
                      ? `${report.sections.english.averagePaceSeconds}s / Q`
                      : '--'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  {report.sections.english.recommendation}
                </p>
              </div>

              <button
                onClick={() => navigate('/practice/english')}
                className="w-full py-2.5 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Practice English Drills &rarr;
              </button>
            </div>
          </div>
        </div>

        {/* 4. STRENGTHS VS. PRIORITY GAPS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Key Strengths */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                Demonstrated Strengths
              </h3>
            </div>
            <ul className="space-y-2.5">
              {report.strengths.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Priority Performance Gaps */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                Critical Performance Gaps
              </h3>
            </div>
            <ul className="space-y-2.5">
              {report.priorityGaps.map((gap, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5. PERSONALIZED NEXT-STEP PLAN */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Personalized Next-Step Plan (3 Priority Areas)
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tactical interventions tailored directly to eliminate your recorded bottlenecks.
              </p>
            </div>

            <button
              onClick={() => setIsPlanModalOpen(true)}
              type="button"
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs inline-flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Create My Readiness Improvement Plan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.nextStepsPlan.map((step) => (
              <div
                key={step.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                      {step.subject}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                        step.priority === 'High'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      {step.priority} Priority
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-[#0c1a30] dark:text-white leading-snug">
                    {step.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {step.reason}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-2 text-[11px] flex-wrap">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                    <span>{step.durationMinutes} mins</span>
                  </span>
                  <span className="text-blue-700 dark:text-blue-400 font-semibold">{step.suggestedAction}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. ASK MY READINESS COACH (INTERACTIVE AI CARD) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white flex items-center gap-2 flex-wrap">
                  <span>Ask My Readiness Coach</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase tracking-wider shrink-0">
                    Evidence-Grounded AI
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authoritative banking exam mentorship answering your specific cutoff, speed, and syllabus queries.
                </p>
              </div>
            </div>

            <button
              onClick={() =>
                setMessages([
                  {
                    id: 'reset',
                    sender: 'assistant',
                    text: `Chat reset. Ask any question regarding your **${selectedExam} (${selectedStage})** readiness.`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ])
              }
              type="button"
              className="text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 min-h-[36px] px-2 self-start sm:self-auto cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>

          {/* Quick-Prompt Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Quick Questions:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_COACH_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAskCoach(q)}
                  disabled={isLoadingCoach}
                  className="text-left text-xs bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-200 hover:text-blue-900 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 px-3 py-2 min-h-[36px] rounded-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 max-h-96 overflow-y-auto space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-1 ${
                    msg.sender === 'user'
                      ? 'bg-[#1D4ED8] text-white rounded-br-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-700 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  {msg.sender === 'assistant' && msg.model && (
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 mb-1 flex-wrap">
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0 ${
                          msg.isLiveAi
                            ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {msg.isLiveAi ? 'Gemini 2.5 Flash' : 'Bankora Rule Engine'}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {msg.isLiveAi ? 'Live AI Analysis' : 'Deterministic Advisory'}
                      </span>
                    </div>
                  )}
                  <div className="whitespace-pre-line">{msg.text}</div>
                  <div
                    className={`text-[10px] text-right pt-1 ${
                      msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {isLoadingCoach && (
              <div className="flex items-center gap-2 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 w-fit text-xs text-slate-500 dark:text-slate-400 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                <span>Coach is analyzing your test history...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskCoach(inputText);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask anything about your ${selectedExam} readiness, cutoff safety, or section priorities...`}
              disabled={isLoadingCoach}
              className="flex-1 min-h-[44px] bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoadingCoach || !inputText.trim()}
              className="px-5 py-3 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask</span>
            </button>
          </form>
        </div>

        {/* 7. PLAN CONFIRMATION & EDIT MODAL */}
        {isPlanModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-150">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                    <span>Confirm Readiness Improvement Plan</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select and calibrate the tasks you want to add to your Bankora AI Study Planner.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  &times;
                </button>
              </div>

              {addedSuccess ? (
                <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    Plan Synchronized to Study Planner!
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    The selected tasks have been added to your daily schedule and dashboard.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Included Tasks ({planItems.filter((i) => i.selected).length} selected):
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {planItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleTogglePlanItem(item.id)}
                        className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 cursor-pointer transition-all ${
                          item.selected
                            ? 'bg-blue-50/60 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => {}}
                          className="mt-0.5 rounded text-blue-600 cursor-pointer"
                        />
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0c1a30] dark:text-white">{item.title}</span>
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-semibold shrink-0">
                              {item.durationMinutes} mins
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            {item.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPlanModalOpen(false)}
                      className="px-4 py-2.5 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleSavePlanToPlanner}
                      disabled={isAddingTasks || planItems.filter((i) => i.selected).length === 0}
                      className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isAddingTasks ? (
                        <span>Adding Tasks...</span>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Add to My Study Planner</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

function MinusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
  );
}

function BarChart3Icon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}
