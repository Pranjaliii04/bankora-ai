/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AppLayout } from '../layout/AppLayout.tsx';
import { useNavigation } from '../../context/NavigationContext.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  PracticeDifficulty,
  PracticeQuestion,
  PracticeTopicInfo,
  PracticeSubject,
  PracticeAttempt
} from '../../types/practice.ts';
import {
  getPracticeHistory,
  savePracticeAttempt
} from '../../utils/practiceStorage.ts';
import {
  Play,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Check,
  Award,
  History,
  ShieldCheck,
  FileText,
  Sparkles,
  Zap
} from 'lucide-react';

type ViewMode = 'selection' | 'practice' | 'results';

interface QuestionState {
  questionId: string;
  selectedOption: number | null; // 0, 1, 2, 3
  isSubmitted: boolean;
  isCorrect: boolean;
}

export interface PracticeEngineProps {
  subject: PracticeSubject;
  subjectTitle: string;
  subjectDescription: string;
  sectionBadgeText: string;
  icon: React.ComponentType<{ className?: string }>;
  topics: PracticeTopicInfo[];
  questionsPool: PracticeQuestion[];
  getQuestions: (topicId: string, difficulty: PracticeDifficulty) => PracticeQuestion[];
  breadcrumbs: Array<{ label: string; path?: string }>;
}

