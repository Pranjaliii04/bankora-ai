/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { useStudyTasks } from '../context/TaskContext.tsx';
import {
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSubject,
  PracticeTopicInfo,
} from '../types/practice.ts';
import {
  AdaptiveConfig,
  AdaptivePerformanceDiagnosis,
  AdaptiveSessionSummary,
  InSessionAdaptationEvent,
  AdaptiveCoachMessage,
} from '../types/adaptivePractice.ts';
import { TargetExam, TargetStage } from '../types/targetCoach.ts';
import {
  getAvailableTopics,
  diagnoseStudentReadinessForTopic,
  buildAdaptiveQuestionSet,
  evaluateInSessionAdaptation,
  calculateAdaptiveSessionSummary,
} from '../utils/adaptiveEngine.ts';
import { savePracticeAttempt } from '../utils/practiceStorage.ts';
import {
  Zap,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Award,
  Sparkles,
  BarChart3,
  BookOpen,
  Calendar,
  AlertCircle,
  HelpCircle,
  Send,
  ArrowRight,
  TrendingUp,
  Sliders,
  Filter,
} from 'lucide-react';

const PRESET_COACH_QUESTIONS = [
  'Analyze my mistakes in this session',
  'How do I solve the questions I got wrong faster?',
  'What should my next 3 practice drills be?',
  'How can I avoid negative marking penalties in Prelims?',
];

