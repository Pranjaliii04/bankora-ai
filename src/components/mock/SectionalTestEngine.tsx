/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  ActiveTestSession,
  ExamStage,
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSubject,
  QuestionReviewItem,
  SectionalTestAttempt,
  SectionalTestConfig,
} from '../../types/practice.ts';
import {
  SECTIONAL_TEST_CONFIGS,
  getQuestionsForSectionalTest,
} from '../../data/sectionalTestsData.ts';
import {
  composeMockFromMemoryPaper,
  composeMockTestQuestions,
  MockDifficultyLevel,
} from '../../utils/mockTestComposition.ts';
import { composeFullLengthMock } from '../../data/fullLengthMocksData.ts';
import { evaluateStudentAnswer } from '../../utils/answerEvaluation.ts';
import {
  clearActiveTestSession,
  getActiveTestSession,
  getSectionalTestHistory,
  saveActiveTestSession,
  saveSectionalTestAttempt,
} from '../../utils/practiceStorage.ts';
import { SmartMockAnalysisView } from './SmartMockAnalysisView.tsx';
import { TcsIonTestInterface } from './TcsIonTestInterface.tsx';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Award,
  Play,
  FileText,
  Check,
  X,
  HelpCircle,
  ArrowRight,
  Sliders,
  Calendar,
  ListOrdered,
  Eye,
} from 'lucide-react';

interface SectionalTestEngineProps {
  initialSubject?: PracticeSubject;
  initialStage?: ExamStage;
  launchMemoryPaperId?: string | null;
  onMemoryLaunchConsumed?: () => void;
  launchFullMockId?: string | null;
  onFullMockLaunchConsumed?: () => void;
}

