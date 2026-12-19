/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Play,
  RotateCcw,
  ArrowRight,
  Delete,
  CornerDownLeft,
  Volume2,
  VolumeX,
  BookOpen,
  Timer,
  Flame,
  Trophy,
} from 'lucide-react';
import { VedicQuestion, VedicSutra } from '../../types/brainGames.ts';
import {
  VEDIC_SUTRAS,
  generateVedicQuestions,
  generateVedicSprintQuestions,
} from '../../data/brainGamesData.ts';
import {
  getBrainGamesStats,
  recordVedicSprintCompletion,
  recordVedicSutraCompletion,
} from '../../utils/brainGamesStorage.ts';
import { playGameSound } from '../../utils/gameAudio.ts';

interface VedicMathsGameProps {
  userId: string;
  completedSutras: string[];
  onTaskComplete: (sutraTitle: string) => void;
}

type VedicStage = 'LEARN' | 'DRILL' | 'SUMMARY';
type DrillVariant = 'sutra' | 'sprint60';

interface VedicAttempt {
  question: VedicQuestion;
  userAnswer: string;
  isCorrect: boolean;
  usedHint: boolean;
}

const SPRINT_SECONDS = 60;

export function VedicMathsGame({
  userId,
  completedSutras,
  onTaskComplete,
}: VedicMathsGameProps) {
  const [selectedSutraId, setSelectedSutraId] = useState<string>(VEDIC_SUTRAS[0].id);
  const [stage, setStage] = useState<VedicStage>('LEARN');
  const [variant, setVariant] = useState<DrillVariant>('sprint60');
  const [revealedLessonStep, setRevealedLessonStep] = useState<number>(3);
  const [muted, setMuted] = useState<boolean>(false);

  const [questions, setQuestions] = useState<VedicQuestion[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [inputVal, setInputVal] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<VedicAttempt | null>(null);
  const [attempts, setAttempts] = useState<VedicAttempt[]>([]);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(SPRINT_SECONDS);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  const finishedRef = useRef<boolean>(false);
  const stats = getBrainGamesStats(userId);
  const bestScore = stats.vedicBestScore || 0;
  const bestAccuracy = stats.vedicBestAccuracy || 0;
  const dailyStreak = Math.max(stats.streakDays || 0, stats.dailyVocabStreakDays || 0);

  const activeSutra: VedicSutra =
    VEDIC_SUTRAS.find((s) => s.id === selectedSutraId) || VEDIC_SUTRAS[0];

  const finishRound = useCallback(
    (finalAttempts: VedicAttempt[], finalScore: number, activeVariant: DrillVariant) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const correct = finalAttempts.filter((a) => a.isCorrect).length;
      const accuracy = finalAttempts.length > 0 ? Math.round((correct / finalAttempts.length) * 100) : 0;

      playGameSound('complete', muted);
      if (activeVariant === 'sprint60') {
        recordVedicSprintCompletion(userId, finalScore, accuracy);
        onTaskComplete('60s Vedic Maths Sprint');
      } else {
        recordVedicSutraCompletion(userId, activeSutra.id, finalScore, accuracy);
        onTaskComplete(activeSutra.title);
      }
      setStage('SUMMARY');
    },
    [activeSutra.id, activeSutra.title, muted, onTaskComplete, userId]
  );

  const startSprint60 = () => {
    finishedRef.current = false;
    setVariant('sprint60');
    setQuestions(generateVedicSprintQuestions(16));
    setQIndex(0);
    setInputVal('');
    setShowHint(false);
    setLastResult(null);
    setAttempts([]);
    setElapsedSec(0);
    setTimeLeft(SPRINT_SECONDS);
    setScore(0);
    setStreak(0);
    setStage('DRILL');
  };

  const startSutraDrill = () => {
    finishedRef.current = false;
    setVariant('sutra');
    setQuestions(generateVedicQuestions(activeSutra.id, 6));
    setQIndex(0);
    setInputVal('');
    setShowHint(false);
    setLastResult(null);
    setAttempts([]);
    setElapsedSec(0);
    setTimeLeft(SPRINT_SECONDS);
    setScore(0);
    setStreak(0);
    setStage('DRILL');
  };

  useEffect(() => {
    if (stage !== 'DRILL') return;
    const timer = window.setInterval(() => {
      if (variant === 'sprint60') {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
        setElapsedSec((prev) => prev + 1);
      } else {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, variant]);

  useEffect(() => {
    if (stage === 'DRILL' && variant === 'sprint60' && timeLeft === 0) {
      finishRound(attempts, score, 'sprint60');
    }
  }, [attempts, finishRound, score, stage, timeLeft, variant]);

  const currentQuestion = questions[qIndex] || null;

  const submitAnswer = useCallback(() => {
    if (!currentQuestion || lastResult) return;
    const trimmed = inputVal.trim();
    if (!trimmed) return;

    const isCorrect = Number(trimmed) === currentQuestion.answer;
    playGameSound(isCorrect ? 'correct' : 'wrong', muted);

    const nextStreak = isCorrect ? streak + 1 : 0;
    const gained = isCorrect ? (showHint ? 10 : 15) + Math.min(nextStreak, 4) * 3 : 0;
    const nextScore = score + gained;

    const record: VedicAttempt = {
      question: currentQuestion,
      userAnswer: trimmed,
      isCorrect,
      usedHint: showHint,
    };

    setStreak(nextStreak);
    setScore(nextScore);
    setLastResult(record);
    setAttempts((prev) => [...prev, record]);
  }, [currentQuestion, inputVal, lastResult, muted, score, showHint, streak]);

  const goToNextQuestion = useCallback(() => {
    if (!lastResult) return;
    if (qIndex + 1 >= questions.length) {
      finishRound(attempts, score, variant);
    } else {
      setQIndex((prev) => prev + 1);
      setInputVal('');
      setShowHint(false);
      setLastResult(null);
    }
  }, [attempts, finishRound, lastResult, qIndex, questions.length, score, variant]);

  useEffect(() => {
    if (stage !== 'DRILL') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (lastResult) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToNextQuestion();
        }
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setInputVal((prev) => (prev.length < 7 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setInputVal((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToNextQuestion, lastResult, stage, submitAnswer]);

  // LEARN STAGE
  if (stage === 'LEARN') {
    return (
      <div className="space-y-5">
        {/* 60-Second Vedic Maths Rapid Sprint Banner */}
        <div className="bg-[#0c1a30] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
              <Timer className="w-4 h-4" />
              <span>60-Second Vedic Maths Sprint</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Squares Ending in 5, %-to-Fraction, 2-Digit Multiply &amp; Approximation
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Race a 60-second clock across mixed Prelims mental math questions. Get the 1-line Vedic trick immediately if you miss any answer and review all shortcuts after the round.
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-blue-200">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Trophy className="w-4 h-4 text-amber-400" />
                Personal Best: {bestScore} pts ({bestAccuracy}%)
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                Daily Streak: {dailyStreak}d
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={startSprint60}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0c1a30] text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start 60s Vedic Sprint
          </button>
        </div>

        {/* Sutra Selector Grid */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">Vedic Maths Speed Lab · Learn by Sutra</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Master each ancient mental calculation sutra step by step, or run a targeted 6-question drill.
              </p>
            </div>
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 whitespace-nowrap shrink-0 tabular-nums">
              {completedSutras.length} / {VEDIC_SUTRAS.length} Sutras Practiced
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
            {VEDIC_SUTRAS.map((sutra) => {
              const active = sutra.id === activeSutra.id;
              const practiced = completedSutras.includes(sutra.id);
              return (
                <button
                  key={sutra.id}
                  type="button"
                  onClick={() => {
                    setSelectedSutraId(sutra.id);
                    setRevealedLessonStep(3);
                  }}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/15 dark:ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-[#0c1a30] dark:text-white">{sutra.title}</span>
                    {practiced && <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />}
                  </div>
                  <p className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 mt-1">{sutra.sanskritName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">{sutra.shortRule}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Sutra Visual Lesson Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <BookOpen className="w-4 h-4" />
                <span>Sutra Walkthrough · {activeSutra.sanskritName}</span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0c1a30] dark:text-white mt-1">{activeSutra.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{activeSutra.shortRule}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">Exam Use:</span> {activeSutra.bestUsedFor}
              </p>
            </div>

            <div className="bg-[#0c1a30] dark:bg-slate-950 border border-transparent dark:border-slate-800 text-white rounded-xl px-5 py-3.5 shrink-0 text-center min-w-[170px]">
              <div className="text-[11px] uppercase tracking-wider text-blue-200">Worked Example</div>
              <div className="text-lg font-extrabold mt-1 tabular-nums">{activeSutra.exampleProblem}</div>
              <div className="text-sm font-bold text-teal-300 mt-0.5 tabular-nums">
                Ans: {activeSutra.exampleAnswer}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Step-by-Step Breakdown
              </span>
              <button
                type="button"
                onClick={() =>
                  setRevealedLessonStep((prev) => (prev >= activeSutra.steps.length ? 1 : prev + 1))
                }
                className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
              >
                {revealedLessonStep >= activeSutra.steps.length ? 'Replay Step-by-Step' : 'Reveal Next Step'}
              </button>
            </div>

            {activeSutra.steps.map((stepText, idx) => {
              const visible = idx < revealedLessonStep;
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                    visible
                      ? 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 opacity-100'
                      : 'border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 opacity-40'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{visible ? stepText : 'Click "Reveal Next Step" to inspect...'}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete the 6-question drill or the 60s Vedic Sprint to mark today&apos;s Vedic Maths task complete.
            </p>
            <button
              type="button"
              onClick={startSutraDrill}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Practice This Sutra (6 Qs)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // DRILL STAGE
  if (stage === 'DRILL' && currentQuestion) {
    const timePct = Math.max(0, Math.round((timeLeft / SPRINT_SECONDS) * 100));

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {variant === 'sprint60' && (
          <div className="h-2 bg-slate-100 dark:bg-slate-800 w-full">
            <div
              className={`h-full transition-all duration-500 ${
                timeLeft <= 12 ? 'bg-rose-500' : 'bg-teal-600'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>
        )}

        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Mode</span>
              <span className="font-bold text-[#0c1a30] dark:text-white">
                {variant === 'sprint60' ? '60s Vedic Sprint' : activeSutra.title}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Question</span>
              <span className="font-extrabold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                {qIndex + 1} / {questions.length}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">
                {variant === 'sprint60' ? 'Time Left' : 'Time'}
              </span>
              <span
                className={`font-extrabold tabular-nums ${
                  variant === 'sprint60' && timeLeft <= 12 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                {variant === 'sprint60' ? `${timeLeft}s` : `${elapsedSec}s`}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Score</span>
              <span className="font-extrabold text-[#0c1a30] dark:text-white tabular-nums">{score}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-xs font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-900/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {showHint ? 'Hide Hint' : 'Reveal Trick'}
            </button>
            {variant === 'sprint60' && attempts.length > 0 && (
              <button
                type="button"
                onClick={() => finishRound(attempts, score, 'sprint60')}
                className="min-h-[38px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Finish Early
              </button>
            )}
            <button
              type="button"
              onClick={() => setStage('LEARN')}
              className="min-h-[38px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Exit
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label="Toggle Sound"
              className="min-h-[38px] min-w-[38px] p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8 max-w-xl mx-auto text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            {variant === 'sprint60' ? 'Rapid Mental Calculation' : `Apply ${activeSutra.sanskritName}`}
          </p>
          <div className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums">
            {currentQuestion.prompt}
          </div>

          {showHint && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 font-medium">
              Vedic Hint: {currentQuestion.hintStep}
            </div>
          )}

          {!lastResult ? (
            <div className="mt-6">
              <div className="max-w-xs mx-auto mb-5">
                <div className="h-14 rounded-xl border-2 border-[#1D4ED8]/30 dark:border-blue-500/40 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums">
                  {inputVal || <span className="text-slate-300 dark:text-slate-500 text-lg font-medium">Enter mental result...</span>}
                </div>
              </div>

              <div className="max-w-xs mx-auto grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => {
                      playGameSound('tap', muted);
                      setInputVal((prev) => (prev.length < 7 ? prev + digit : prev));
                    }}
                    className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setInputVal((prev) => prev.slice(0, -1))}
                  className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                  aria-label="Backspace"
                >
                  <Delete className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playGameSound('tap', muted);
                    setInputVal((prev) => (prev.length < 7 ? prev + '0' : prev));
                  }}
                  className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={submitAnswer}
                  disabled={!inputVal.trim()}
                  className="min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] dark:hover:bg-blue-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-bold flex items-center justify-center gap-1 text-sm cursor-pointer"
                >
                  <CornerDownLeft className="w-4 h-4" />
                  Check
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 text-left">
              <div
                className={`p-4 rounded-xl border ${
                  lastResult.isCorrect
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800'
                    : 'bg-rose-50/90 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  {lastResult.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-900 dark:text-emerald-200">Spot on! {lastResult.question.answer}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      <span className="text-rose-900 dark:text-rose-200">
                        You entered {lastResult.userAnswer} — Correct answer is {lastResult.question.answer}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 mt-2">
                  <span className="font-bold">1-Line Vedic Trick:</span> {lastResult.question.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={goToNextQuestion}
                className="mt-4 w-full min-h-[46px] py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {qIndex + 1 >= questions.length ? 'View Vedic Summary' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // SUMMARY STAGE
  const correctCount = attempts.filter((a) => a.isCorrect).length;
  const accuracy = attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 0;
  const refreshedStats = getBrainGamesStats(userId);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">
              {variant === 'sprint60' ? '60s Vedic Maths Sprint' : activeSutra.title} — Complete
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Personal Best: {refreshedStats.vedicBestScore || score} pts · Streak: {Math.max(refreshedStats.streakDays || 0, refreshedStats.dailyVocabStreakDays || 0)}d
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStage('LEARN')}
            className="min-h-[40px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Vedic Lab Home
          </button>
          <button
            type="button"
            onClick={variant === 'sprint60' ? startSprint60 : startSutraDrill}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Play Again
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Sprint Score</div>
          <div className="text-2xl font-extrabold text-[#1D4ED8] dark:text-blue-400 tabular-nums mt-1">{score}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Solved</div>
          <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-1">
            {correctCount}/{attempts.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums mt-1">{accuracy}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Duration</div>
          <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-1">{elapsedSec}s</div>
        </div>
      </div>

      {attempts.length > 0 && (
        <div className="mt-6 space-y-2.5 max-h-80 overflow-y-auto pr-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Post-Round Vedic Shortcut Review
          </div>
          {attempts.map((a, idx) => (
            <div
              key={`${a.question.id}_${idx}`}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
            >
              <div>
                <div className="font-bold text-[#0c1a30] dark:text-white">{a.question.prompt}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{a.question.explanation}</div>
              </div>
              <div className="text-xs font-bold shrink-0">
                {a.isCorrect ? (
                  <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Correct ({a.userAnswer})
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> Yours: {a.userAnswer} · Ans: {a.question.answer}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
