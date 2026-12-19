/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookA,
  Sparkles,
  MessageSquareQuote,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trophy,
  Flame,
} from 'lucide-react';
import {
  EnglishArcadeMode,
  EnglishArcadeQuestion,
  GameLifecycleState,
} from '../../types/brainGames.ts';
import { ENGLISH_ARCADE_QUESTIONS } from '../../data/brainGamesData.ts';
import {
  getBrainGamesStats,
  recordEnglishArcadeCompletion,
} from '../../utils/brainGamesStorage.ts';
import { playGameSound } from '../../utils/gameAudio.ts';

interface EnglishArcadeGameProps {
  userId: string;
  onTaskComplete: (score: number, accuracy: number) => void;
}

type ArcadeFilter = 'all' | EnglishArcadeMode;

interface EnglishAttempt {
  question: EnglishArcadeQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

const MODE_CARDS: Array<{
  id: ArcadeFilter;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'all', label: 'All-Rounder 60s Sprint', subtitle: 'Vocab + Error Spotting + One-Word + Idioms', icon: Sparkles },
  { id: 'vocab', label: 'Vocab & One-Word', subtitle: 'Synonyms, antonyms & one-word substitution', icon: BookA },
  { id: 'grammar', label: 'Quick Error Spotting', subtitle: 'Choose faulty phrase, tenses & prepositions', icon: CheckCircle2 },
  { id: 'phrases', label: 'Phrases & Idioms', subtitle: 'Phrasal verbs & banking editorial usage', icon: MessageSquareQuote },
];

const ROUND_SECONDS = 60;