export const SectionalTestEngine: React.FC<SectionalTestEngineProps> = ({
  initialSubject = 'quant',
  initialStage = 'prelims',
  launchMemoryPaperId = null,
  onMemoryLaunchConsumed,
  launchFullMockId = null,
  onFullMockLaunchConsumed,
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  // Selection states
  const [selectedSubject, setSelectedSubject] = useState<PracticeSubject>(initialSubject);
  const [selectedStage, setSelectedStage] = useState<ExamStage>(initialStage);

  // Configuration customization
  const [customQuestionCount, setCustomQuestionCount] = useState<number>(15);
  const [customDurationMinutes, setCustomDurationMinutes] = useState<number>(15);
  const [selectedDifficulty, setSelectedDifficulty] = useState<MockDifficultyLevel>('Progressive');

  // Active view: 'select' | 'test' | 'results'
  const [viewMode, setViewMode] = useState<'select' | 'test' | 'results'>('select');

  // Active session state
  const [activeSession, setActiveSession] = useState<ActiveTestSession | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [visitedQuestions, setVisitedQuestions] = useState<Record<string, boolean>>({});

  // Countdown timer state
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [timerAlert, setTimerAlert] = useState<'normal' | 'warning' | 'urgent'>('normal');
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Submit confirmation modal
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [timeoutExpiredNotice, setTimeoutExpiredNotice] = useState<boolean>(false);

  // Completed result state
  const [completedResult, setCompletedResult] = useState<SectionalTestAttempt | null>(null);
  const [showSolutions, setShowSolutions] = useState<boolean>(false);

  // History list
  const [historyList, setHistoryList] = useState<SectionalTestAttempt[]>([]);

  // Prevent duplicate submissions
  const isSubmittingRef = useRef<boolean>(false);

  // Current config matching subject & stage
  const currentConfig = useMemo(() => {
    return (
      SECTIONAL_TEST_CONFIGS.find(
        (c) => c.subject === selectedSubject && c.stage === selectedStage
      ) || SECTIONAL_TEST_CONFIGS[0]
    );
  }, [selectedSubject, selectedStage]);

  // Sync custom options when config changes
  useEffect(() => {
    setCustomQuestionCount(currentConfig.defaultQuestionCount);
    setCustomDurationMinutes(currentConfig.defaultDurationMinutes);
  }, [currentConfig]);

  // Load history on mount or userId change
  useEffect(() => {
    const list = getSectionalTestHistory(userId);
    setHistoryList(list);
  }, [userId]);

  // Restore existing active session on mount (refresh protection)
  useEffect(() => {
    const saved = getActiveTestSession(userId);
    if (saved && !saved.submitted) {
      if (saved.isPaused && typeof saved.pausedRemainingSeconds === 'number') {
        // Restore paused session without draining timer
        const left = Math.max(0, saved.pausedRemainingSeconds);
        setActiveSession(saved);
        setUserAnswers(saved.userAnswers || {});
        setMarkedForReview(saved.markedForReview || {});
        setCurrentQIndex(saved.currentQuestionIndex || 0);
        setRemainingSeconds(left);
        setIsPaused(true);
        setTimerAlert(left <= 60 ? 'urgent' : left <= 120 ? 'warning' : 'normal');
        setViewMode('test');
        if (saved.questions && saved.questions[saved.currentQuestionIndex || 0]) {
          const qId = saved.questions[saved.currentQuestionIndex || 0].id;
          setVisitedQuestions({ [qId]: true });
        }
      } else {
        const now = Date.now();
        if (now >= saved.expiresAtTimestamp) {
          // Expired while offline or tab closed -> auto submit
          handleAutoSubmitSession(saved, true);
        } else {
          // Restore session and countdown
          const left = Math.max(0, Math.floor((saved.expiresAtTimestamp - now) / 1000));
          setActiveSession(saved);
          setUserAnswers(saved.userAnswers || {});
          setMarkedForReview(saved.markedForReview || {});
          setCurrentQIndex(saved.currentQuestionIndex || 0);
          setRemainingSeconds(left);
          setIsPaused(false);
          setViewMode('test');
          // Mark current as visited
          if (saved.questions && saved.questions[saved.currentQuestionIndex || 0]) {
            const qId = saved.questions[saved.currentQuestionIndex || 0].id;
            setVisitedQuestions({ [qId]: true });
          }
        }
      }
    }
  }, [userId]);

  // High-precision countdown timer based on target expiration timestamp (frozen while paused)
  useEffect(() => {
    if (viewMode !== 'test' || !activeSession || isPaused) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, Math.floor((activeSession.expiresAtTimestamp - now) / 1000));
      setRemainingSeconds(left);

      // Warning states
      if (left <= 60) {
        setTimerAlert('urgent');
      } else if (left <= 120) {
        setTimerAlert('warning');
      } else {
        setTimerAlert('normal');
      }

      // Check for expiration
      if (left <= 0) {
        clearInterval(interval);
        handleAutoSubmitSession(activeSession, true);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [viewMode, activeSession, isPaused]);

  // Pause / Resume test handler
  const handleTogglePause = useCallback(() => {
    if (!activeSession || viewMode !== 'test') return;
    const now = Date.now();

    if (!isPaused) {
      const left = Math.max(0, Math.floor((activeSession.expiresAtTimestamp - now) / 1000));
      const pausedSession: ActiveTestSession = {
        ...activeSession,
        isPaused: true,
        pausedRemainingSeconds: left,
        pausedAtTimestamp: now,
      };
      setRemainingSeconds(left);
      setIsPaused(true);
      setActiveSession(pausedSession);
      saveActiveTestSession(pausedSession, userId);
    } else {
      const left =
        typeof activeSession.pausedRemainingSeconds === 'number'
          ? activeSession.pausedRemainingSeconds
          : remainingSeconds;
      const pauseDurationMs = activeSession.pausedAtTimestamp
        ? Math.max(0, now - activeSession.pausedAtTimestamp)
        : 0;
      const resumedSession: ActiveTestSession = {
        ...activeSession,
        isPaused: false,
        pausedRemainingSeconds: undefined,
        pausedAtTimestamp: undefined,
        startedAtTimestamp: activeSession.startedAtTimestamp + pauseDurationMs,
        expiresAtTimestamp: now + left * 1000,
      };
      setRemainingSeconds(left);
      setIsPaused(false);
      setActiveSession(resumedSession);
      saveActiveTestSession(resumedSession, userId);
    }
  }, [activeSession, viewMode, isPaused, remainingSeconds, userId]);

  // Format seconds into HH:MM:SS or MM:SS
  const formatTime = (sec: number): string => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Start memory-based paper mock session
  const startMemoryPaperSession = useCallback(
    (paperId: string) => {
      isSubmittingRef.current = false;
      setTimeoutExpiredNotice(false);

      const composed = composeMockFromMemoryPaper(paperId, 20);
      const questions = composed.questions;
      const paper = composed.sourcePaper;
      const now = Date.now();
      const durationSec = 20 * 60;
      const expiresAt = now + durationSec * 1000;

      const newSession: ActiveTestSession = {
        testId: `mem_${paper?.id || paperId}_${now}`,
        testTitle: paper?.title || 'Memory-Based Mock Simulation',
        subject: 'composite',
        stage: paper?.stage === 'Mains' ? 'mains' : 'prelims',
        examCode: paper?.examCode,
        sourcePaperId: paper?.id,
        sourcePaperTitle: paper?.title,
        sections: paper?.sections.map((s) => s.name),
        totalDurationSeconds: durationSec,
        startedAtTimestamp: now,
        expiresAtTimestamp: expiresAt,
        questions,
        userAnswers: {},
        markedForReview: {},
        currentQuestionIndex: 0,
        markingScheme: { correctMark: 1.0, negativeMark: 0.25 },
        submitted: false,
      };

      saveActiveTestSession(newSession, userId);
      setActiveSession(newSession);
      setUserAnswers({});
      setMarkedForReview({});
      setCurrentQIndex(0);
      setRemainingSeconds(durationSec);
      setTimerAlert('normal');
      setIsPaused(false);
      setViewMode('test');

      if (questions[0]) {
        setVisitedQuestions({ [questions[0].id]: true });
      }
    },
    [userId]
  );

  // Start full-length official-pattern mock session (80 / 100 / 155 / 200 Qs)
  const startFullLengthMockSession = useCallback(
    (fullMockId: string) => {
      isSubmittingRef.current = false;
      setTimeoutExpiredNotice(false);

      const { blueprint, questions } = composeFullLengthMock(fullMockId);
      const now = Date.now();
      const durationSec = blueprint.durationMinutes * 60;
      const expiresAt = now + durationSec * 1000;

      const newSession: ActiveTestSession = {
        testId: `full_${blueprint.id}_${now}`,
        testTitle: blueprint.title,
        subject: 'composite',
        stage: blueprint.stage,
        examCode: blueprint.examCode,
        sourcePaperId: blueprint.id,
        sourcePaperTitle: blueprint.title,
        sections: blueprint.sections.map((s) => s.name),
        difficultyLevel: 'Progressive',
        totalDurationSeconds: durationSec,
        startedAtTimestamp: now,
        expiresAtTimestamp: expiresAt,
        questions,
        userAnswers: {},
        markedForReview: {},
        currentQuestionIndex: 0,
        markingScheme: { correctMark: 1.0, negativeMark: blueprint.negativeMarking },
        submitted: false,
      };

      saveActiveTestSession(newSession, userId);
      setActiveSession(newSession);
      setUserAnswers({});
      setMarkedForReview({});
      setCurrentQIndex(0);
      setRemainingSeconds(durationSec);
      setTimerAlert('normal');
      setIsPaused(false);
      setViewMode('test');

      if (questions[0]) {
        setVisitedQuestions({ [questions[0].id]: true });
      }
    },
    [userId]
  );

  useEffect(() => {
    if (launchMemoryPaperId) {
      startMemoryPaperSession(launchMemoryPaperId);
      onMemoryLaunchConsumed?.();
    }
  }, [launchMemoryPaperId, startMemoryPaperSession, onMemoryLaunchConsumed]);

  useEffect(() => {
    if (launchFullMockId) {
      startFullLengthMockSession(launchFullMockId);
      onFullMockLaunchConsumed?.();
    }
  }, [launchFullMockId, startFullLengthMockSession, onFullMockLaunchConsumed]);

  // Start new test session
  const handleStartTest = () => {
    isSubmittingRef.current = false;
    setTimeoutExpiredNotice(false);

    const composition = composeMockTestQuestions({
      subject: selectedSubject,
      stage: selectedStage,
      difficulty: selectedDifficulty,
      questionCount: customQuestionCount,
    });
    const questions =
      composition.questions.length > 0
        ? composition.questions
        : getQuestionsForSectionalTest(
            selectedSubject,
            selectedStage,
            customQuestionCount
          );

    const now = Date.now();
    const durationSec = customDurationMinutes * 60;
    const expiresAt = now + durationSec * 1000;

    const newSession: ActiveTestSession = {
      testId: `${currentConfig.id}_${now}`,
      testTitle: `${currentConfig.title} (${selectedDifficulty})`,
      subject: selectedSubject,
      stage: selectedStage,
      totalDurationSeconds: durationSec,
      startedAtTimestamp: now,
      expiresAtTimestamp: expiresAt,
      questions,
      userAnswers: {},
      markedForReview: {},
      currentQuestionIndex: 0,
      markingScheme: currentConfig.markingScheme,
      submitted: false,
    };

    saveActiveTestSession(newSession, userId);
    setActiveSession(newSession);
    setUserAnswers({});
    setMarkedForReview({});
    setCurrentQIndex(0);
    setRemainingSeconds(durationSec);
    setTimerAlert('normal');
    setIsPaused(false);
    setViewMode('test');

    if (questions[0]) {
      setVisitedQuestions({ [questions[0].id]: true });
    }
  };

  // Handle option selection
  const handleSelectOption = (optionIndex: number) => {
    if (!activeSession || viewMode !== 'test') return;
    const currentQ = activeSession.questions[currentQIndex];
    if (!currentQ) return;

    const updatedAnswers = {
      ...userAnswers,
      [currentQ.id]: optionIndex,
    };
    setUserAnswers(updatedAnswers);

    // Save session snapshot to localStorage
    const updatedSession: ActiveTestSession = {
      ...activeSession,
      userAnswers: updatedAnswers,
      currentQuestionIndex: currentQIndex,
    };
    setActiveSession(updatedSession);
    saveActiveTestSession(updatedSession, userId);
  };

  // Clear response for current question
  const handleClearResponse = () => {
    if (!activeSession || viewMode !== 'test') return;
    const currentQ = activeSession.questions[currentQIndex];
    if (!currentQ) return;

    const updatedAnswers = { ...userAnswers };
    delete updatedAnswers[currentQ.id];
    setUserAnswers(updatedAnswers);

    const updatedSession: ActiveTestSession = {
      ...activeSession,
      userAnswers: updatedAnswers,
    };
    setActiveSession(updatedSession);
    saveActiveTestSession(updatedSession, userId);
  };

  // Toggle Mark for Review
  const handleToggleMarkForReview = () => {
    if (!activeSession || viewMode !== 'test') return;
    const currentQ = activeSession.questions[currentQIndex];
    if (!currentQ) return;

    const updatedMarked = {
      ...markedForReview,
      [currentQ.id]: !markedForReview[currentQ.id],
    };
    setMarkedForReview(updatedMarked);

    const updatedSession: ActiveTestSession = {
      ...activeSession,
      markedForReview: updatedMarked,
    };
    setActiveSession(updatedSession);
    saveActiveTestSession(updatedSession, userId);
  };

  // Navigate to specific question index
  const handleGoToQuestion = (index: number) => {
    if (!activeSession || index < 0 || index >= activeSession.questions.length) return;
    setCurrentQIndex(index);

    const q = activeSession.questions[index];
    if (q) {
      setVisitedQuestions((prev) => ({ ...prev, [q.id]: true }));
    }

    const updatedSession: ActiveTestSession = {
      ...activeSession,
      currentQuestionIndex: index,
    };
    setActiveSession(updatedSession);
    saveActiveTestSession(updatedSession, userId);
  };

  // Submit test calculation and persistence
  const submitTestSession = useCallback(
    (session: ActiveTestSession, wasTimeout: boolean = false) => {
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      const questions = session.questions;
      const totalQuestions = questions.length;
      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;

      const questionReviews: QuestionReviewItem[] = questions.map((q) => {
        const selectedIndex = session.userAnswers[q.id];
        const evalResult = evaluateStudentAnswer({
          question: q,
          selectedAnswer: typeof selectedIndex === 'number' ? selectedIndex : null,
          markingScheme: session.markingScheme,
        });

        if (!evalResult.isAnswered) {
          unansweredCount++;
        } else if (evalResult.isCorrect) {
          correctCount++;
        } else {
          incorrectCount++;
        }

        return {
          questionId: q.id,
          questionText: q.questionText,
          passageContext: q.passageContext,
          topicName: q.topicName,
          difficulty: q.difficulty,
          options: q.options,
          selectedOptionIndex: evalResult.selectedOptionIndex,
          correctOptionIndex: q.correctOptionIndex,
          isCorrect: evalResult.isCorrect,
          explanation: q.explanation,
        };
      });

      const attemptedCount = correctCount + incorrectCount;
      const accuracyPercentage =
        attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

      const correctMark = session.markingScheme.correctMark;
      const negativeMark = session.markingScheme.negativeMark;

      // Score calculation: +correct - incorrect
      const rawScore = correctCount * correctMark - incorrectCount * negativeMark;
      const finalScore = Number(Math.max(0, rawScore).toFixed(2));
      const maxScore = totalQuestions * correctMark;

      // Actual time taken calculation (excludes paused time)
      const effectiveNow =
        session.isPaused && session.pausedAtTimestamp ? session.pausedAtTimestamp : Date.now();
      const elapsedMs = Math.min(
        session.totalDurationSeconds * 1000,
        Math.max(0, effectiveNow - session.startedAtTimestamp)
      );
      const timeTakenSeconds = Math.max(1, Math.round(elapsedMs / 1000));

      const attemptRecord: Omit<SectionalTestAttempt, 'id' | 'completedAt'> = {
        userId,
        testId: session.testId,
        testTitle: session.testTitle,
        subject: session.subject,
        stage: session.stage,
        examCode: session.examCode,
        sourcePaperId: session.sourcePaperId,
        sourcePaperTitle: session.sourcePaperTitle,
        totalQuestions,
        attemptedCount,
        correctCount,
        incorrectCount,
        unansweredCount,
        accuracyPercentage,
        score: finalScore,
        maxScore,
        markingScheme: session.markingScheme,
        durationSeconds: session.totalDurationSeconds,
        timeTakenSeconds,
        submittedDueToTimeout: wasTimeout,
        questionReviews,
      };

      const savedAttempt = saveSectionalTestAttempt(attemptRecord);
      clearActiveTestSession(userId);

      setCompletedResult(savedAttempt);
      setActiveSession(null);
      setIsPaused(false);
      setShowSubmitModal(false);
      setTimeoutExpiredNotice(wasTimeout);
      setViewMode('results');

      // Refresh local history list
      setHistoryList(getSectionalTestHistory(userId));
    },
    [userId]
  );

  // Auto-submit wrapper
  const handleAutoSubmitSession = (session: ActiveTestSession, wasTimeout: boolean) => {
    submitTestSession(session, wasTimeout);
  };

  // Manual submit action
  const handleConfirmManualSubmit = () => {
    if (!activeSession) return;
    submitTestSession(activeSession, false);
  };

  // Palette counts for active test
  const paletteStats = useMemo(() => {
    if (!activeSession) return { answered: 0, unanswered: 0, marked: 0 };
    let answered = 0;
    let marked = 0;

    activeSession.questions.forEach((q) => {
      if (typeof userAnswers[q.id] === 'number') {
        answered++;
      }
      if (markedForReview[q.id]) {
        marked++;
      }
    });

    const unanswered = activeSession.questions.length - answered;
    return { answered, unanswered, marked };
  }, [activeSession, userAnswers, markedForReview]);

  // Current question object
  const currentQuestion: PracticeQuestion | undefined =
    activeSession?.questions[currentQIndex];

  return (
    <div className="space-y-8">
      {/* ======================================================== */}
      {/* VIEW 1: TEST SELECTION & CONFIGURATION */}
      {/* ======================================================== */}
      {viewMode === 'select' && (
        <div className="space-y-8">
          {/* Top Banner */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-3 py-1 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>TCS iON Timed CBT Drills</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1a30] dark:text-white">
                Sectional Test Practice Engine
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                Practice in an authentic TCS iON interface with Progressive calibration (Q1–Q10 Easy/Moderate, Q11+ Difficult), persistent countdown timers, and state-wise cutoff gap analysis.
              </p>
            </div>

            {/* Stage Selector */}
            <div className="flex flex-col gap-1.5 shrink-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Exam Stage Focus
              </span>
              <div className="inline-flex rounded-2xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedStage('prelims')}
                  className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                    selectedStage === 'prelims'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Prelims Practice
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStage('mains')}
                  className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
                    selectedStage === 'mains'
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Mains Practice
                </button>
              </div>
            </div>
          </div>

          {/* Subject Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto text-xs font-semibold">
            {[
              { id: 'quant' as const, label: 'Quantitative Aptitude', badge: '15 Qs / 15m' },
              { id: 'reasoning' as const, label: 'Reasoning Ability', badge: '15 Qs / 15m' },
              { id: 'english' as const, label: 'English Language', badge: '15 Qs / 15m' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedSubject(tab.id)}
                className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  selectedSubject === tab.id
                    ? 'bg-[#0c1a30] dark:bg-blue-600 text-white border-[#0c1a30] dark:border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                    selectedSubject === tab.id
                      ? 'bg-slate-800 dark:bg-blue-800 text-teal-300 dark:text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            ))}
          </div>

          {/* Test Configuration & Launchpad Card */}
          <div className="bg-gradient-to-br from-[#0c1a30] to-[#152a4a] text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    {selectedStage.toUpperCase()} SECTIONAL PRACTICE
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-xs text-slate-300">
                    Subject: {currentConfig.subject.toUpperCase()}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {currentConfig.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                  {currentConfig.description}
                </p>
              </div>

              {/* Quick Settings Badges */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-teal-400" />
                  <span>
                    Duration: <strong className="text-white">{customDurationMinutes} Mins</strong>
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-2">
                  <ListOrdered className="w-3.5 h-3.5 text-blue-400" />
                  <span>
                    Questions: <strong className="text-white">{customQuestionCount} Qs</strong>
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-medium text-amber-300">
                  Marking: +{currentConfig.markingScheme.correctMark.toFixed(2)} / -
                  {currentConfig.markingScheme.negativeMark.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Customization Options */}
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {/* Difficulty Level Selector */}
              <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/80 space-y-1.5">
                <span className="text-slate-400 font-medium">Difficulty Curve:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['Progressive', 'Mixed', 'Easy', 'Moderate', 'Difficult'] as MockDifficultyLevel[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                        selectedDifficulty === diff
                          ? 'bg-[#1D4ED8] text-white shadow-xs'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {diff === 'Progressive' ? 'Progressive (Q1–10 Easy/Mod → Hard)' : diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count Selector */}
              <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/80 space-y-1.5">
                <span className="text-slate-400 font-medium">Question Count:</span>
                <div className="flex items-center gap-2">
                  {currentConfig.availableQuestionCounts.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setCustomQuestionCount(count)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        customQuestionCount === count
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {count} Qs
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration Selector */}
              <div className="bg-slate-800/50 p-3.5 rounded-2xl border border-slate-700/80 space-y-1.5">
                <span className="text-slate-400 font-medium">Time Limit:</span>
                <div className="flex items-center gap-2">
                  {currentConfig.availableDurationsMinutes.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setCustomDurationMinutes(mins)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        customDurationMinutes === mins
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {mins} Mins
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Test CTA */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleStartTest}
                  className="w-full py-3 px-5 rounded-2xl bg-[#1D4ED8] hover:bg-blue-600 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:shadow-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Test ({selectedDifficulty})</span>
                </button>
              </div>
            </div>

            {/* Test Instructions & Disclaimers */}
            <div className="pt-4 border-t border-slate-800/80 space-y-2">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
                <span>Sectional Test Instructions &amp; Calibration Rules:</span>
              </div>
              <ul className="text-xs text-slate-400 space-y-1 list-disc pl-5">
                {currentConfig.instructions.map((inst, idx) => (
                  <li key={idx}>{inst}</li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-400 italic pt-1">
                Note: Initial practice tests use configurable sample parameters for speed and
                accuracy drills. Bankora AI does not claim to reproduce official exam schedules or
                patterns unless specifically verified.
              </p>
            </div>
          </div>

          {/* Past Sectional Test History Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Your Sectional Test Attempts
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Chronological history of completed timed practice drills with score and accuracy breakdown.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
                {historyList.length} Recorded Attempt{historyList.length === 1 ? '' : 's'}
              </span>
            </div>

            {historyList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                No sectional tests completed yet. Start your first timed practice drill above!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3">Test Name &amp; Subject</th>
                      <th className="py-3 px-3">Stage</th>
                      <th className="py-3 px-3">Score</th>
                      <th className="py-3 px-3">Accuracy</th>
                      <th className="py-3 px-3">Correct / Total</th>
                      <th className="py-3 px-3">Time Taken</th>
                      <th className="py-3 px-3 text-right">Completed At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {historyList.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-[#0c1a30] dark:text-white">{att.testTitle}</div>
                          <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            {att.subject}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              att.stage === 'mains'
                                ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                            }`}
                          >
                            {att.stage.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono font-bold text-blue-700 dark:text-blue-400">
                          {att.score} / {att.maxScore}
                        </td>
                        <td className="py-3.5 px-3 font-mono">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              att.accuracyPercentage >= 70
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {att.accuracyPercentage}%
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{att.correctCount}</span> /{' '}
                          {att.totalQuestions}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400">
                          {formatTime(att.timeTakenSeconds)}
                        </td>
                        <td className="py-3.5 px-3 text-right text-slate-400 font-mono text-[11px]">
                          {new Date(att.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VIEW 2: AUTHENTIC TCS iON TIMED TEST WORKSPACE */}
      {/* ======================================================== */}
      {viewMode === 'test' && activeSession && currentQuestion && (
        <TcsIonTestInterface
          session={activeSession}
          currentQIndex={currentQIndex}
          userAnswers={userAnswers}
          markedForReview={markedForReview}
          visitedQuestions={visitedQuestions}
          remainingSeconds={remainingSeconds}
          timerAlert={timerAlert}
          isPaused={isPaused}
          candidateName={user?.name || 'Aspirant'}
          onSelectOption={handleSelectOption}
          onClearResponse={handleClearResponse}
          onToggleMarkForReview={handleToggleMarkForReview}
          onGoToQuestion={handleGoToQuestion}
          onTogglePause={handleTogglePause}
          onOpenSubmitModal={() => setShowSubmitModal(true)}
        />
      )}

      {/* ======================================================== */}
      {/* CONFIRMATION MODAL BEFORE MANUAL SUBMIT */}
      {/* ======================================================== */}
      {showSubmitModal && activeSession && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] bg-[#0c1a30]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5">
            <button
              onClick={() => setShowSubmitModal(false)}
              type="button"
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                Submission Confirmation
              </span>
              <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white">
                Submit Mock Test?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Once submitted, answers cannot be changed. Verify your response status below:
              </p>
            </div>

            <div className="space-y-2 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-300">Total Questions:</span>
                <span className="font-bold text-slate-800 dark:text-white font-mono">
                  {activeSession.questions.length}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">Answered:</span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                  {paletteStats.answered}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-700">
                <span className="text-rose-700 dark:text-rose-400 font-medium">Unanswered:</span>
                <span className="font-bold text-rose-700 dark:text-rose-400 font-mono">
                  {paletteStats.unanswered}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-purple-700 dark:text-purple-400 font-medium">Marked for Review:</span>
                <span className="font-bold text-purple-700 dark:text-purple-400 font-mono">
                  {paletteStats.marked}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmManualSubmit}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                Yes, Submit Test
              </button>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Resume Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VIEW 3: TEST RESULTS & COMPREHENSIVE SOLUTION REVIEW */}
      {/* ======================================================== */}
      {viewMode === 'results' && completedResult && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Timeout Alert if Applicable */}
          {timeoutExpiredNotice && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <strong className="font-semibold block">Time Limit Reached</strong>
                The sectional test duration expired. All answered questions were securely submitted
                and evaluated automatically.
              </div>
            </div>
          )}

          {/* SMART MOCK-TEST ANALYSIS & DETAILED RESULTS */}
          <SmartMockAnalysisView
            attempt={completedResult}
            onRetakeTest={handleStartTest}
            onBackToCatalog={() => setViewMode('select')}
          />
        </div>
      )}
    </div>
  );
};
