/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { useStudyTasks, StudyTask } from '../context/TaskContext.tsx';
import { getPracticeHistory, getSectionalTestHistory } from '../utils/practiceStorage.ts';
import { calculateStudentAnalytics } from '../utils/analyticsCalculations.ts';
import { calculateExamReadiness } from '../utils/readinessCalculations.ts';
import { getAuthenticSyllabusProgress } from '../utils/studentProgress.ts';
import { getActiveTarget } from '../utils/targetStorage.ts';
import { TodayStudyPlanCard } from '../components/coach/TodayStudyPlanCard.tsx';
import { getSpacedRepetitionStats } from '../utils/spacedRepetition.ts';
import { getCAStudentAnalytics } from '../utils/currentAffairsStorage.ts';
import { useLanguage } from '../context/LanguageContext.tsx';
import { FeedbackModal } from '../components/feedback/FeedbackModal.tsx';
import { ExamPassModal } from '../components/payments/ExamPassModal.tsx';
import { OnboardingModal } from '../components/onboarding/OnboardingModal.tsx';
import { FREE_MODE, PAYMENTS_ENABLED } from '../config/features.ts';
import { ALL_EXAM_PASS_PLANS, EXAM_PASS_PLANS, ExamPassPlanId, UserExamPass } from '../types/payments.ts';
import {
  getBrainGamesStats,
  getCompletedDailyTaskCount,
} from '../utils/brainGamesStorage.ts';
import { getDailyWordsAndPhrasesForDate } from '../data/brainGamesData.ts';
import { getTodayDateString } from '../context/TaskContext.tsx';
import {
  Calculator,
  Brain,
  BookOpen,
  Timer,
  FileText,
  Calendar,
  ArrowRight,
  Clock,
  CheckCircle2,
  Circle,
  TrendingUp,
  GraduationCap,
  Sparkles,
  ChevronRight,
  SlidersHorizontal,
  Edit3,
  Plus,
  Check,
  RotateCcw,
  Target,
  ListTodo,
  Layers,
  History,
  ShieldCheck,
  AlertCircle,
  Award,
  BarChart3,
  Zap,
  Newspaper,
  Flame,
  MessageSquarePlus,
  Loader2,
  Gamepad2,
  Moon,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { user, isAuthenticated } = useAuth();
  const { preferences, selectedExams, primaryExam, isLoading: prefsLoading, isSavedLocally } = usePreferences();
  const { tasks, getTodayTasks, toggleTaskCompletion, isLoading: tasksLoading } = useStudyTasks();
  const { t } = useLanguage();

  // Exam Pass Subscription, Feedback & Onboarding Modal State
  const [activePass, setActivePass] = useState<UserExamPass | null>(null);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [modalPlanId, setModalPlanId] = useState<ExamPassPlanId>('pass_pro_199');
  const [claimingFreePass, setClaimingFreePass] = useState(false);
  const [freePassNotice, setFreePassNotice] = useState<string | null>(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  useEffect(() => {
    const onboardingKey = `bankora_onboarding_done_${user?.id || 'guest'}`;
    try {
      if (!localStorage.getItem(onboardingKey)) {
        setOnboardingOpen(true);
      }
    } catch {
      // Ignore storage error
    }
  }, [user?.id]);

  const handleCloseOnboarding = () => {
    try {
      localStorage.setItem(`bankora_onboarding_done_${user?.id || 'guest'}`, '1');
    } catch {
      // Ignore
    }
    setOnboardingOpen(false);
  };

  const handleClaimFreeExperiment = async () => {
    if (FREE_MODE || !PAYMENTS_ENABLED) return;
    if (!user?.id || !user?.email) {
      navigate('/login');
      return;
    }
    setClaimingFreePass(true);
    setFreePassNotice(null);
    try {
      const res = await fetch('/api/payments/claim-free-experiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, userEmail: user.email }),
      });
      const data = await res.json();
      if (res.ok && data.pass) {
        setActivePass(data.pass);
        setFreePassNotice(data.message || 'First 6 Months Free Experiment Pass is now active!');
      } else {
        setFreePassNotice(data.error || 'Could not activate free pass.');
      }
    } catch {
      setFreePassNotice('Network error while activating 6-Month Free Pass.');
    } finally {
      setClaimingFreePass(false);
    }
  };

  useEffect(() => {
    if (FREE_MODE || !PAYMENTS_ENABLED || !user?.id) return;
    let active = true;
    fetch(`/api/payments/status?userId=${encodeURIComponent(user.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.activePass) {
          setActivePass(data.activePass);
        }
      })
      .catch(() => {
        // Non-blocking pass check
      });

    const pendingPlan = sessionStorage.getItem('bankora_pending_plan_id') as ExamPassPlanId | null;
    if (pendingPlan === 'pass_free_6m') {
      sessionStorage.removeItem('bankora_pending_plan_id');
      handleClaimFreeExperiment();
    } else if (pendingPlan && ALL_EXAM_PASS_PLANS.some((p) => p.id === pendingPlan)) {
      sessionStorage.removeItem('bankora_pending_plan_id');
      setModalPlanId(pendingPlan);
      setIsPassModalOpen(true);
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

  const openPassCheckout = (planId: ExamPassPlanId = 'pass_pro_199') => {
    if (FREE_MODE || !PAYMENTS_ENABLED) return;
    setModalPlanId(planId);
    setIsPassModalOpen(true);
  };

  // Today's real tasks from TaskContext
  const todayTasks = getTodayTasks();
  const todayCompletedTasks = useMemo(() => todayTasks.filter((t) => t.completed), [todayTasks]);
  const todayRemainingTasks = useMemo(() => todayTasks.filter((t) => !t.completed), [todayTasks]);

  const completedTodayCount = todayCompletedTasks.length;
  const remainingTodayCount = todayRemainingTasks.length;
  const totalTodayCount = todayTasks.length;

  const todayProgressPercent =
    totalTodayCount > 0 ? Math.round((completedTodayCount / totalTodayCount) * 100) : 0;

  const todayDurationMinutes = useMemo(
    () => todayTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0),
    [todayTasks]
  );

  const completedTodayDurationMinutes = useMemo(
    () => todayCompletedTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0),
    [todayCompletedTasks]
  );

  // Distinct subjects scheduled for today
  const scheduledSubjectsToday = useMemo(() => {
    const subs = new Set<string>();
    todayTasks.forEach((t) => {
      if (t.subject === 'Custom Subject') {
        subs.add(t.customSubjectName || 'Custom');
      } else {
        subs.add(t.subject);
      }
    });
    return Array.from(subs);
  }, [todayTasks]);

  // Read local Practice History for authenticated student (Quant, Reasoning, and English)
  const quantPracticeHistory = useMemo(() => {
    return getPracticeHistory('quant', user?.id || 'guest');
  }, [user?.id]);

  const reasoningPracticeHistory = useMemo(() => {
    return getPracticeHistory('reasoning', user?.id || 'guest');
  }, [user?.id]);

  const englishPracticeHistory = useMemo(() => {
    return getPracticeHistory('english', user?.id || 'guest');
  }, [user?.id]);

  const sectionalTestHistory = useMemo(() => {
    return getSectionalTestHistory(user?.id || 'guest');
  }, [user?.id]);

  // Unified Student Performance Analytics (exact same calculation logic as /analytics)
  const studentAnalytics = useMemo(() => {
    return calculateStudentAnalytics(user?.id || 'guest', 'all');
  }, [user?.id]);

  // Active Target Coach Goal
  const activeTarget = useMemo(() => {
    return getActiveTarget(user?.id || 'guest');
  }, [user?.id]);

  // AI Exam Readiness Report (Ground-truth calculation)
  const readinessReport = useMemo(() => {
    return calculateExamReadiness(user?.id || 'guest');
  }, [user?.id]);

  // Authentic Syllabus Coverage based on selected exam & stage catalog
  const syllabusOverview = useMemo(() => {
    return getAuthenticSyllabusProgress(
      user?.id || 'guest',
      tasks,
      primaryExam?.code || preferences.selectedExamIds?.[0] || 'SBI PO',
      preferences.stage || 'prelims'
    );
  }, [user?.id, tasks, primaryExam, preferences.selectedExamIds, preferences.stage]);

  // Real Spaced Repetition and Current Affairs Stats
  const revisionStats = useMemo(() => {
    return getSpacedRepetitionStats(user?.id || 'guest');
  }, [user?.id]);

  const caAnalytics = useMemo(() => {
    return getCAStudentAnalytics(user?.id || 'guest');
  }, [user?.id]);

  // Real Brain Games & Daily Morning/Night Word Loop status
  const brainGamesStats = useMemo(() => {
    return getBrainGamesStats(user?.id || 'guest');
  }, [user?.id]);

  const dailyVocabToday = useMemo(() => {
    return getDailyWordsAndPhrasesForDate(getTodayDateString());
  }, []);

  const brainGamesCompletedCount = getCompletedDailyTaskCount(brainGamesStats.daily);

  // Combined real recent completed activity from study tasks AND practice attempts
  const recentCompletedActivity = useMemo(() => {
    const taskItems = tasks
      .filter((t) => t.completed)
      .map((t) => ({
        id: `task_${t.id}`,
        title: t.title,
        type: 'task' as const,
        subject: t.subject === 'Custom Subject' ? (t.customSubjectName || 'Custom') : t.subject,
        duration: `${t.durationMinutes} mins`,
        dateStr: t.date,
        sortTime: new Date(t.updatedAt || t.date).getTime(),
        badge: 'Study Task Completed',
      }));

    const practiceItems = [
      ...quantPracticeHistory,
      ...reasoningPracticeHistory,
      ...englishPracticeHistory,
    ].map((p) => {
      let subjectLabel = 'Quantitative Aptitude';
      if (p.subject === 'reasoning') subjectLabel = 'Reasoning Ability';
      else if (p.subject === 'english') subjectLabel = 'English Language';

      const isSectional = p.testType === 'sectional';
      const badgeText =
        isSectional && typeof p.score === 'number' && typeof p.maxScore === 'number'
          ? `Sectional Drill: ${p.score}/${p.maxScore} pts (${p.accuracyPercentage}%)`
          : `${p.correctCount}/${p.totalQuestions} Correct (${p.accuracyPercentage}%)`;

      return {
        id: `practice_${p.id}`,
        title: isSectional ? p.topicName : `${p.topicName} (${p.difficulty})`,
        type: isSectional ? ('sectional' as const) : ('practice' as const),
        subject: subjectLabel,
        duration: `${Math.round(p.durationSeconds / 60) || 1} mins`,
        dateStr: new Date(p.completedAt).toLocaleDateString(),
        sortTime: new Date(p.completedAt).getTime(),
        badge: badgeText,
      };
    });

    return [...taskItems, ...practiceItems]
      .sort((a, b) => b.sortTime - a.sortTime)
      .slice(0, 6);
  }, [tasks, quantPracticeHistory, reasoningPracticeHistory, englishPracticeHistory]);

  // Quick Access Navigation Cards
  const quickAccessCards = [
    {
      id: 'adaptive',
      title: 'Adaptive Practice',
      desc: 'Dynamic problem sets that adjust difficulty in real time based on your accuracy streaks and pace.',
      icon: Zap,
      path: '/practice/adaptive',
      badge: 'Real-Time AI Adaptation',
      iconBg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 group-hover:bg-teal-700 group-hover:text-white',
      badgeClass: 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    },
    {
      id: 'quant',
      title: 'Quantitative Aptitude',
      desc: 'Simplification, Quadratic Equations, Number Series, Arithmetic & Data Interpretation drills.',
      icon: Calculator,
      path: '/practice/quant',
      badge: 'Drills & Sets',
      iconBg: 'bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-400 group-hover:bg-[#1D4ED8] group-hover:text-white',
      badgeClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    },
    {
      id: 'reasoning',
      title: 'Reasoning Ability',
      desc: 'Puzzles, Seating Arrangements, Syllogisms, Inequalities, and Coding-Decoding problem sets.',
      icon: Brain,
      path: '/practice/reasoning',
      badge: 'Logical Speed',
      iconBg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 group-hover:bg-teal-700 group-hover:text-white',
      badgeClass: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    },
    {
      id: 'english',
      title: 'English Language',
      desc: 'Reading Comprehension, Cloze Tests, Error Detection, Sentence Rearrangement & Vocabulary.',
      icon: BookOpen,
      path: '/practice/english',
      badge: 'Verbal Ability',
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 group-hover:bg-indigo-700 group-hover:text-white',
      badgeClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    },
    {
      id: 'mock-tests',
      title: 'Mock Tests',
      desc: 'Timed sectional tests, Prelims mock tests, and full-length simulated exam environments.',
      icon: Timer,
      path: '/mock-tests',
      badge:
        sectionalTestHistory.length > 0
          ? `${sectionalTestHistory.length} Test${sectionalTestHistory.length > 1 ? 's' : ''} Done`
          : 'Exam Simulation',
      iconBg: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 group-hover:bg-purple-700 group-hover:text-white',
      badgeClass: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    },
    {
      id: 'previous-papers',
      title: 'Previous-Year Papers',
      desc: 'Archived past exam question papers from SBI PO, IBPS PO, RRB & Clerical recruitments.',
      icon: FileText,
      path: '/previous-year-papers',
      badge: 'Archived Sets',
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 group-hover:bg-emerald-700 group-hover:text-white',
      badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    },
    {
      id: 'brain-games',
      title: 'Speed Math, Vedic & Word Games',
      desc: 'Timed arithmetic & puzzles, Vedic Maths sutras, English vocab/grammar arcade, and nightly word check.',
      icon: Gamepad2,
      path: '/games',
      badge: `${brainGamesCompletedCount}/5 Today`,
      iconBg: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 group-hover:bg-teal-700 group-hover:text-white',
      badgeClass: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    },
    {
      id: 'ai-assistant',
      title: 'AI Study Assistant',
      desc: 'Conceptual guidance, syllabus pattern breakdowns, negative marking tactics, and speed strategy.',
      icon: Sparkles,
      path: '/ai-assistant',
      badge: 'Exam Mentor',
      iconBg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 group-hover:bg-amber-600 group-hover:text-white',
      badgeClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    },
  ];

  // Helper labels
  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'prelims':
        return 'Prelims Focus';
      case 'mains':
        return 'Mains Focus';
      case 'both':
      default:
        return 'Prelims and Mains';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'Beginner (Concepts)';
      case 'advanced':
        return 'Advanced (High Score)';
      case 'intermediate':
      default:
        return 'Intermediate (Speed & Accuracy)';
    }
  };

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case 'Quantitative Aptitude':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Reasoning Ability':
        return 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      case 'English Language':
        return 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'General Awareness and Current Affairs':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Computer Knowledge':
        return 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800';
      case 'Mock Test':
        return 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'Revision':
        return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  // Welcome message logic
  const welcomeGreeting = useMemo(() => {
    if (isAuthenticated && user?.name) {
      return `Welcome back, ${user.name}`;
    }
    return 'Welcome to Bankora AI';
  }, [isAuthenticated, user]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const isLoading = prefsLoading || tasksLoading;

  return (
    <AppLayout
      pageTitle={t('dash.title')}
      pageDescription={t('dash.subtitle')}
      breadcrumbs={[{ label: t('sidebar.dashboard') }]}
    >
      <div className="space-y-7 max-w-6xl">
        {/* Loading Indicator State */}
        {isLoading && (
          <div className="p-3 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-800 rounded-2xl flex items-center gap-2.5 text-xs text-blue-700 dark:text-blue-300 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
            <span>Synchronizing your personalized student dashboard...</span>
          </div>
        )}

        {/* 1. PERSONALIZED WELCOME & STUDENT PREPARATION BANNER */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-100 dark:border-slate-800 pb-6">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-teal-800 dark:text-teal-400">
                <span>Personalized Track Active</span>
                {FREE_MODE && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-[#1D4ED8] dark:text-blue-400">{t('free.badge')}</span>
                  </>
                )}
                {isSavedLocally && (
                  <>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Device-Local Profile</span>
                  </>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight">
                {welcomeGreeting}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                {t('dash.welcome')}
              </p>
            </div>

            <div className="shrink-0 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setOnboardingOpen(true)}
                type="button"
                className="px-3.5 py-2.5 min-h-[42px] rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>{t('onboarding.quickSetup')}</span>
              </button>

              <button
                onClick={() => setFeedbackModalOpen(true)}
                type="button"
                className="px-3.5 py-2.5 min-h-[42px] rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
              >
                <MessageSquarePlus className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>{FREE_MODE ? t('feedbackWidget.button') : t('dash.shareFeedback')}</span>
              </button>

              <button
                onClick={() => navigate('/exams')}
                type="button"
                className="px-4 py-2.5 min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                <span>{t('dash.editPrefs')}</span>
              </button>

              <button
                onClick={() => navigate('/study-planner')}
                type="button"
                className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>{t('dash.viewPlan')}</span>
              </button>
            </div>
          </div>

          {/* ACTIVE TARGET COACH STATUS BANNER */}
          {activeTarget && (
            <div className="bg-gradient-to-r from-[#0c1a30] via-blue-950 to-[#1D4ED8] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-900/60 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                  <Target className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-400/20 text-teal-300 border border-teal-400/30 uppercase tracking-wider">
                      Target Coach Active
                    </span>
                    <span className="text-xs font-semibold text-blue-200">
                      {activeTarget.examName} ({activeTarget.stage})
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    Goal: {activeTarget.targetScore}/{activeTarget.maxMarks} Marks · {activeTarget.dailyHours} hrs/day commitment
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/study-planner')}
                className="px-4 py-2 rounded-xl bg-white text-[#0c1a30] hover:bg-blue-50 text-xs font-bold shrink-0 self-start sm:self-auto cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-xs"
              >
                <span>Track Target & Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* EXAM PASS & TRIAL CARD (only rendered when PAYMENTS_ENABLED && !FREE_MODE) */}
          {PAYMENTS_ENABLED && !FREE_MODE && (
            <>
              {freePassNotice && (
                <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>{freePassNotice}</span>
                </div>
              )}

              {activePass ? (
                <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-[#0c1a30] dark:text-white">
                          {activePass.planId === 'pass_free_6m'
                            ? t('dash.freePassActive')
                            : `${activePass.planName} Active`}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700 uppercase">
                          {activePass.planId === 'pass_free_6m'
                            ? '₹0 Launch Experiment (180 Days)'
                            : `Paid ₹${activePass.amountPaidInr} via ${activePass.gateway} UPI`}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                        Valid until{' '}
                        <strong>
                          {new Date(activePass.expiresAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </strong>{' '}
                        · Ref: <span className="font-mono">{activePass.paymentId}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFeedbackModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>{t('dash.shareFeedback')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openPassCheckout('pass_annual_299')}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Extend / Upgrade Pass
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-slate-50 via-blue-50/50 to-teal-50/40 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 border border-blue-200/80 dark:border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-700 text-white">
                        First 6 Months Free · ₹0
                      </span>
                      <span className="text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                        Or Supporter UPI Passes (₹99 – ₹299)
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-[#0c1a30] dark:text-white">
                      {t('dash.freePassPromptTitle')}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {t('dash.freePassPromptDesc')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={claimingFreePass}
                      onClick={handleClaimFreeExperiment}
                      className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-400 text-white text-xs font-bold shadow-xs transition-all cursor-pointer min-h-[42px] flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {claimingFreePass ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Activating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{t('dash.activateFreePass')}</span>
                        </>
                      )}
                    </button>
                    {EXAM_PASS_PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => openPassCheckout(plan.id)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[42px] flex items-center gap-1.5 whitespace-nowrap ${
                          plan.isPopular
                            ? 'bg-[#1D4ED8] hover:bg-blue-800 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#0c1a30] dark:text-white border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span>₹{plan.priceInr}</span>
                        <span className="text-[10px] font-medium opacity-80">
                          ({plan.durationDays}d)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. TARGET EXAMINATIONS & PARAMETERS CARD */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                <h3 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                  Target Recruitment &amp; Preparation Settings
                </h3>
              </div>
              <button
                onClick={() => navigate('/exams')}
                type="button"
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Change Target Exams</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-0.5">
              {/* Selected Examinations */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Target Examinations</span>
                  <Target className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedExams.map((exam) => (
                    <span
                      key={exam.id}
                      className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#0c1a30] dark:text-white shadow-2xs"
                      title={exam.name}
                    >
                      {exam.code}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-1">
                  {selectedExams.length} target recruitment{selectedExams.length > 1 ? 's' : ''} in your active track
                </p>
              </div>

              {/* Preparation Stage & Level */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Stage &amp; Level</span>
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                </div>
                <div className="space-y-0.5 pt-1">
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    {getStageLabel(preferences.stage)}
                  </div>
                  <div className="text-xs text-teal-700 dark:text-teal-400 font-medium">
                    {getLevelLabel(preferences.level)}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
                  Drill difficulty and practice modes calibrated to this setting
                </p>
              </div>

              {/* Target Date & Daily Study Hours */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Target Date &amp; Daily Hours</span>
                  <Calendar className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400" />
                </div>
                <div className="text-sm font-bold text-[#0c1a30] dark:text-white pt-1 font-mono tabular-nums">
                  {preferences.targetDate ? preferences.targetDate : 'Flexible'} · {preferences.dailyHours || 4}h/day
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {preferences.targetDate
                    ? 'Custom exam milestone and daily study target active'
                    : 'Set your target exam date anytime via Quick Setup.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* TODAY'S AI STUDY PLAN & ACTIONABLE SCHEDULE */}
        <TodayStudyPlanCard
          activeTarget={activeTarget}
          onOpenTargetModal={() => navigate('/study-planner')}
        />

        {/* AI REVISION CENTRE & CURRENT AFFAIRS CARDS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: AI Revision Centre & Spaced Repetition */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <RotateCcw className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  <span>Spaced Repetition</span>
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <Flame className="w-3.5 h-3.5 fill-amber-500" />
                  <span>{revisionStats.revisionStreakDays} Day Streak</span>
                </span>
              </div>

              <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white">
                AI Revision Centre &amp; Flashcards
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Review Quant shortcuts, Syllogism rules, and banking facts with scientifically scheduled intervals (+1d, +3d, +7d).
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Due Today</div>
                  <div className="text-base font-black text-blue-700 dark:text-blue-400 tabular-nums">{revisionStats.cardsDueToday}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Overdue</div>
                  <div className={`text-base font-black tabular-nums ${revisionStats.cardsOverdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    {revisionStats.cardsOverdue}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Mastered</div>
                  <div className="text-base font-black text-emerald-700 dark:text-emerald-400 tabular-nums">{revisionStats.cardsMastered}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/revision')}
                className="w-full py-2.5 min-h-[42px] rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Launch Today&apos;s Revision Deck</span>
              </button>
            </div>
          </div>

          {/* Card 2: Current Affairs & Banking Awareness Hub */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Newspaper className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                  <span>Verified News &amp; GK</span>
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>RBI / PIB Sourced</span>
                </span>
              </div>

              <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white">
                Current Affairs &amp; Banking Awareness
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Stay updated with verified monetary policy decisions, Mudra loan ceilings, fiscal deficit figures, and daily pre-exam quizzes.
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Verified Date</div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Nov 2024</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Active Quizzes</div>
                  <div className="text-base font-black text-blue-700 dark:text-blue-400">3 Drills</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">Bookmarked</div>
                  <div className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums">{caAnalytics.bookmarkedCount}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/current-affairs')}
                className="w-full py-2.5 min-h-[42px] rounded-xl bg-[#0c1a30] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 border border-transparent dark:border-slate-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Explore Current Affairs &amp; Quizzes</span>
              </button>
            </div>
          </div>
        </div>

        {/* DAILY BRAIN GAMES, VEDIC SPEED & NIGHT WORD RECALL LOOP */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c1a30] dark:bg-slate-800 text-teal-300 flex items-center justify-center shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0c1a30] dark:text-white">
                  Daily Speed Math, Vedic Sutras &amp; Night Word Recall
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {brainGamesCompletedCount}/5 daily brain-training tasks done · {brainGamesStats.dailyVocabStreakDays}-day Night Recall streak
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem('bankora_games_initial_tab', 'punch');
                  navigate('/games');
                }}
                className="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-[#0c1a30] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Punch &amp; Quiz Bot
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem('bankora_games_initial_tab', 'tables-cubes');
                  navigate('/games');
                }}
                className="px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-[#0c1a30] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tables, Squares &amp; Cubes
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem('bankora_games_initial_tab', 'daily-night');
                  navigate('/games');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>
                  {brainGamesStats.daily.nightQuizDone
                    ? `Night Quiz (${brainGamesStats.daily.nightQuizScore}/${brainGamesStats.daily.nightQuizTotal})`
                    : 'Start Night Vocab Check'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {dailyVocabToday.map((item) => {
              const learned = brainGamesStats.daily.morningWordsLearnedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sessionStorage.setItem('bankora_games_initial_tab', 'daily-night');
                    navigate('/games');
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    learned
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-[#1D4ED8]/50 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    <span>{item.kind === 'word' ? 'Word' : 'Phrase'}</span>
                    {learned && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                  </div>
                  <div className="text-xs font-extrabold text-[#0c1a30] dark:text-white mt-1 truncate">{item.term}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{item.meaning}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PERFORMANCE ANALYTICS SNAPSHOT (REAL STUDENT METRICS) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Performance Analytics Snapshot
              </h3>
            </div>
            <button
              onClick={() => navigate('/analytics')}
              type="button"
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <span>View Full Analytics &amp; Diagnostics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Overall Accuracy */}
            <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/70 space-y-1">
              <div className="text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wider flex items-center justify-between">
                <span>Overall Accuracy</span>
                <Target className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                {studentAnalytics.overallAccuracy !== null ? (
                  `${studentAnalytics.overallAccuracy}%`
                ) : (
                  <span className="text-sm font-bold text-slate-400 dark:text-slate-500 font-sans">
                    Not available yet
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-700 dark:text-blue-300">
                {studentAnalytics.totalAttempted > 0
                  ? `${studentAnalytics.totalCorrect} of ${studentAnalytics.totalAttempted} correct`
                  : 'Awaiting first practice drill'}
              </p>
            </div>

            {/* 2. Questions Attempted */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Questions Attempted</span>
                <TrendingUp className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
              </div>
              <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono tabular-nums">
                {studentAnalytics.totalAttempted}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                  / {studentAnalytics.totalPresented} presented
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {studentAnalytics.totalIncorrect} incorrect · {studentAnalytics.totalUnanswered} skipped
              </p>
            </div>

            {/* 3. Tests & Sessions Done */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Assessments Done</span>
                <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono tabular-nums">
                {studentAnalytics.mockTestsCount}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                  tests · {studentAnalytics.practiceSessionsCount} sets
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Timed sectional &amp; topic practice
              </p>
            </div>

            {/* 4. Average Pace */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Average Pace</span>
                <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono tabular-nums">
                {studentAnalytics.overallAvgSecondsPerQuestion !== null
                  ? `${studentAnalytics.overallAvgSecondsPerQuestion}s`
                  : '--'}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                  / Q (target ≤ 60s)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Calculated across timed attempts
              </p>
            </div>
          </div>

          {/* LATEST COMPLETED MOCK TEST SMART ANALYSIS CALLOUT / EMPTY STATE */}
          {sectionalTestHistory.length > 0 ? (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950 via-[#0c1a30] to-blue-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-900/60 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                  <Award className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-400/20 text-teal-300 border border-teal-400/30 uppercase tracking-wider">
                      Latest Mock Test
                    </span>
                    <span className="text-xs text-blue-200">
                      {sectionalTestHistory[0].stage.toUpperCase()} Drill
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {sectionalTestHistory[0].testTitle} · Score: <strong className="text-teal-300 font-mono tabular-nums">{sectionalTestHistory[0].score}/{sectionalTestHistory[0].maxScore}</strong> ({sectionalTestHistory[0].accuracyPercentage}% Accuracy)
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/mock-tests')}
                className="px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0 flex items-center gap-1.5 shadow-xs"
              >
                <span>View Smart Analysis &amp; Coach</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <Timer className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Mock-Test Score
                  </div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white mt-0.5">
                    No mock test completed yet
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/mock-tests')}
                className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0 flex items-center gap-1.5 shadow-xs"
              >
                <span>Take Diagnostic Test</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* AI EXAM READINESS PREDICTOR CALLOUT */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0c1a30] via-[#0f2747] to-[#1D4ED8] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-900/60 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                <ShieldCheck className="w-5 h-5 text-teal-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-400/20 text-blue-200 border border-blue-400/30 uppercase tracking-wider">
                    AI Exam Readiness
                  </span>
                  <span className="text-xs text-teal-300 font-semibold">
                    {readinessReport.readinessCategory}
                  </span>
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {readinessReport.hasSufficientData
                    ? `Readiness Index: ${readinessReport.readinessScore}/100 · Target: ${readinessReport.targetScore || '~' + readinessReport.cutoffBenchmark} Marks`
                    : 'Not enough data to estimate readiness yet (0 mock tests completed)'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/exam-readiness')}
              className="px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-[#0c1a30] text-xs font-bold transition-all cursor-pointer self-start sm:self-auto shrink-0 flex items-center gap-1.5 shadow-xs"
            >
              <span>{readinessReport.hasSufficientData ? 'Open Readiness Predictor' : 'Take Diagnostic Test'}</span>
              <ChevronRight className="w-3.5 h-3.5 text-blue-700" />
            </button>
          </div>
        </div>

        {/* 6. DAILY STUDY SUMMARY (REAL DATA ONLY) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Daily Study Summary
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Today: {todayFormatted}
            </span>
          </div>

          {totalTodayCount === 0 ? (
            /* Empty State for Daily Study Summary */
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                <ListTodo className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                  No Study Tasks Scheduled for Today
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  You haven&apos;t scheduled any tasks for today yet. Build your daily discipline by planning your quant drills, reasoning sets, or editorial reading.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/study-planner')}
                className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Your First Study Task</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Tasks Completed */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/80 space-y-1">
                <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Completed Today</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-900 dark:text-white font-mono tabular-nums">
                  {completedTodayCount}
                  <span className="text-xs font-normal text-emerald-700 dark:text-emerald-300 ml-1">
                    of {totalTodayCount} tasks
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {todayProgressPercent}% daily goal reached
                </p>
              </div>

              {/* Tasks Remaining */}
              <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 space-y-1">
                <div className="text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Remaining Tasks</span>
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-2xl font-extrabold text-blue-900 dark:text-white font-mono tabular-nums">
                  {remainingTodayCount}
                  <span className="text-xs font-normal text-blue-700 dark:text-blue-300 ml-1">
                    tasks pending
                  </span>
                </div>
                <p className="text-[11px] text-blue-700 dark:text-blue-400">
                  {remainingTodayCount === 0
                    ? 'All tasks completed!'
                    : 'Pending completion for today'}
                </p>
              </div>

              {/* Study Time Planned & Completed */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Study Duration</span>
                  <Timer className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                </div>
                <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono tabular-nums">
                  {completedTodayDurationMinutes}m
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                    / {todayDurationMinutes}m planned
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Actual duration from scheduled tasks
                </p>
              </div>

              {/* Subjects Scheduled */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Scheduled Subjects</span>
                  <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                </div>
                <div className="flex flex-wrap gap-1">
                  {scheduledSubjectsToday.map((subj) => (
                    <span
                      key={subj}
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#0c1a30] dark:text-slate-200 truncate max-w-[130px]"
                      title={subj}
                    >
                      {subj}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  {scheduledSubjectsToday.length} distinct subject area{scheduledSubjectsToday.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3 & 4. TODAY'S STUDY PLAN & PROGRESS TRACKER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Today's Tasks Interactive Column (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Today&apos;s Study Plan
                </h3>
              </div>
              <button
                onClick={() => navigate('/study-planner')}
                type="button"
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>View Full Study Plan</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Real Progress Bar */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Today&apos;s Completion Progress:</span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                  {completedTodayCount} of {totalTodayCount} tasks ({todayProgressPercent}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-teal-500 rounded-full transition-all duration-300"
                  style={{ width: `${todayProgressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                <span>Planned: {todayDurationMinutes} mins</span>
                <span className="text-teal-700 dark:text-teal-400 font-medium">Click checkbox to complete / reopen</span>
              </div>
            </div>

            {/* List of Today's Tasks */}
            {todayTasks.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    No Tasks for Today
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
                    Plan your schedule in the study planner to track daily progress and stay consistent.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/study-planner')}
                  className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Study Task</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {todayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                      task.completed
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-200/90 dark:border-emerald-800'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 shadow-2xs'
                    }`}
                  >
                    {/* Left: Interactive Checkbox & Details */}
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskCompletion(task.id)}
                        className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer shrink-0 focus:outline-hidden"
                        title={task.completed ? 'Reopen task' : 'Mark completed'}
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 fill-emerald-100 dark:fill-emerald-950" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-slate-400" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSubjectColor(
                              task.subject
                            )}`}
                          >
                            {task.subject === 'Custom Subject'
                              ? task.customSubjectName || 'Custom'
                              : task.subject}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {task.startTime ? `${task.startTime} · ` : ''}
                            {task.durationMinutes} mins
                          </span>
                          {task.priority === 'High' && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                              High Priority
                            </span>
                          )}
                        </div>

                        <div
                          className={`text-sm font-bold ${
                            task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-[#0c1a30] dark:text-white'
                          }`}
                        >
                          {task.title}
                        </div>

                        {task.notes && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-1">
                            &quot;{task.notes}&quot;
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right: Quick Planner Action */}
                    <button
                      onClick={() => navigate('/study-planner')}
                      type="button"
                      className="self-center px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all shrink-0 cursor-pointer"
                    >
                      Planner
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7. RECENT ACTIVITY (REAL DATA DERIVED FROM COMPLETED TASKS & SESSIONS) (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    Recent Activity
                  </h3>
                </div>
                <span className="text-xs text-slate-400 dark:text-slate-500">Real Log</span>
              </div>

              {recentCompletedActivity.length === 0 ? (
                /* Clear Empty State */
                <div className="py-8 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-700">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      No Recent Activity Recorded
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
                      Complete a scheduled study task or practice session to log your preparation milestones here.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/practice/quant')}
                    type="button"
                    className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Launch First Drill</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                /* Real Completed Tasks & Practice Activity List */
                <div className="space-y-3">
                  {recentCompletedActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            activity.type === 'sectional'
                              ? 'bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300'
                              : activity.type === 'practice'
                              ? activity.subject === 'Reasoning Ability'
                                ? 'bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300'
                                : activity.subject === 'English Language'
                                ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300'
                                : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {activity.type === 'sectional' ? (
                            <Timer className="w-3.5 h-3.5" />
                          ) : activity.type === 'practice' ? (
                            activity.subject === 'Reasoning Ability' ? (
                              <Brain className="w-3.5 h-3.5" />
                            ) : activity.subject === 'English Language' ? (
                              <BookOpen className="w-3.5 h-3.5" />
                            ) : (
                              <Calculator className="w-3.5 h-3.5" />
                            )
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold text-[#0c1a30] dark:text-white line-clamp-1">
                            {activity.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-teal-800 dark:text-teal-400">
                              {activity.subject}
                            </span>
                            <span>·</span>
                            <span>{activity.duration}</span>
                            <span>·</span>
                            <span className="font-medium text-blue-700 dark:text-blue-400">
                              {activity.badge}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                        {activity.dateStr}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Verified Preparation Data</span>
              </span>
              <button
                onClick={() => navigate('/practice/quant')}
                className="text-blue-700 dark:text-blue-400 font-semibold hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>Start Practice</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. QUICK ACCESS NAVIGATION CARDS (8 CARDS) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Quick Practice &amp; Study Access
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Jump directly into dedicated section drills, mock simulations, or study tools.
              </p>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium hidden sm:inline">
              {quickAccessCards.length} Modules Available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickAccessCards.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-all hover:shadow-xs cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${item.iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${item.badgeClass}`}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#0c1a30] dark:text-white mb-1 group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
                    <span>Open Section</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CURRICULUM SYLLABUS MATRIX (HONEST LABELS, NO FABRICATED STATISTICS) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Banking Examination Syllabus Framework
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {syllabusOverview.isAvailable ? syllabusOverview.summaryText : 'Syllabus progress unavailable'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Standard curriculum breakdown aligned with {selectedExams.map((e) => e.code).join(', ')} ({getStageLabel(preferences.stage).toLowerCase()}).
              </p>
            </div>
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800 px-2.5 py-1 rounded-md self-start sm:self-auto">
              {getLevelLabel(preferences.level)} Track
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
            {/* Quantitative Aptitude */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 space-y-2">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white flex items-center justify-between">
                <span>Quantitative Aptitude</span>
                <span className="text-[11px] text-blue-700 dark:text-blue-400 font-mono font-semibold">
                  {syllabusOverview.subjects.quant.completedTopicsCount} / {syllabusOverview.subjects.quant.totalTopicsCount} Done
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Simplification, Series, Quadratic, DI &amp; Arithmetic drills.
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  {quantPracticeHistory.length > 0
                    ? `Latest: ${quantPracticeHistory[0].accuracyPercentage}% Acc`
                    : 'Ready to drill'}
                </span>
                <button
                  onClick={() => navigate('/practice/quant')}
                  className="text-blue-700 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                >
                  Start Practice &rarr;
                </button>
              </div>
            </div>

            {/* Reasoning Ability */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 space-y-2">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white flex items-center justify-between">
                <span>Reasoning Ability</span>
                <span className="text-[11px] text-teal-700 dark:text-teal-400 font-mono font-semibold">
                  {syllabusOverview.subjects.reasoning.completedTopicsCount} / {syllabusOverview.subjects.reasoning.totalTopicsCount} Done
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Puzzles, Seating Arrangements, Syllogisms &amp; Inequality drills.
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  {reasoningPracticeHistory.length > 0
                    ? `Latest: ${reasoningPracticeHistory[0].accuracyPercentage}% Acc`
                    : 'Ready to drill'}
                </span>
                <button
                  onClick={() => navigate('/practice/reasoning')}
                  className="text-teal-700 dark:text-teal-400 hover:underline font-semibold cursor-pointer"
                >
                  Start Practice &rarr;
                </button>
              </div>
            </div>

            {/* English Language */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 space-y-2">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white flex items-center justify-between">
                <span>English Language</span>
                <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-mono font-semibold">
                  {syllabusOverview.subjects.english.completedTopicsCount} / {syllabusOverview.subjects.english.totalTopicsCount} Done
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Reading Comprehension, Cloze Tests, Error Spotting &amp; Vocabulary.
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                  {englishPracticeHistory.length > 0
                    ? `Latest: ${englishPracticeHistory[0].accuracyPercentage}% Acc`
                    : 'Ready to drill'}
                </span>
                <button
                  onClick={() => navigate('/practice/english')}
                  className="text-indigo-700 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                >
                  Start Practice &rarr;
                </button>
              </div>
            </div>

            {/* General Awareness */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 space-y-2">
              <div className="text-xs font-bold text-[#0c1a30] dark:text-white flex items-center justify-between">
                <span>General Awareness</span>
                <span className="text-[11px] text-amber-700 dark:text-amber-400 font-mono">
                  {syllabusOverview.subjects.generalAwareness.completedTopicsCount} / {syllabusOverview.subjects.generalAwareness.totalTopicsCount} Done
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Banking Awareness, RBI Policies, Current Affairs &amp; Financial terms.
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-between items-center text-xs">
                <span className="text-slate-400 dark:text-slate-500 text-[11px]">Study in Planner</span>
                <button
                  onClick={() => navigate('/study-planner')}
                  className="text-amber-700 dark:text-amber-400 hover:underline font-semibold cursor-pointer"
                >
                  Add Task &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {PAYMENTS_ENABLED && !FREE_MODE && (
        <ExamPassModal
          isOpen={isPassModalOpen}
          onClose={() => setIsPassModalOpen(false)}
          initialPlanId={modalPlanId}
          onSuccess={(unlocked) => setActivePass(unlocked)}
        />
      )}

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={handleCloseOnboarding}
        onSaved={handleCloseOnboarding}
      />

      <FeedbackModal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        defaultCategory={FREE_MODE ? 'Feature Request' : '6-Month Free Experiment'}
      />
    </AppLayout>
  );
};