export const PracticeEngine: React.FC<PracticeEngineProps> = ({
  subject,
  subjectTitle,
  subjectDescription,
  sectionBadgeText,
  icon: SubjectIcon,
  topics,
  getQuestions,
  breadcrumbs,
}) => {
  const { navigate, selectedExam } = useNavigation();
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  // Topic & Difficulty Selection State
  const [selectedTopicId, setSelectedTopicId] = useState<string>(topics[0]?.id || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState<PracticeDifficulty>('Moderate');
  const [viewMode, setViewMode] = useState<ViewMode>('selection');

  // Practice History State
  const [history, setHistory] = useState<PracticeAttempt[]>([]);

  useEffect(() => {
    setHistory(getPracticeHistory(subject, userId));
  }, [subject, userId]);

  // Active Session State
  const [sessionQuestions, setSessionQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [questionStates, setQuestionStates] = useState<Record<string, QuestionState>>({});
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [lastFinishedAttempt, setLastFinishedAttempt] = useState<PracticeAttempt | null>(null);

  // Timer reference
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isTimerActive) {
      timerRef.current = setInterval(() => {
        setDurationSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive]);

  const activeTopic = useMemo(() => {
    return topics.find((t) => t.id === selectedTopicId) || topics[0];
  }, [topics, selectedTopicId]);

  // Start Practice Action
  const handleStartPractice = () => {
    const questions = getQuestions(selectedTopicId, selectedDifficulty);
    setSessionQuestions(questions);
    setCurrentIndex(0);

    // Initialize question states
    const initialStates: Record<string, QuestionState> = {};
    questions.forEach((q) => {
      initialStates[q.id] = {
        questionId: q.id,
        selectedOption: null,
        isSubmitted: false,
        isCorrect: false,
      };
    });
    setQuestionStates(initialStates);

    setDurationSeconds(0);
    setIsTimerActive(true);
    setViewMode('practice');
  };

  const currentQuestion = sessionQuestions[currentIndex];
  const currentState = currentQuestion ? questionStates[currentQuestion.id] : undefined;

  // Handle Option Select (locked after submission)
  const handleSelectOption = (index: number) => {
    if (!currentQuestion || currentState?.isSubmitted) return;

    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        selectedOption: index,
      },
    }));
  };

  // Submit Answer Action
  const handleSubmitAnswer = () => {
    if (!currentQuestion || !currentState || currentState.selectedOption === null || currentState.isSubmitted) {
      return;
    }

    const isCorrect = currentState.selectedOption === currentQuestion.correctOptionIndex;

    setQuestionStates((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        isSubmitted: true,
        isCorrect,
      },
    }));
  };

  // Finish Practice Session
  const handleFinishSession = () => {
    setIsTimerActive(false);

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    sessionQuestions.forEach((q) => {
      const state = questionStates[q.id];
      if (!state || !state.isSubmitted || state.selectedOption === null) {
        unansweredCount++;
      } else if (state.isCorrect) {
        correctCount++;
      } else {
        incorrectCount++;
      }
    });

    const totalQuestions = sessionQuestions.length;
    const attemptedCount = correctCount + incorrectCount;
    const accuracyPercentage =
      attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;

    const attempt = savePracticeAttempt({
      userId,
      subject,
      topicId: activeTopic.id,
      topicName: activeTopic.name,
      difficulty: selectedDifficulty,
      totalQuestions,
      correctCount,
      incorrectCount,
      unansweredCount,
      accuracyPercentage,
      durationSeconds,
    });

    setLastFinishedAttempt(attempt);
    setHistory(getPracticeHistory(subject, userId));
    setViewMode('results');
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  return (
    <AppLayout
      pageTitle={subjectTitle}
      pageDescription={subjectDescription}
      breadcrumbs={breadcrumbs}
    >
      <div className="space-y-7 max-w-6xl">
        {/* VIEW 1: TOPIC SELECTION */}
        {viewMode === 'selection' && (
          <div className="space-y-8">
            {/* Top Workspace Header */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2.5 py-0.5 rounded-md">
                  <SubjectIcon className="w-3.5 h-3.5" />
                  <span>{sectionBadgeText}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0c1a30] dark:text-white">
                  {subjectTitle} Workspace
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                  Calibrated for <strong className="text-slate-800 dark:text-slate-200">{selectedExam.name}</strong>. Choose a target topic and difficulty to launch interactive problem sets.
                </p>
              </div>

              {/* Difficulty Selector Tabs */}
              <div className="flex flex-col gap-2 shrink-0">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Target Difficulty
                </span>
                <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {(['Easy', 'Moderate', 'Difficult'] as PracticeDifficulty[]).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[36px] ${
                        selectedDifficulty === diff
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ADAPTIVE PRACTICE PROMINENT CALLOUT BANNER */}
            <div className="bg-gradient-to-r from-teal-50 via-blue-50 to-indigo-50 dark:from-teal-950/50 dark:via-slate-900 dark:to-blue-950/50 rounded-3xl p-5 sm:p-6 border border-teal-200/90 dark:border-teal-800/70 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 uppercase tracking-wider">
                      Real-Time Adaptation
                    </span>
                    <span className="text-xs font-bold text-[#0c1a30] dark:text-white">
                      AI-Powered Adaptive Practice
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 max-w-xl">
                    Prefer questions that dynamically adjust to your streak and speed? Launch the adaptive engine with performance-grounded calibration.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/practice/adaptive')}
                className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-auto min-h-[42px]"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Launch Adaptive Mode &rarr;</span>
              </button>
            </div>

            {/* Selected Topic Launchpad Card */}
            <div className="bg-gradient-to-br from-[#0c1a30] to-[#152a4a] text-white rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-teal-400 uppercase tracking-wider">
                    Ready to practice
                  </span>
                  <h3 className="text-xl font-extrabold text-white">
                    {activeTopic.name}
                  </h3>
                  <p className="text-xs text-slate-300 max-w-lg">
                    {activeTopic.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-medium text-slate-300">
                    Difficulty: <span className="text-teal-300 font-bold">{selectedDifficulty}</span>
                  </div>
                  <button
                    onClick={handleStartPractice}
                    type="button"
                    className="px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 text-white text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Start Practice Session</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
                <span>Weightage: <strong className="text-slate-200">{activeTopic.weightage}</strong></span>
                <span className="text-teal-400">Step-by-step verified explanations included</span>
              </div>
            </div>

            {/* Topic Cards Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    Select Examination Topic
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any card to select the topic for your practice drill.
                  </p>
                </div>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono shrink-0">
                  {topics.length} Topics Available
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {topics.map((topic) => {
                  const isSelected = selectedTopicId === topic.id;
                  return (
                    <div
                      key={topic.id}
                      onClick={() => setSelectedTopicId(topic.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/40 shadow-xs ring-2 ring-[#1D4ED8]/25'
                          : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {topic.shortTag}
                          </span>
                          {isSelected && (
                            <span className="text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Active</span>
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                          {topic.name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {topic.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{topic.weightage}</span>
                        <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Practice History Section (Local Persistence per Student) */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                    Your Recent {subjectTitle} History
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Stored locally on this device
                </span>
              </div>

              {history.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto">
                    <History className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    No Practice Sessions Completed Yet
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    Select a topic above and launch your first practice session to build your personal performance history.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-wider">
                        <th className="py-2.5 px-3">Topic</th>
                        <th className="py-2.5 px-3">Difficulty</th>
                        <th className="py-2.5 px-3">Score</th>
                        <th className="py-2.5 px-3">Accuracy</th>
                        <th className="py-2.5 px-3">Duration</th>
                        <th className="py-2.5 px-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {history.slice(0, 5).map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors">
                          <td className="py-3 px-3 font-semibold text-[#0c1a30] dark:text-white">
                            {att.topicName}
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {att.difficulty}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">{att.correctCount}</span>
                            <span className="text-slate-400 dark:text-slate-500"> / {att.totalQuestions}</span>
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-blue-700 dark:text-blue-400">
                            {att.accuracyPercentage}%
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-500 dark:text-slate-400">
                            {formatTime(att.durationSeconds)}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-400 dark:text-slate-500 font-mono text-[11px]">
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

        {/* VIEW 2: ACTIVE PRACTICE SESSION */}
        {viewMode === 'practice' && currentQuestion && (
          <div className="space-y-6">
            {/* Session Top Bar */}
            <div className="bg-[#0c1a30] text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    {activeTopic.name}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-xs text-slate-300 font-medium">
                    {selectedDifficulty} Level
                  </span>
                </div>
                <div className="text-lg font-bold text-white">
                  Question {currentIndex + 1} of {sessionQuestions.length}
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Live Timer */}
                <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 px-3.5 py-1.5 rounded-xl font-mono text-xs text-teal-300">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTime(durationSeconds)}</span>
                </div>

                <button
                  type="button"
                  onClick={handleFinishSession}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-slate-200 cursor-pointer transition-all"
                >
                  Finish Session
                </button>
              </div>
            </div>

            {/* Question Palette / Tracker Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {sessionQuestions.map((q, idx) => {
                  const state = questionStates[q.id];
                  const isCurrent = idx === currentIndex;
                  const isSubmitted = state?.isSubmitted;
                  const isCorrect = state?.isCorrect;

                  let badgeColor = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                  if (isSubmitted) {
                    badgeColor = isCorrect
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700';
                  } else if (isCurrent) {
                    badgeColor = 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border-blue-400 dark:border-blue-600 ring-2 ring-blue-400/40';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-9 h-9 rounded-lg border font-mono text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${badgeColor}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Correct
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Incorrect
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" /> Unanswered
                </span>
              </div>
            </div>

            {/* Question Workspace Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
              {/* Optional Passage Context (Reading Comprehension, Cloze, Puzzles, Arrangements) */}
              {currentQuestion.passageContext && (
                <div className="p-5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/70 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                    <span>
                      {subject === 'english'
                        ? 'Reading Passage / Context'
                        : 'Conditions / Arrangement Information'}
                    </span>
                  </div>
                  <div
                    className={`text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                      subject === 'english' ? 'font-sans' : 'font-mono'
                    }`}
                  >
                    {currentQuestion.passageContext}
                  </div>
                </div>
              )}

              {/* Question Statement */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                  <span>Question Statement</span>
                  <span>Sample Practice Item</span>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-base sm:text-lg font-bold text-[#0c1a30] dark:text-white leading-relaxed whitespace-pre-line">
                  {currentQuestion.questionText}
                </div>
              </div>

              {/* 4 Options */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Select one option:
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {currentQuestion.options.map((opt, optIndex) => {
                    const isSelected = currentState?.selectedOption === optIndex;
                    const isSubmitted = currentState?.isSubmitted;
                    const isCorrectOption = currentQuestion.correctOptionIndex === optIndex;

                    let optionBorder = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600';
                    let optionText = 'text-slate-800 dark:text-slate-100';
                    let badgeStyle = 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200';

                    if (isSubmitted) {
                      if (isCorrectOption) {
                        optionBorder = 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/50 ring-2 ring-emerald-500/20';
                        optionText = 'text-emerald-950 dark:text-emerald-200 font-bold';
                        badgeStyle = 'bg-emerald-600 text-white';
                      } else if (isSelected) {
                        optionBorder = 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/50 ring-2 ring-rose-400/20';
                        optionText = 'text-rose-950 dark:text-rose-200';
                        badgeStyle = 'bg-rose-600 text-white';
                      } else {
                        optionBorder = 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500';
                        optionText = 'text-slate-500 dark:text-slate-400';
                      }
                    } else if (isSelected) {
                      optionBorder = 'border-[#1D4ED8] bg-blue-50/60 dark:bg-blue-950/50 ring-2 ring-blue-500/20';
                      badgeStyle = 'bg-[#1D4ED8] text-white';
                    }

                    const optLetters = ['A', 'B', 'C', 'D'];

                    return (
                      <div
                        key={optIndex}
                        onClick={() => handleSelectOption(optIndex)}
                        className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer min-h-[52px] ${optionBorder}`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${badgeStyle}`}
                          >
                            {optLetters[optIndex]}
                          </span>
                          <span className={`text-sm ${optionText}`}>
                            {opt}
                          </span>
                        </div>

                        {/* Status Marker */}
                        {isSubmitted && isCorrectOption && (
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Correct</span>
                          </span>
                        )}
                        {isSubmitted && isSelected && !isCorrectOption && (
                          <span className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1 shrink-0">
                            <XCircle className="w-4 h-4" />
                            <span>Your Answer</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submission & Navigation Action Bar */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer min-h-[40px]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => Math.min(sessionQuestions.length - 1, prev + 1))}
                    disabled={currentIndex === sessionQuestions.length - 1}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer min-h-[40px]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {!currentState?.isSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitAnswer}
                      disabled={currentState?.selectedOption === null}
                      className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-xs disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer transition-all min-h-[42px]"
                    >
                      <Check className="w-4 h-4" />
                      <span>Submit Answer</span>
                    </button>
                  ) : (
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <span>Answer Recorded</span>
                    </div>
                  )}

                  {currentIndex === sessionQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={handleFinishSession}
                      className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all min-h-[42px]"
                    >
                      <span>Complete &amp; View Results</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Instant Feedback & Step-by-Step Verified Solution */}
              {currentState?.isSubmitted && (
                <div
                  className={`p-5 rounded-2xl border space-y-3 ${
                    currentState.isCorrect
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50/50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {currentState.isCorrect ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center">
                          <XCircle className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <h5 className="text-xs font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
                        {currentState.isCorrect ? 'Correct Answer' : 'Incorrect Response'}
                      </h5>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Solution Breakdown
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed bg-white/80 dark:bg-slate-900/80 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 font-mono">
                    {currentQuestion.explanation}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.setItem(
                          'bankora_ai_question_context',
                          JSON.stringify({
                            subject: subjectTitle,
                            topicName: activeTopic.name,
                            questionText: currentQuestion.questionText,
                            options: currentQuestion.options,
                            correctAnswer: currentQuestion.options[currentQuestion.correctOptionIndex],
                            explanation: currentQuestion.explanation,
                          })
                        );
                        navigate('/ai-assistant');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#1D4ED8] dark:text-blue-300 text-xs font-semibold border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs min-h-[38px]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Assistant about this Question &rarr;</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: PRACTICE SESSION RESULTS */}
        {viewMode === 'results' && lastFinishedAttempt && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6 text-center">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center justify-center mx-auto shadow-xs">
                <Award className="w-8 h-8" />
              </div>

              <div className="space-y-1.5 max-w-lg mx-auto">
                <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                  Session Completed
                </span>
                <h2 className="text-2xl font-extrabold text-[#0c1a30] dark:text-white">
                  {lastFinishedAttempt.topicName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Difficulty: <strong className="text-slate-700 dark:text-slate-200">{lastFinishedAttempt.difficulty}</strong> · Time Taken: <strong className="text-slate-700 dark:text-slate-200">{formatTime(lastFinishedAttempt.durationSeconds)}</strong>
                </p>
              </div>

              {/* Results Metric Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Total Items</div>
                  <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white font-mono">
                    {lastFinishedAttempt.totalQuestions}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 space-y-1">
                  <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">Correct</div>
                  <div className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 font-mono">
                    {lastFinishedAttempt.correctCount}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 space-y-1">
                  <div className="text-[10px] font-bold text-rose-800 dark:text-rose-300 uppercase">Incorrect</div>
                  <div className="text-2xl font-extrabold text-rose-900 dark:text-rose-200 font-mono">
                    {lastFinishedAttempt.incorrectCount}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 space-y-1">
                  <div className="text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase">Accuracy</div>
                  <div className="text-2xl font-extrabold text-blue-900 dark:text-blue-200 font-mono">
                    {lastFinishedAttempt.accuracyPercentage}%
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleStartPractice}
                  className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition-all min-h-[42px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry This Topic</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('selection')}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors min-h-[42px]"
                >
                  Choose Another Topic
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer min-h-[42px]"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>

            {/* Detailed Question Review List */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  Session Solutions Review
                </h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  {sessionQuestions.length} Questions
                </span>
              </div>

              <div className="space-y-4">
                {sessionQuestions.map((q, idx) => {
                  const state = questionStates[q.id];
                  const isAnswered = state?.isSubmitted && state.selectedOption !== null;
                  const isCorrect = state?.isCorrect;
                  const userChoice = isAnswered && state ? q.options[state.selectedOption!] : 'Unanswered';
                  const correctChoice = q.options[q.correctOptionIndex];

                  return (
                    <div
                      key={q.id}
                      className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center justify-center font-mono">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                            Question {idx + 1}
                          </span>
                        </div>

                        {isCorrect ? (
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Correct</span>
                          </span>
                        ) : isAnswered ? (
                          <span className="text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Incorrect</span>
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                            Unanswered
                          </span>
                        )}
                      </div>

                      {q.passageContext && (
                        <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/70 text-xs text-slate-700 dark:text-slate-200 font-mono whitespace-pre-line leading-relaxed">
                          {q.passageContext}
                        </div>
                      )}

                      <div className="text-sm font-semibold text-[#0c1a30] dark:text-white leading-relaxed whitespace-pre-line">
                        {q.questionText}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                          <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">Your Response:</span>
                          <span className={`font-semibold ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                            {userChoice}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                          <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-bold">Correct Response:</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {correctChoice}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/70 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line font-mono leading-relaxed">
                        {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