export const AdaptivePracticePage: React.FC = () => {
  const { navigate, selectedExam } = useNavigation();
  const { user } = useAuth();
  const { preferences, primaryExam } = usePreferences();
  const { addTask } = useStudyTasks();
  const userId = user?.id || 'guest';

  // Available Exams List
  const SUPPORTED_EXAMS: TargetExam[] = [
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

  // Map initial exam from preferences or selectedExam
  const initialExam: TargetExam = useMemo(() => {
    const code = primaryExam?.code || selectedExam?.name || '';
    const match = SUPPORTED_EXAMS.find((ex) => code.toLowerCase().includes(ex.toLowerCase()));
    return match || 'IBPS PO';
  }, [primaryExam, selectedExam]);

  // View Mode: 'config' | 'practice' | 'results'
  const [viewMode, setViewMode] = useState<'config' | 'practice' | 'results'>('config');

  // Config State
  const [selectedTargetExam, setSelectedTargetExam] = useState<TargetExam>(initialExam);
  const [selectedStage, setSelectedStage] = useState<TargetStage>(
    preferences.stage === 'mains' ? 'Mains' : 'Prelims'
  );
  const [selectedSubject, setSelectedSubject] = useState<PracticeSubject>('quant');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<PracticeDifficulty>('Moderate');
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<number>(10);
  const [selectedTimeLimit, setSelectedTimeLimit] = useState<number>(10); // minutes (0 = untimed)
  const [selectedPracticeMode, setSelectedPracticeMode] = useState<'study' | 'test'>('study');

  // Available topics for selected subject
  const availableTopics = useMemo<PracticeTopicInfo[]>(() => {
    return getAvailableTopics(selectedSubject);
  }, [selectedSubject]);

  // Performance Diagnosis for current subject + topic
  const diagnosis = useMemo<AdaptivePerformanceDiagnosis>(() => {
    return diagnoseStudentReadinessForTopic(userId, selectedSubject, selectedTopicId);
  }, [userId, selectedSubject, selectedTopicId]);

  // Automatically update suggested starting difficulty when topic/subject changes
  useEffect(() => {
    if (diagnosis.recommendedDifficulty) {
      setSelectedDifficulty(diagnosis.recommendedDifficulty);
    }
  }, [diagnosis.recommendedDifficulty]);

  // Active Practice State
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number | null>>({});
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [poolNote, setPoolNote] = useState<string | undefined>(undefined);

  // In-session adaptive difficulty tracking
  const [currentTier, setCurrentTier] = useState<PracticeDifficulty>('Moderate');
  const [consecutiveCorrect, setConsecutiveCorrect] = useState<number>(0);
  const [consecutiveIncorrect, setConsecutiveIncorrect] = useState<number>(0);
  const [adaptationEvents, setAdaptationEvents] = useState<InSessionAdaptationEvent[]>([]);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Results State
  const [sessionSummary, setSessionSummary] = useState<AdaptiveSessionSummary | null>(null);
  const hasSavedAttemptRef = useRef<boolean>(false);
  const [plannerAdded, setPlannerAdded] = useState<boolean>(false);

  // AI Practice Coach State
  const [coachMessages, setCoachMessages] = useState<AdaptiveCoachMessage[]>([]);
  const [coachInput, setCoachInput] = useState<string>('');
  const [isLoadingCoach, setIsLoadingCoach] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          // Check if time limit reached in test mode
          if (selectedTimeLimit > 0 && next >= selectedTimeLimit * 60) {
            handleCompleteSession(next);
          }
          return next;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, isPaused, selectedTimeLimit]);

  // Auto-scroll coach chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [coachMessages, isLoadingCoach]);

  // Start Adaptive Practice Session
  const handleStartPractice = () => {
    const config: AdaptiveConfig = {
      exam: selectedTargetExam,
      stage: selectedStage,
      subject: selectedSubject,
      topicId: selectedTopicId,
      baselineDifficulty: selectedDifficulty,
      questionCount: selectedQuestionCount,
      timeLimitMinutes: selectedTimeLimit,
      practiceMode: selectedPracticeMode,
    };

    const { questions: builtQuestions, note } = buildAdaptiveQuestionSet(config);

    if (builtQuestions.length === 0) {
      alert('No verified questions found for this selection. Please select another topic or "All Topics".');
      return;
    }

    setQuestions(builtQuestions);
    setPoolNote(note);
    setActiveQuestionIndex(0);
    setUserAnswers({});
    setIsAnswerSubmitted({});
    setElapsedSeconds(0);
    setIsTimerRunning(true);
    setIsPaused(false);
    setCurrentTier(selectedDifficulty);
    setConsecutiveCorrect(0);
    setConsecutiveIncorrect(0);
    setAdaptationEvents([]);
    hasSavedAttemptRef.current = false;
    setPlannerAdded(false);
    setViewMode('practice');
  };

  const currentQuestion = questions[activeQuestionIndex];
  const isLastQuestion = activeQuestionIndex === questions.length - 1;
  const currentSelectedOption = currentQuestion ? userAnswers[currentQuestion.id] ?? null : null;
  const isCurrentSubmitted = currentQuestion ? Boolean(isAnswerSubmitted[currentQuestion.id]) : false;

  // Select an option
  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isCurrentSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  // Submit Answer for the current question
  const handleSubmitCurrentAnswer = () => {
    if (!currentQuestion || currentSelectedOption === null) return;

    const isCorrect = currentSelectedOption === currentQuestion.correctOptionIndex;

    setIsAnswerSubmitted((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));

    // Update consecutive streaks for dynamic adaptation
    let newConsecutiveCorrect = isCorrect ? consecutiveCorrect + 1 : 0;
    let newConsecutiveIncorrect = !isCorrect ? consecutiveIncorrect + 1 : 0;

    setConsecutiveCorrect(newConsecutiveCorrect);
    setConsecutiveIncorrect(newConsecutiveIncorrect);

    // Evaluate adaptation
    const adaptation = evaluateInSessionAdaptation(
      currentTier,
      newConsecutiveCorrect,
      newConsecutiveIncorrect
    );

    if (adaptation.shouldChange) {
      const event: InSessionAdaptationEvent = {
        questionNumber: activeQuestionIndex + 1,
        previousDifficulty: currentTier,
        newDifficulty: adaptation.newDifficulty,
        reason: adaptation.reason,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setAdaptationEvents((prev) => [...prev, event]);
      setCurrentTier(adaptation.newDifficulty);
      setConsecutiveCorrect(0);
      setConsecutiveIncorrect(0);
    }
  };

  // Move to next question or complete session
  const handleNextQuestion = () => {
    if (isLastQuestion) {
      handleCompleteSession(elapsedSeconds);
    } else {
      setActiveQuestionIndex((prev) => prev + 1);
    }
  };

  // Skip question
  const handleSkipQuestion = () => {
    if (!currentQuestion) return;
    if (isLastQuestion) {
      handleCompleteSession(elapsedSeconds);
    } else {
      setActiveQuestionIndex((prev) => prev + 1);
    }
  };

  // Complete session and compute authentic summary
  const handleCompleteSession = (finalDuration: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsTimerRunning(false);

    let subjectTitle = 'Quantitative Aptitude';
    if (selectedSubject === 'reasoning') subjectTitle = 'Reasoning Ability';
    if (selectedSubject === 'english') subjectTitle = 'English Language';

    const config: AdaptiveConfig = {
      exam: selectedTargetExam,
      stage: selectedStage,
      subject: selectedSubject,
      topicId: selectedTopicId,
      baselineDifficulty: selectedDifficulty,
      questionCount: selectedQuestionCount,
      timeLimitMinutes: selectedTimeLimit,
      practiceMode: selectedPracticeMode,
    };

    const summary = calculateAdaptiveSessionSummary({
      userId,
      config,
      subjectTitle,
      questions,
      userAnswers,
      isSubmitted: isAnswerSubmitted,
      durationSeconds: finalDuration,
      adaptationEvents,
      endingDifficulty: currentTier,
    });

    setSessionSummary(summary);

    // Save to practice history (idempotent; only once)
    if (!hasSavedAttemptRef.current) {
      hasSavedAttemptRef.current = true;
      savePracticeAttempt({
        userId,
        subject: selectedSubject,
        topicId: config.topicId,
        topicName: summary.topicName,
        difficulty: summary.endingDifficulty,
        totalQuestions: summary.totalQuestions,
        correctCount: summary.correctCount,
        incorrectCount: summary.incorrectCount,
        unansweredCount: summary.unansweredCount,
        accuracyPercentage: summary.accuracyPercentage,
        durationSeconds: finalDuration,
        testType: 'practice',
        stage: selectedStage === 'Mains' ? 'mains' : 'prelims',
      });
    }

    // Initialize Coach welcome message
    setCoachMessages([
      {
        id: 'msg_welcome',
        sender: 'assistant',
        text: `**Bankora AI Practice Coach · Adaptive Analysis**\n\nYou attempted **${summary.attemptedCount}/${summary.totalQuestions} questions** in **${summary.subjectTitle}** (${summary.accuracyPercentage}% accuracy).\n\n• **Adaptive Trajectory:** Started at **${summary.startingDifficulty}** tier, concluded at **${summary.endingDifficulty}**.\n• **Immediate Next Step:** ${summary.recommendedNextStep}\n\nAsk me any question below to deconstruct your missed questions, optimize pacing, or plan your next drill!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: false,
        model: 'Bankora Rule-Based Mentor',
      },
    ]);

    setViewMode('results');
  };

  // Add recommended drill to study planner
  const handleAddToStudyPlanner = async () => {
    if (!sessionSummary) return;

    const today = new Date().toISOString().split('T')[0];
    let taskSubject: any = 'Quantitative Aptitude';
    if (selectedSubject === 'reasoning') taskSubject = 'Reasoning Ability';
    if (selectedSubject === 'english') taskSubject = 'English Language';

    await addTask({
      title: `[Adaptive Drill] ${sessionSummary.topicName} (${sessionSummary.nextRecommendedDifficulty})`,
      subject: taskSubject,
      date: today,
      durationMinutes: 20,
      priority: sessionSummary.accuracyPercentage < 65 ? 'High' : 'Medium',
      notes: `Adaptive Follow-up: ${sessionSummary.recommendedNextStep}. Target topics: ${
        sessionSummary.suggestedRevisionTopics.join(', ') || sessionSummary.topicName
      }.`,
      completed: false,
    });

    setPlannerAdded(true);
  };

  // Ask AI Practice Coach
  const handleAskCoach = async (questionText: string) => {
    if (!questionText.trim() || !sessionSummary || isLoadingCoach) return;

    const userMsg: AdaptiveCoachMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: questionText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCoachMessages((prev) => [...prev, userMsg]);
    setCoachInput('');
    setIsLoadingCoach(true);

    try {
      const res = await fetch('/api/adaptive-practice/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionText.trim(),
          sessionSummary,
          studentContext: { examName: selectedTargetExam },
        }),
      });

      if (!res.ok) throw new Error('AI Coach service unavailable');

      const data = await res.json();
      const botMsg: AdaptiveCoachMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Guidance calibrated to your latest session data.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: Boolean(data.isLiveAi),
        model: data.model || (data.isLiveAi ? 'gemini-2.5-flash' : 'Bankora Rule-Based Mentor'),
      };
      setCoachMessages((prev) => [...prev, botMsg]);
    } catch {
      // Offline fallback
      const botMsg: AdaptiveCoachMessage = {
        id: `bot_err_${Date.now()}`,
        sender: 'assistant',
        text: `**[Bankora AI Tactical Advisory · Offline Rule Engine]**\n*(Note: Live AI service is currently unreachable; providing deterministic guidance from your submitted session.)*\n\nFor ${sessionSummary.subjectTitle} (${sessionSummary.topicName}), your session accuracy was **${sessionSummary.accuracyPercentage}%** at **${sessionSummary.averageTimePerAttemptSeconds}s/q**. Prioritize error review for missed questions to eliminate negative marking penalties (-0.25).`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isLiveAi: false,
        model: 'Bankora Rule Engine (Offline)',
      };
      setCoachMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoadingCoach(false);
    }
  };

  // Format seconds to mm:ss
  const formatSeconds = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  return (
    <AppLayout
      pageTitle="AI-Powered Adaptive Practice"
      pageDescription="Personalized problem sets that dynamically adjust difficulty based on your authentic accuracy and solving speed."
      breadcrumbs={[
        { label: 'Practice', path: '/dashboard' },
        { label: 'Adaptive Practice' },
      ]}
    >
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* ========================================================= */}
        {/* VIEW 1: CONFIGURATION & PERFORMANCE DIAGNOSIS              */}
        {/* ========================================================= */}
        {viewMode === 'config' && (
          <div className="space-y-6">
            {/* Header Banner */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Real-Time Difficulty Adaptation</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-[#0c1a30] dark:text-white">
                  Adaptive Practice Studio
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                  Calibrate your practice sessions to your exact mastery level. As you answer questions, the engine adjusts difficulty in real time based on your accuracy and pacing.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  Target: {selectedTargetExam} ({selectedStage.toUpperCase()})
                </span>
              </div>
            </div>

            {/* Performance Diagnosis Card (Rule-Based, Transparent Grounding) */}
            <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-slate-50 dark:from-blue-950/50 dark:via-indigo-950/40 dark:to-slate-900 rounded-3xl p-4 sm:p-6 border border-blue-200/80 dark:border-blue-800/70 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                      Grounded Performance Diagnosis
                    </span>
                    <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                      {diagnosis.diagnosisLabel}
                    </h3>
                  </div>
                </div>

                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${
                    diagnosis.dataSufficiency === 'sufficient'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : diagnosis.dataSufficiency === 'limited'
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {diagnosis.dataSufficiency === 'sufficient'
                    ? 'Verified Historical Evidence'
                    : diagnosis.dataSufficiency === 'limited'
                    ? 'Preliminary Evidence (Limited)'
                    : 'Initial Baseline Set'}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-2xl border border-blue-100 dark:border-blue-900/70">
                {diagnosis.diagnosisReason}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold block">Recorded Sessions</span>
                  <span className="text-sm font-bold text-[#0c1a30] dark:text-white font-mono">
                    {diagnosis.historicalAttemptsCount} sessions
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold block">Recorded Accuracy</span>
                  <span className="text-sm font-bold text-[#0c1a30] dark:text-white font-mono">
                    {diagnosis.historicalAccuracy !== null ? `${diagnosis.historicalAccuracy}%` : 'Not available yet'}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold block">Average Pace</span>
                  <span className="text-sm font-bold text-[#0c1a30] dark:text-white font-mono">
                    {diagnosis.averagePaceSeconds !== null ? `${diagnosis.averagePaceSeconds}s / q` : 'Not timed yet'}
                  </span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold block">Recommended Tier</span>
                  <span className="text-sm font-bold text-blue-700 dark:text-blue-400 font-mono">
                    {diagnosis.recommendedDifficulty}
                  </span>
                </div>
              </div>
            </div>

            {/* Configuration Form */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Sliders className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h2 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Configure Practice Parameters
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 1. Target Exam */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Target Examination
                  </label>
                  <select
                    value={selectedTargetExam}
                    onChange={(e) => setSelectedTargetExam(e.target.value as TargetExam)}
                    className="w-full min-h-[42px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    {SUPPORTED_EXAMS.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Target Stage */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Exam Stage
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedStage('Prelims')}
                      className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        selectedStage === 'Prelims'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Prelims Stage
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedStage('Mains')}
                      className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        selectedStage === 'Mains'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Mains Stage
                    </button>
                  </div>
                </div>

                {/* 3. Subject Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Subject Section
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'quant', label: 'Quantitative' },
                      { id: 'reasoning', label: 'Reasoning' },
                      { id: 'english', label: 'English' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedSubject(s.id as PracticeSubject);
                          setSelectedTopicId('all');
                        }}
                        className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          selectedSubject === s.id
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Topic Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Topic Scope
                  </label>
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="w-full min-h-[42px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-blue-600 focus:outline-hidden"
                  >
                    <option value="all">All Topics (Adaptive Mix)</option>
                    {availableTopics.map((top) => (
                      <option key={top.id} value={top.id}>
                        {top.name} ({top.weightage})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 5. Starting Difficulty Baseline */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Baseline Starting Difficulty
                    </label>
                    <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800 px-2 py-0.5 rounded shrink-0">
                      Calibrated by Diagnosis
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Easy', 'Moderate', 'Difficult'] as PracticeDifficulty[]).map((diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          selectedDifficulty === diff
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                            : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Question Count */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Number of Questions
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setSelectedQuestionCount(cnt)}
                        className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          selectedQuestionCount === cnt
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                            : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {cnt} Qs
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7. Practice Mode */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Feedback Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPracticeMode('study')}
                      className={`p-3 min-h-[44px] rounded-xl text-left border transition-all cursor-pointer ${
                        selectedPracticeMode === 'study'
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 border-teal-300 dark:border-teal-700'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-bold">Study Mode</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Immediate feedback & step-by-step explanations
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPracticeMode('test')}
                      className={`p-3 min-h-[44px] rounded-xl text-left border transition-all cursor-pointer ${
                        selectedPracticeMode === 'test'
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-700'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-bold">Test Mode</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Exam simulation with locked answers until submission
                      </div>
                    </button>
                  </div>
                </div>

                {/* 8. Available Practice Time (Timer) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    Available Practice Time
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: 0, label: 'Untimed' },
                      { val: 5, label: '5 mins' },
                      { val: 10, label: '10 mins' },
                      { val: 20, label: '20 mins' },
                    ].map((t) => (
                      <button
                        key={t.val}
                        type="button"
                        onClick={() => setSelectedTimeLimit(t.val)}
                        className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                          selectedTimeLimit === t.val
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                            : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Launch CTA Button */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>
                    Powered by verified question bank. Difficulty adapts dynamically to your streaks.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleStartPractice}
                  className="px-6 py-3 min-h-[44px] rounded-2xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start Adaptive Practice Session</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: ACTIVE PRACTICE SESSION                           */}
        {/* ========================================================= */}
        {viewMode === 'practice' && currentQuestion && (
          <div className="space-y-5">
            {/* Session Top Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                  Question {activeQuestionIndex + 1} of {questions.length}
                </span>

                <div className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Adaptive Tier: {currentTier}</span>
                </div>

                <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                  {currentQuestion.topicName}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700">
                  <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>
                    {selectedTimeLimit > 0
                      ? formatSeconds(Math.max(0, selectedTimeLimit * 60 - elapsedSeconds))
                      : formatSeconds(elapsedSeconds)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  className="text-xs text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  title={isPaused ? 'Resume Session' : 'Pause Session'}
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to exit? Your progress so far will be finalized.')) {
                      handleCompleteSession(elapsedSeconds);
                    }
                  }}
                  className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 px-3 py-1.5 min-h-[36px] rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer"
                >
                  End Session
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#1D4ED8] h-full transition-all duration-300"
                style={{
                  width: `${Math.round(((activeQuestionIndex + 1) / questions.length) * 100)}%`,
                }}
              />
            </div>

            {poolNote && (
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-300">
                {poolNote}
              </div>
            )}

            {/* Main Question Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {selectedTargetExam} · {selectedStage.toUpperCase()} · Verified Question Bank
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                    currentQuestion.difficulty === 'Easy'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : currentQuestion.difficulty === 'Moderate'
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {currentQuestion.difficulty}
                </span>
              </div>

              {/* Optional Passage / Context */}
              {currentQuestion.passageContext && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-serif">
                  <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 font-sans">
                    Passage / Reference Context:
                  </div>
                  {currentQuestion.passageContext}
                </div>
              )}

              {/* Question Text */}
              <div className="text-sm sm:text-base font-semibold text-[#0c1a30] dark:text-white leading-relaxed">
                {currentQuestion.questionText}
              </div>

              {/* Answer Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = currentSelectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctOptionIndex;
                  const showFeedback = selectedPracticeMode === 'study' && isCurrentSubmitted;

                  let optionStyle =
                    'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100';

                  if (isSelected && !showFeedback) {
                    optionStyle =
                      'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-900 dark:text-blue-200 ring-2 ring-blue-500/20';
                  }

                  if (showFeedback) {
                    if (isCorrect) {
                      optionStyle =
                        'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-medium ring-2 ring-emerald-500/20';
                    } else if (isSelected && !isCorrect) {
                      optionStyle =
                        'bg-rose-50 dark:bg-rose-950/60 border-rose-400 dark:border-rose-500 text-rose-950 dark:text-rose-200';
                    } else {
                      optionStyle =
                        'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isCurrentSubmitted}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full p-3.5 sm:p-4 min-h-[48px] rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1 mt-0.5">{opt}</span>

                      {showFeedback && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {showFeedback && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Step-by-Step Explanation (In Study Mode after answer submission) */}
              {selectedPracticeMode === 'study' && isCurrentSubmitted && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>Verified Step-by-Step Explanation</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-200 leading-relaxed whitespace-pre-line font-mono bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    {currentQuestion.explanation}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleSkipQuestion}
                  disabled={isCurrentSubmitted}
                  className="px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer self-start sm:self-auto"
                >
                  Skip Question
                </button>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  {selectedPracticeMode === 'study' && !isCurrentSubmitted ? (
                    <button
                      type="button"
                      disabled={currentSelectedOption === null}
                      onClick={handleSubmitCurrentAnswer}
                      className="px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-40 cursor-pointer"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCurrentSubmitted && currentSelectedOption !== null) {
                          handleSubmitCurrentAnswer();
                        }
                        handleNextQuestion();
                      }}
                      className="px-6 py-2.5 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{isLastQuestion ? 'Complete Session' : 'Next Question'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: SESSION RESULTS & AI COACH ADVISORY                */}
        {/* ========================================================= */}
        {viewMode === 'results' && sessionSummary && (
          <div className="space-y-6">
            {/* Top Results Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded">
                    Adaptive Session Concluded
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0c1a30] dark:text-white mt-1">
                    Performance Summary · {sessionSummary.subjectTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Target: {sessionSummary.exam} ({sessionSummary.stage.toUpperCase()}) · {sessionSummary.topicName}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('config');
                    }}
                    className="px-4 py-2.5 min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Practice Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Dashboard &rarr;
                  </button>
                </div>
              </div>

              {/* Metric Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">Questions Attempted</span>
                  <span className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono mt-0.5 block">
                    {sessionSummary.attemptedCount}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/{sessionSummary.totalQuestions}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                    {sessionSummary.unansweredCount} skipped
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">Accuracy Rate</span>
                  <span
                    className={`text-2xl font-black font-mono mt-0.5 block ${
                      sessionSummary.accuracyPercentage >= 75
                        ? 'text-teal-700 dark:text-teal-400'
                        : sessionSummary.accuracyPercentage >= 60
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {sessionSummary.accuracyPercentage}%
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                    {sessionSummary.correctCount} correct · {sessionSummary.incorrectCount} wrong
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block">Total Duration</span>
                  <span className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono mt-0.5 block">
                    {formatSeconds(sessionSummary.durationSeconds)}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block">
                    Avg {sessionSummary.averageTimePerAttemptSeconds}s per question
                  </span>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/60 dark:to-indigo-950/50 p-4 rounded-2xl border border-blue-200/80 dark:border-blue-800">
                  <span className="text-[11px] text-blue-800 dark:text-blue-300 font-semibold block">Next Recommended Tier</span>
                  <span className="text-xl font-black text-blue-900 dark:text-blue-200 mt-0.5 block">
                    {sessionSummary.nextRecommendedDifficulty}
                  </span>
                  <span className="text-[10px] text-blue-700 dark:text-blue-400 mt-1 block">
                    {sessionSummary.accuracyPercentage >= 80 ? 'Ready to advance' : 'Rebuild consistency'}
                  </span>
                </div>
              </div>

              {/* Difficulty Breakdown */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                  Performance by Difficulty Tier
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['Easy', 'Moderate', 'Difficult'] as PracticeDifficulty[]).map((tier) => {
                    const stats = sessionSummary.difficultyBreakdown[tier];
                    const acc = stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0;
                    return (
                      <div key={tier} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[#0c1a30] dark:text-white">
                          <span>{tier} Tier</span>
                          <span className="text-slate-600 dark:text-slate-300 font-mono">
                            {stats.correct}/{stats.attempted} ({acc}%)
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              tier === 'Easy' ? 'bg-emerald-600' : tier === 'Moderate' ? 'bg-amber-600' : 'bg-rose-600'
                            }`}
                            style={{ width: `${acc}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                          {stats.presented} questions presented
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommended Next Step & Study Planner Sync */}
              <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-200">Recommended Next Step</span>
                  </div>
                  <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
                    {sessionSummary.recommendedNextStep}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddToStudyPlanner}
                  disabled={plannerAdded}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-emerald-600 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:cursor-default"
                >
                  {plannerAdded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Study Planner</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      <span>Add Drill to Study Planner</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Practice Coach Interactive Chat */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0c1a30] dark:text-white flex items-center gap-2 flex-wrap">
                      <span>Ask AI Practice Coach</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase tracking-wider shrink-0">
                        Session Grounded
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Authoritative mentorship analyzing your answers, negative marks, and speed.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Questions */}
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

              {/* Chat Log */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 max-h-96 overflow-y-auto space-y-3.5">
                {coachMessages.map((msg) => (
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
                    <span>Coach is analyzing your answers...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskCoach(coachInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={coachInput}
                  onChange={(e) => setCoachInput(e.target.value)}
                  placeholder="Ask anything about this session, question shortcuts, or negative marking..."
                  disabled={isLoadingCoach}
                  className="flex-1 min-h-[44px] bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-hidden focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isLoadingCoach || !coachInput.trim()}
                  className="px-5 py-3 min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Ask</span>
                </button>
              </form>
            </div>

            {/* Question-by-Question Review */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 md:p-7 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-[#0c1a30] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                <span>Session Question Review ({sessionSummary.questionReviews.length} Questions)</span>
              </h3>

              <div className="space-y-4">
                {sessionSummary.questionReviews.map((rev, idx) => (
                  <div
                    key={rev.questionId}
                    className={`p-4 rounded-2xl border ${
                      rev.selectedOptionIndex === null
                        ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        : rev.isCorrect
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50/40 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                    } space-y-2.5`}
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Q{idx + 1}.</span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{rev.topicName}</span>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                          {rev.difficulty}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                          rev.selectedOptionIndex === null
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                            : rev.isCorrect
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                            : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700'
                        }`}
                      >
                        {rev.selectedOptionIndex === null ? 'Skipped' : rev.isCorrect ? 'Correct (+1.0)' : 'Incorrect (-0.25)'}
                      </span>
                    </div>

                    {rev.passageContext && (
                      <div className="p-3 bg-white/70 dark:bg-slate-900/70 rounded-xl border border-slate-200/70 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 font-serif">
                        {rev.passageContext}
                      </div>
                    )}

                    <div className="text-xs font-medium text-[#0c1a30] dark:text-white">
                      {rev.questionText}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {rev.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                            oIdx === rev.correctOptionIndex
                              ? 'bg-emerald-100/70 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-bold'
                              : oIdx === rev.selectedOptionIndex
                              ? 'bg-rose-100/70 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-200 line-through'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-200 whitespace-pre-line font-mono">
                      <strong>Solution: </strong>
                      {rev.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
