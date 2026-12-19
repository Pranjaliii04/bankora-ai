/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Zap,
  Plus,
  Minus,
  X,
  Divide,
  Puzzle,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  SkipForward,
  Trophy,
  Flame,
  Delete,
  CornerDownLeft,
} from 'lucide-react';
import {
  GameLifecycleState,
  SpeedMathMode,
  SpeedMathQuestion,
} from '../../types/brainGames.ts';
import { generateSpeedMathQuestion } from '../../data/brainGamesData.ts';
import { recordSpeedMathCompletion } from '../../utils/brainGamesStorage.ts';
import { playGameSound } from '../../utils/gameAudio.ts';

interface SpeedMathGameProps {
  userId: string;
  onTaskComplete: (summary: { mode: SpeedMathMode; score: number; accuracy: number }) => void;
}

type PaceOption = 'warmup' | 'sprint' | 'pro';

interface AttemptRecord {
  question: SpeedMathQuestion;
  userAnswer: string;
  isCorrect: boolean;
  timeSpentSec: number;
}

const MODE_OPTIONS: Array<{
  id: SpeedMathMode;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'mixed', label: 'Mixed Blitz', subtitle: '+, −, ×, ÷ & Puzzles', icon: Zap },
  { id: 'add', label: 'Addition (+)', subtitle: '2 & 3-digit mental sums', icon: Plus },
  { id: 'sub', label: 'Subtraction (−)', subtitle: 'Fast complements & gaps', icon: Minus },
  { id: 'mul', label: 'Multiply (×)', subtitle: 'Tables & cross-products', icon: X },
  { id: 'div', label: 'Division (÷)', subtitle: 'Exact mental quotients', icon: Divide },
  { id: 'puzzle', label: 'Quick Puzzles', subtitle: 'Number series, equations, %', icon: Puzzle },
];

const PACE_CONFIG: Record<PaceOption, { label: string; seconds: number; desc: string }> = {
  warmup: { label: 'Warmup', seconds: 60, desc: '60s · Moderate numbers' },
  sprint: { label: 'Exam Sprint', seconds: 45, desc: '45s · Banking speed' },
  pro: { label: 'Pro Speed', seconds: 30, desc: '30s · High-pressure drill' },
};