export function EnglishArcadeGame({ userId, onTaskComplete }: EnglishArcadeGameProps) {
  const [phase, setPhase] = useState<GameLifecycleState>('TITLE_MENU');
  const [filterMode, setFilterMode] = useState<ArcadeFilter>('all');
  const [muted, setMuted] = useState<boolean>(false);

  const [deck, setDeck] = useState<EnglishArcadeQuestion[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<EnglishAttempt[]>([]);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);

  const finishedRef = useRef<boolean>(false);
  const savedStats = getBrainGamesStats(userId);

  const finishRound = useCallback(
    (finalAttempts: EnglishAttempt[], finalScore: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const total = finalAttempts.length;
      const correct = finalAttempts.filter((a) => a.isCorrect).length;
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

      playGameSound('complete', muted);
      recordEnglishArcadeCompletion(userId, finalScore, accuracy);
      onTaskComplete(finalScore, accuracy);
      setPhase('ROUND_SUMMARY');
    },
    [muted, onTaskComplete, userId]
  );

  const startSprint = () => {
    finishedRef.current = false;
    const pool =
      filterMode === 'all'
        ? ENGLISH_ARCADE_QUESTIONS
        : ENGLISH_ARCADE_QUESTIONS.filter((q) => q.mode === filterMode);

    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    setDeck(shuffled);
    setQIndex(0);
    setSelectedChoice(null);
    setAttempts([]);
    setScore(0);
    setStreak(0);
    setTimeLeft(ROUND_SECONDS);
    setPhase('PLAYING');
  };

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

  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0) {
      finishRound(attempts, score);
    }
  }, [attempts, finishRound, phase, score, timeLeft]);

  const currentQuestion = deck[qIndex] || null;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || selectedChoice !== null) return;
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextScore = score + (isCorrect ? 15 + Math.min(nextStreak, 4) * 3 : 0);

    playGameSound(isCorrect ? 'correct' : 'wrong', muted);
    setSelectedChoice(optionIndex);
    setStreak(nextStreak);
    setScore(nextScore);
    setAttempts((prev) => [
      ...prev,
      { question: currentQuestion, selectedIndex: optionIndex, isCorrect },
    ]);
  };

  const handleNext = () => {
    if (qIndex + 1 >= deck.length) {
      finishRound(attempts, score);
    } else {
      setQIndex((i) => i + 1);
      setSelectedChoice(null);
    }
  };

  // TITLE_MENU
  if (phase === 'TITLE_MENU') {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white">English Word, Grammar &amp; Phrase Arcade</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Build instant accuracy in banking vocabulary, editorial idioms, and error-spotting grammar rules.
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

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MODE_CARDS.map((card) => {
            const Icon = card.icon;
            const active = filterMode === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setFilterMode(card.id)}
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
                <div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white">{card.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{card.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <p>60-second sprint with instant 1-line grammar rule or meaning after every question.</p>
            <p className="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              Personal Best: {savedStats.englishBestScore} pts ({savedStats.englishBestAccuracy || 0}%) · Streak: {Math.max(savedStats.streakDays || 0, savedStats.dailyVocabStreakDays || 0)}d
            </p>
          </div>
          <button
            type="button"
            onClick={startSprint}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Start 60s English Sprint
          </button>
        </div>
      </div>
    );
  }

  // PLAYING
  if (phase === 'PLAYING' && currentQuestion) {
    const timePct = Math.max(0, Math.round((timeLeft / ROUND_SECONDS) * 100));
    const modeLabel =
      currentQuestion.mode === 'vocab'
        ? 'Vocabulary'
        : currentQuestion.mode === 'grammar'
        ? 'Grammar Spotter'
        : 'Phrase & Idiom';

    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="h-2 bg-slate-100 dark:bg-slate-800 w-full">
          <div
            className={`h-full transition-all duration-500 ${
              timeLeft <= 15 ? 'bg-rose-500' : 'bg-teal-600'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>

        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-sm">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Time Left</span>
              <span
                className={`font-extrabold text-lg tabular-nums ${
                  timeLeft <= 15 ? 'text-rose-600 dark:text-rose-400' : 'text-[#0c1a30] dark:text-white'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Progress</span>
              <span className="font-bold text-base text-[#0c1a30] dark:text-white tabular-nums">
                {qIndex + 1} / {deck.length}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Score</span>
              <span className="font-extrabold text-lg text-[#1D4ED8] dark:text-blue-400 tabular-nums">{score}</span>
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

        <div className="p-5 sm:p-8 max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">{modeLabel}</p>
          <h3 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white mt-2">{currentQuestion.prompt}</h3>

          {currentQuestion.contextSentence && (
            <div className="mt-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 italic">
              &ldquo;{currentQuestion.contextSentence}&rdquo;
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const answered = selectedChoice !== null;
              const isCorrectOption = idx === currentQuestion.correctIndex;
              const isPicked = idx === selectedChoice;

              let btnClass =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:border-[#1D4ED8] dark:hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 text-[#0c1a30] dark:text-white';
              if (answered) {
                if (isCorrectOption) {
                  btnClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                } else if (isPicked) {
                  btnClass = 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                } else {
                  btnClass = 'border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[52px] px-4 py-3 rounded-xl border-2 text-left text-sm font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${btnClass}`}
                >
                  <span>
                    <span className="font-bold mr-2 opacity-60">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </span>
                  {answered && isCorrectOption && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                  {answered && isPicked && !isCorrectOption && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedChoice !== null && (
            <div className="mt-5 space-y-3">
              <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                <span className="font-bold text-[#0c1a30] dark:text-white">Exam Rule / Meaning: </span>
                {currentQuestion.ruleOrMeaning}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="w-full min-h-[46px] py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {qIndex + 1 >= deck.length ? 'Finish English Sprint' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ROUND_SUMMARY
  const total = attempts.length;
  const correctCount = attempts.filter((a) => a.isCorrect).length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">English Arcade Complete</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Saved to today&apos;s task checklist</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPhase('TITLE_MENU')}
            className="min-h-[40px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Switch Mode
          </button>
          <button
            type="button"
            onClick={startSprint}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Play Again
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Arcade Score</div>
          <div className="text-2xl font-extrabold text-[#1D4ED8] dark:text-blue-400 tabular-nums mt-1">{score}</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Correct Answers</div>
          <div className="text-2xl font-extrabold text-[#0c1a30] dark:text-white tabular-nums mt-1">
            {correctCount}/{total}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
          <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
          <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums mt-1">{accuracy}%</div>
        </div>
      </div>

      {attempts.length > 0 && (
        <div className="mt-6 space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {attempts.map((a, idx) => (
            <div
              key={`${a.question.id}_${idx}`}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#0c1a30] dark:text-white">{a.question.prompt}</span>
                {a.isCorrect ? (
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {a.question.options[a.question.correctIndex]}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Ans: {a.question.options[a.question.correctIndex]}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{a.question.ruleOrMeaning}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