export function SpeedMathGame({ userId, onTaskComplete }: SpeedMathGameProps) {
  const [phase, setPhase] = useState<GameLifecycleState>('TITLE_MENU');
  const [selectedMode, setSelectedMode] = useState<SpeedMathMode>('mixed');
  const [pace, setPace] = useState<PaceOption>('sprint');
  const [muted, setMuted] = useState<boolean>(false);

  const [currentQ, setCurrentQ] = useState<SpeedMathQuestion | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [flashFeedback, setFlashFeedback] = useState<'correct' | 'wrong' | null>(null);

  const qStartRef = useRef<number>(Date.now());
  const roundFinishedRef = useRef<boolean>(false);

  const totalSeconds = PACE_CONFIG[pace].seconds;

  const finishRound = useCallback(
    (finalAttempts: AttemptRecord[], finalScore: number) => {
      if (roundFinishedRef.current) return;
      roundFinishedRef.current = true;
      const total = finalAttempts.length;
      const correctCount = finalAttempts.filter((a) => a.isCorrect).length;
      const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      playGameSound('complete', muted);
      recordSpeedMathCompletion(userId, finalScore, accuracy);
      onTaskComplete({ mode: selectedMode, score: finalScore, accuracy });
      setPhase('ROUND_SUMMARY');
    },
    [muted, onTaskComplete, selectedMode, userId]
  );

  const startRound = () => {
    roundFinishedRef.current = false;
    const first = generateSpeedMathQuestion(selectedMode, pace);
    setCurrentQ(first);
    setInputValue('');
    setTimeLeft(PACE_CONFIG[pace].seconds);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAttempts([]);
    setFlashFeedback(null);
    qStartRef.current = Date.now();
    setPhase('PLAYING');
  };

  // Timer countdown while PLAYING
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Trigger summary cleanly when timer hits 0
  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0) {
      finishRound(attempts, score);
    }
  }, [attempts, finishRound, phase, score, timeLeft]);

  const advanceQuestion = useCallback(
    (userAnswer: string, isCorrect: boolean) => {
      if (!currentQ || phase !== 'PLAYING') return;
      const elapsed = Math.max(0.4, Number(((Date.now() - qStartRef.current) / 1000).toFixed(1)));
      const nextStreak = isCorrect ? streak + 1 : 0;
      const pointsEarned = isCorrect ? 10 + Math.min(nextStreak, 5) * 2 : 0;
      const nextScore = score + pointsEarned;

      playGameSound(isCorrect ? 'correct' : 'wrong', muted);
      setFlashFeedback(isCorrect ? 'correct' : 'wrong');
      window.setTimeout(() => setFlashFeedback(null), 260);

      const record: AttemptRecord = {
        question: currentQ,
        userAnswer,
        isCorrect,
        timeSpentSec: elapsed,
      };
      const updatedAttempts = [...attempts, record];

      setAttempts(updatedAttempts);
      setScore(nextScore);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setInputValue('');
      setCurrentQ(generateSpeedMathQuestion(selectedMode, pace));
      qStartRef.current = Date.now();
    },
    [attempts, currentQ, muted, pace, phase, score, selectedMode, streak]
  );

  const handleSubmitNumeric = useCallback(() => {
    if (!currentQ || currentQ.inputMode !== 'numeric') return;
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    const numericGuess = Number(trimmed);
    const isCorrect = !Number.isNaN(numericGuess) && numericGuess === currentQ.answer;
    advanceQuestion(trimmed, isCorrect);
  }, [advanceQuestion, currentQ, inputValue]);

  const handleSelectChoice = (choice: string) => {
    if (!currentQ || currentQ.inputMode !== 'choices') return;
    const isCorrect = Number(choice) === currentQ.answer;
    advanceQuestion(choice, isCorrect);
  };

  const handleSkip = () => {
    if (!currentQ) return;
    advanceQuestion('Skipped', false);
  };

  // Physical keyboard support for numeric input
  useEffect(() => {
    if (phase !== 'PLAYING' || !currentQ || currentQ.inputMode !== 'numeric') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setInputValue((prev) => (prev.length < 7 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setInputValue((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmitNumeric();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQ, handleSubmitNumeric, phase]);

  // TITLE_MENU STATE
  if (phase === 'TITLE_MENU') {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white">Speed Math &amp; Quick Puzzle Arena</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Train rapid mental calculation for IBPS, SBI, RBI, and Insurance Prelims simplification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400" /> : <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
            {muted ? 'Sound Off' : 'Sound On'}
          </button>
        </div>

        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            1. Choose Operation or Puzzle Mode
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MODE_OPTIONS.map((m) => {
              const Icon = m.icon;
              const active = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMode(m.id)}
                  className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-[#1D4ED8]/15 dark:ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#1D4ED8] text-white' : 'bg-slate-100 dark:bg-slate-700 text-[#0c1a30] dark:text-slate-200'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0c1a30] dark:text-white">{m.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            2. Select Round Timer &amp; Difficulty
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(PACE_CONFIG) as PaceOption[]).map((key) => {
              const cfg = PACE_CONFIG[key];
              const active = pace === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPace(key)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-teal-600 dark:border-teal-500 bg-teal-50/60 dark:bg-teal-950/50 ring-2 ring-teal-500/15 dark:ring-teal-500/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white">{cfg.label}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{cfg.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Supports keyboard typing (Enter to submit) and full touch numpad on mobile.
          </div>
          <button
            type="button"
            onClick={startRound}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start {PACE_CONFIG[pace].seconds}s Sprint
          </button>
        </div>
      </div>
    );
  }

  // PLAYING STATE
  if (phase === 'PLAYING' && currentQ) {
    const timePercent = Math.max(0, Math.round((timeLeft / totalSeconds) * 100));
    const totalDone = attempts.length;
    const correctSoFar = attempts.filter((a) => a.isCorrect).length;
    const liveAcc = totalDone > 0 ? Math.round((correctSoFar / totalDone) * 100) : 100;

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Top Timer Bar */}
        <div className="h-2 bg-slate-100 dark:bg-slate-800 w-full">
          <div
            className={`h-full transition-all duration-500 ${
              timeLeft <= 8 ? 'bg-rose-500' : 'bg-[#1D4ED8]'
            }`}
            style={{ width: `${timePercent}%` }}
          />
        </div>

        {/* Minimal HUD */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-800/60">
          <div className="flex items-center gap-4 sm:gap-5 text-sm">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Time Left</span>
              <span
                className={`font-extrabold text-lg tabular-nums ${
                  timeLeft <= 8 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0c1a30] dark:text-white'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Score</span>
              <span className="font-extrabold text-lg text-[#1D4ED8] dark:text-blue-400 tabular-nums">{score}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Accuracy</span>
              <span className="font-bold text-base text-slate-800 dark:text-slate-200 tabular-nums">{liveAcc}%</span>
            </div>
            {streak >= 2 && (
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-sm">
                <Flame className="w-4 h-4 fill-current" />
                <span className="tabular-nums">{streak}x Streak</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip
            </button>
            <button
              type="button"
              onClick={() => finishRound(attempts, score)}
              className="min-h-[38px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Finish Early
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

        {/* Question Stage */}
        <div
          className={`p-5 sm:p-8 transition-colors duration-200 ${
            flashFeedback === 'correct'
              ? 'bg-emerald-50/60 dark:bg-emerald-950/40'
              : flashFeedback === 'wrong'
              ? 'bg-rose-50/60 dark:bg-rose-950/40'
              : 'bg-white dark:bg-slate-900'
          }`}
        >
          <div className="max-w-xl mx-auto text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              {currentQ.categoryLabel} · Q{totalDone + 1}
            </p>
            <div className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#0c1a30] dark:text-white tracking-tight tabular-nums">
              {currentQ.prompt}
            </div>
            {currentQ.hint && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Hint: {currentQ.hint}</p>
            )}

            {currentQ.inputMode === 'numeric' ? (
              <div className="mt-6">
                {/* Answer Readout Box */}
                <div className="max-w-xs mx-auto mb-5">
                  <div className="h-14 rounded-xl border-2 border-[#1D4ED8]/30 dark:border-blue-500/40 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums tracking-wider">
                    {inputValue || <span className="text-slate-300 dark:text-slate-500 text-lg font-medium">Type answer...</span>}
                  </div>
                </div>

                {/* Responsive Touch + Click Numpad (min 44px targets) */}
                <div className="max-w-xs mx-auto grid grid-cols-3 gap-2.5">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => {
                        playGameSound('tap', muted);
                        setInputValue((prev) => (prev.length < 7 ? prev + digit : prev));
                      }}
                      className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:bg-slate-100 dark:active:bg-slate-600 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums transition-colors cursor-pointer"
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setInputValue((prev) => prev.slice(0, -1))}
                    className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                    aria-label="Backspace"
                  >
                    <Delete className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playGameSound('tap', muted);
                      setInputValue((prev) => (prev.length < 7 ? prev + '0' : prev));
                    }}
                    className="min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:bg-slate-100 dark:active:bg-slate-600 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitNumeric}
                    disabled={!inputValue.trim()}
                    className="min-h-[48px] rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] dark:hover:bg-blue-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-bold flex items-center justify-center gap-1 text-sm transition-colors cursor-pointer"
                  >
                    <CornerDownLeft className="w-4 h-4" />
                    Go
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 max-w-md mx-auto">
                {(currentQ.choices || []).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => handleSelectChoice(choice)}
                    className="min-h-[54px] px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#1D4ED8] dark:hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 text-lg font-bold text-[#0c1a30] dark:text-white tabular-nums transition-all cursor-pointer"
                  >
                    {choice}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ROUND_SUMMARY STATE
  const total = attempts.length;
  const correctCount = attempts.filter((a) => a.isCorrect).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const avgSec =
    total > 0
      ? (attempts.reduce((sum, a) => sum + a.timeSpentSec, 0) / total).toFixed(1)
      : '0.0';
  const missed = attempts.filter((a) => !a.isCorrect);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">Sprint Complete — Task Logged</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Mode: {MODE_OPTIONS.find((m) => m.id === selectedMode)?.label} · {PACE_CONFIG[pace].label}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPhase('TITLE_MENU')}
            className="min-h-[40px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Change Mode
          </button>
          <button
            type="button"
            onClick={startRound}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Play Again
          </button>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Score</div>
          <div className="text-2xl font-extrabold text-[#1D4ED8] dark:text-blue-400 tabular-nums mt-1">{score}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Solved / Attempted</div>
          <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-1">
            {correctCount}/{total}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums mt-1">{accuracy}%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Avg Pace · Best Streak</div>
          <div className="text-xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-1">
            {avgSec}s · {bestStreak}x
          </div>
        </div>
      </div>

      {/* Review Missed or All Correct Message */}
      <div className="mt-6">
        {missed.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-sm text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {total > 0
                ? 'Clean round with zero mistakes! Step up to Pro Speed (30s) to push your calculation reflex.'
                : 'Round finished. Start another sprint to log attempts.'}
            </span>
          </div>
        ) : (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Review Missed Questions ({missed.length})
            </h4>
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {missed.map((item, idx) => (
                <div
                  key={`${item.question.id}_${idx}`}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#0c1a30] dark:text-white">{item.question.prompt}</span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                        <XCircle className="w-3.5 h-3.5" /> Your answer: {item.userAnswer}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct: {item.question.answer}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">{item.question.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
