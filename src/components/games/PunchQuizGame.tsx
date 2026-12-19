/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Trophy, Flame, CheckCircle2, XCircle } from 'lucide-react';
import {
  ActivePunchCard,
  buildPunchQuizRound,
  PunchCategory,
} from '../../data/punchQuizData.ts';
import { playGameSound } from '../../utils/gameAudio.ts';

interface PunchQuizGameProps {
  userId: string;
  onRoundComplete?: (summary: { score: number; rightCount: number; cleared: boolean }) => void;
}

type PunchStage = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

const MAX_STRIKES = 3;
const ROUND_CARD_COUNT = 15;

const CATEGORIES: Array<{ id: PunchCategory; label: string }> = [
  { id: 'all', label: 'Freshen Up Mix' },
  { id: 'english', label: 'English Confusables' },
  { id: 'gk', label: 'Banking & GK' },
  { id: 'math', label: 'Tables, Squares & Cubes' },
];

export function PunchQuizGame({ userId, onRoundComplete }: PunchQuizGameProps) {
  const storageKey = `bankora_punch_quiz_best_${userId || 'guest'}`;

  const [stage, setStage] = useState<PunchStage>('TITLE_MENU');
  const [category, setCategory] = useState<PunchCategory>('all');
  const [muted, setMuted] = useState<boolean>(false);

  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey) || '0');
      return Number.isFinite(saved) ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [deck, setDeck] = useState<ActivePunchCard[]>([]);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [strikes, setStrikes] = useState<number>(0);
  const [rightCount, setRightCount] = useState<number>(0);
  const [knockouts, setKnockouts] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const [punchState, setPunchState] = useState<{
    side: 'left' | 'right';
    isCorrect: boolean;
    punchedText: string;
  } | null>(null);

  const [lastMistake, setLastMistake] = useState<{
    prompt: string;
    punchedText: string;
    correctText: string;
    explanation: string;
  } | null>(null);

  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const endRound = useCallback(
    (finalScore: number, finalRightCount: number, cleared: boolean) => {
      playGameSound('complete', muted);
      if (finalScore > bestScore) {
        setBestScore(finalScore);
        setIsNewBest(true);
        try {
          localStorage.setItem(storageKey, String(finalScore));
        } catch {
          // ignore quota error
        }
      } else {
        setIsNewBest(false);
      }
      onRoundComplete?.({ score: finalScore, rightCount: finalRightCount, cleared });
      setStage('GAME_OVER');
    },
    [bestScore, muted, onRoundComplete, storageKey]
  );

  const startGame = () => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
    }
    const freshDeck = buildPunchQuizRound(category, ROUND_CARD_COUNT);
    setDeck(freshDeck);
    setCardIndex(0);
    setScore(0);
    setStrikes(0);
    setRightCount(0);
    setKnockouts(0);
    setStreak(0);
    setBestStreak(0);
    setIsNewBest(false);
    setPunchState(null);
    setLastMistake(null);
    setStage('PLAYING');
  };

  const activeCard = deck[cardIndex] || null;

  const handlePunch = useCallback(
    (side: 'left' | 'right') => {
      if (stage !== 'PLAYING' || !activeCard || punchState) return;

      const isCorrect = side === activeCard.correctSide;
      const punchedText = side === 'left' ? activeCard.leftText : activeCard.rightText;

      setPunchState({ side, isCorrect, punchedText });
      playGameSound(isCorrect ? 'correct' : 'wrong', muted);

      let nextScore = score;
      let nextStrikes = strikes;
      let nextRight = rightCount;

      if (isCorrect) {
        const nextStreak = streak + 1;
        nextScore = score + 100 + Math.min(nextStreak, 5) * 25;
        nextRight = rightCount + 1;
        setScore(nextScore);
        setRightCount(nextRight);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        if (nextStreak % 3 === 0) {
          setKnockouts((k) => k + 1);
        }
      } else {
        nextStrikes = strikes + 1;
        setStrikes(nextStrikes);
        setStreak(0);
        setLastMistake({
          prompt: activeCard.item.prompt,
          punchedText,
          correctText: activeCard.item.correctText,
          explanation: activeCard.item.explanation,
        });
      }

      advanceTimerRef.current = window.setTimeout(() => {
        setPunchState(null);
        if (nextStrikes >= MAX_STRIKES) {
          endRound(nextScore, nextRight, false);
          return;
        }
        if (cardIndex + 1 >= deck.length) {
          endRound(nextScore, nextRight, true);
          return;
        }
        setCardIndex((idx) => idx + 1);
      }, 620);
    },
    [
      activeCard,
      cardIndex,
      deck.length,
      endRound,
      muted,
      punchState,
      rightCount,
      score,
      stage,
      streak,
      strikes,
    ]
  );

  // Keyboard support: ArrowLeft / A = punch left board, ArrowRight / D = punch right board
  useEffect(() => {
    if (stage !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handlePunch('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handlePunch('right');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePunch, stage]);

  // Quiz-Bot SVG mascot wearing shirt & tie, holding left/right signs & animated boxing gloves
  const renderQuizBot = (
    leftLabel: string,
    rightLabel: string,
    interactive: boolean
  ) => {
    const leftPunched = punchState?.side === 'left';
    const rightPunched = punchState?.side === 'right';
    const botMood: 'happy' | 'wrong' | 'alert' = punchState
      ? punchState.isCorrect
        ? 'happy'
        : 'wrong'
      : 'alert';

    return (
      <div className="relative mx-auto max-w-2xl select-none">
        {/* Top / Side Answer Boards + Quiz Bot Stage */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5 pt-2 pb-4">
          {/* LEFT BOARD */}
          <button
            type="button"
            disabled={!interactive || Boolean(punchState)}
            onClick={() => handlePunch('left')}
            className={`relative min-h-[92px] sm:min-h-[112px] px-3 py-4 rounded-2xl border-2 text-center font-extrabold tracking-tight transition-all duration-150 cursor-pointer flex flex-col items-center justify-center shadow-sm ${
              leftPunched
                ? punchState.isCorrect
                  ? 'border-emerald-500 bg-amber-300 text-[#0c1a30] scale-[1.03]'
                  : 'border-rose-500 bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200 scale-95'
                : punchState && activeCard?.correctSide === 'left'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                : 'border-[#0c1a30]/80 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-[#1D4ED8] dark:hover:border-blue-400 hover:bg-blue-50/70 dark:hover:bg-slate-700 text-[#0c1a30] dark:text-white'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Left Punch (A / &larr;)
            </span>
            <span className="text-base sm:text-xl font-black break-words leading-tight">
              {leftLabel}
            </span>
            {leftPunched && !punchState.isCorrect && (
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <span className="text-5xl font-black text-rose-600/90 rotate-[-8deg]">✕</span>
              </span>
            )}
          </button>

          {/* CENTER QUIZ-BOT CHARACTER SVG */}
          <div className="w-28 sm:w-36 flex flex-col items-center justify-center shrink-0">
            <svg viewBox="0 0 140 165" className="w-full h-auto drop-shadow-sm" aria-hidden="true">
              {/* Antenna */}
              <line x1="70" y1="6" x2="70" y2="18" stroke="#0c1a30" strokeWidth="4" strokeLinecap="round" />
              <circle
                cx="70"
                cy="6"
                r="5"
                fill={botMood === 'wrong' ? '#E11D48' : botMood === 'happy' ? '#10B981' : '#14B8A6'}
              />

              {/* Head */}
              <rect x="30" y="18" width="80" height="54" rx="14" fill="#F8FAFC" stroke="#0c1a30" strokeWidth="4" />
              {/* Visor Screen */}
              <rect x="40" y="28" width="60" height="32" rx="8" fill="#0c1a30" />

              {/* Reactive Eyes */}
              {botMood === 'happy' ? (
                <>
                  <path d="M50 45 Q56 37 62 45" fill="none" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M78 45 Q84 37 90 45" fill="none" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" />
                </>
              ) : botMood === 'wrong' ? (
                <>
                  <path d="M51 39 L61 49 M61 39 L51 49" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M79 39 L89 49 M89 39 L79 49" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <rect x="52" y="38" width="8" height="12" rx="4" fill="#5EEAD4" />
                  <rect x="80" y="38" width="8" height="12" rx="4" fill="#5EEAD4" />
                </>
              )}

              {/* Neck */}
              <rect x="61" y="72" width="18" height="9" fill="#94A3B8" />

              {/* White Collared Shirt Body */}
              <rect x="34" y="81" width="72" height="58" rx="12" fill="#FFFFFF" stroke="#0c1a30" strokeWidth="4" />
              {/* Collar */}
              <polygon points="54,81 70,95 86,81" fill="#E2E8F0" stroke="#0c1a30" strokeWidth="2.5" />
              {/* Classic Red Tie */}
              <polygon points="66,92 74,92 77,124 70,132 63,124" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" />

              {/* Robot Arms reaching toward the signs */}
              <path d="M34 96 L8 88" stroke="#0c1a30" strokeWidth="6" strokeLinecap="round" />
              <path d="M106 96 L132 88" stroke="#0c1a30" strokeWidth="6" strokeLinecap="round" />

              {/* Stand Pedestal */}
              <rect x="63" y="139" width="14" height="16" fill="#64748B" />
              <ellipse cx="70" cy="158" rx="28" ry="6" fill="#CBD5E1" stroke="#0c1a30" strokeWidth="2.5" />
            </svg>
          </div>

          {/* RIGHT BOARD */}
          <button
            type="button"
            disabled={!interactive || Boolean(punchState)}
            onClick={() => handlePunch('right')}
            className={`relative min-h-[92px] sm:min-h-[112px] px-3 py-4 rounded-2xl border-2 text-center font-extrabold tracking-tight transition-all duration-150 cursor-pointer flex flex-col items-center justify-center shadow-sm ${
              rightPunched
                ? punchState.isCorrect
                  ? 'border-emerald-500 bg-amber-300 text-[#0c1a30] scale-[1.03]'
                  : 'border-rose-500 bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200 scale-95'
                : punchState && activeCard?.correctSide === 'right'
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                : 'border-[#0c1a30]/80 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-[#1D4ED8] dark:hover:border-blue-400 hover:bg-blue-50/70 dark:hover:bg-slate-700 text-[#0c1a30] dark:text-white'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Right Punch (&rarr; / D)
            </span>
            <span className="text-base sm:text-xl font-black break-words leading-tight">
              {rightLabel}
            </span>
            {rightPunched && !punchState.isCorrect && (
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <span className="text-5xl font-black text-rose-600/90 rotate-[8deg]">✕</span>
              </span>
            )}
          </button>
        </div>

        {/* Center Stamp Feedback ("WRONG" / "RIGHT!") */}
        {punchState && (
          <div className="flex justify-center -mt-2 mb-2">
            <span
              className={`px-4 py-1 rounded-lg border-2 text-xs font-black uppercase tracking-wider shadow-sm ${
                punchState.isCorrect
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-rose-50 border-rose-500 text-rose-700'
              }`}
            >
              {punchState.isCorrect ? 'RIGHT PUNCH! +100' : 'WRONG! +1 STRIKE'}
            </span>
          </div>
        )}

        {/* Dual Animated Red Boxing Gloves */}
        <div className="flex items-center justify-between px-4 sm:px-14 pt-1">
          <button
            type="button"
            disabled={!interactive || Boolean(punchState)}
            onClick={() => handlePunch('left')}
            aria-label="Punch Left Answer"
            className={`group flex flex-col items-center cursor-pointer transition-transform duration-150 ${
              leftPunched ? '-translate-y-8 scale-110' : 'hover:-translate-y-1.5'
            }`}
          >
            <svg viewBox="0 0 80 76" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md">
              <rect x="20" y="54" width="40" height="16" rx="5" fill="#F8FAFC" stroke="#7F1D1D" strokeWidth="3" />
              <path
                d="M16 40 C12 20, 26 8, 44 8 C62 8, 68 22, 64 42 C62 52, 54 56, 40 56 C24 56, 18 50, 16 40 Z"
                fill="#DC2626"
                stroke="#7F1D1D"
                strokeWidth="3.5"
              />
              <ellipse cx="60" cy="34" rx="8" ry="12" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
              <path d="M26 22 Q34 15 44 17" fill="none" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {interactive && (
              <span className="text-[11px] font-bold text-slate-600 mt-0.5">Punch Left</span>
            )}
          </button>

          {interactive && (
            <div className="text-center text-xs font-bold text-[#0c1a30]/70 uppercase tracking-wider px-2">
              Punch the Right Answer
            </div>
          )}

          <button
            type="button"
            disabled={!interactive || Boolean(punchState)}
            onClick={() => handlePunch('right')}
            aria-label="Punch Right Answer"
            className={`group flex flex-col items-center cursor-pointer transition-transform duration-150 ${
              rightPunched ? '-translate-y-8 scale-110' : 'hover:-translate-y-1.5'
            }`}
          >
            <svg viewBox="0 0 80 76" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md scale-x-[-1]">
              <rect x="20" y="54" width="40" height="16" rx="5" fill="#F8FAFC" stroke="#7F1D1D" strokeWidth="3" />
              <path
                d="M16 40 C12 20, 26 8, 44 8 C62 8, 68 22, 64 42 C62 52, 54 56, 40 56 C24 56, 18 50, 16 40 Z"
                fill="#DC2626"
                stroke="#7F1D1D"
                strokeWidth="3.5"
              />
              <ellipse cx="60" cy="34" rx="8" ry="12" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
              <path d="M26 22 Q34 15 44 17" fill="none" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {interactive && (
              <span className="text-[11px] font-bold text-slate-600 mt-0.5">Punch Right</span>
            )}
          </button>
        </div>
      </div>
    );
  };

  // TITLE MENU
  if (stage === 'TITLE_MENU') {
    return (
      <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Brain Refresh Arcade
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0c1a30] dark:text-white tracking-tight mt-0.5">
              Hit the Books · Punch &amp; Quiz
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs font-bold text-[#0c1a30] dark:text-white tabular-nums">
              Best Score: {bestScore}
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
              {muted ? 'Sound Off' : 'Sound On'}
            </button>
          </div>
        </div>

        {/* Category Switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Sample Quiz-Bot Stage Preview */}
        <div className="mt-5 bg-white/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6">
          <div className="max-w-sm mx-auto bg-[#0c1a30] text-white text-center py-2.5 px-4 rounded-xl mb-3">
            <div className="text-[11px] text-teal-300 font-bold uppercase tracking-wider">
              3 Strikes &amp; You&apos;re Out · 15 Questions
            </div>
            <div className="text-lg font-black">8 × 7 = ?</div>
          </div>

          {renderQuizBot('56', '54', false)}

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={startGame}
              className="px-10 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0c1a30] font-black text-base tracking-wide border-2 border-[#0c1a30] shadow-md transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              TAP TO PLAY
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PLAYING STATE
  if (stage === 'PLAYING' && activeCard) {
    return (
      <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Top Arcade HUD: Score & 3 Strikes */}
        <div className="bg-white dark:bg-slate-900 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Score
              </span>
              <span className="text-xl font-black text-[#0c1a30] dark:text-white tabular-nums">{score}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Question
              </span>
              <span className="text-sm font-bold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                {cardIndex + 1} / {deck.length}
              </span>
            </div>

            {streak >= 2 && (
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-black text-sm">
                <Flame className="w-4 h-4 fill-current" />
                <span className="tabular-nums">{streak}x</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Strikes
              </span>
              {[0, 1, 2].map((idx) => {
                const struck = idx < strikes;
                return (
                  <div
                    key={idx}
                    className={`w-7 h-7 rounded-md border-2 flex items-center justify-center font-black text-sm ${
                      struck
                        ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-600'
                    }`}
                  >
                    {struck ? '✕' : ''}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label="Toggle Sound"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
            </button>
          </div>
        </div>

        {/* Question Banner + Bot Arena */}
        <div className="p-4 sm:p-7">
          <div className="max-w-lg mx-auto bg-white dark:bg-slate-800 border-2 border-[#0c1a30] dark:border-slate-600 rounded-2xl px-4 py-3 text-center shadow-sm mb-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              {activeCard.item.kicker}
            </div>
            <div className="text-lg sm:text-2xl font-black text-[#0c1a30] dark:text-white mt-0.5">
              {activeCard.item.prompt}
            </div>
          </div>

          {renderQuizBot(activeCard.leftText, activeCard.rightText, true)}
        </div>
      </div>
    );
  }

  // GAME OVER / ROUND SUMMARY
  const clearedAll = strikes < MAX_STRIKES;

  return (
    <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-8">
      <div className="max-w-md mx-auto bg-white dark:bg-slate-800 rounded-3xl border-2 border-[#0c1a30] dark:border-slate-600 p-6 sm:p-7 text-center shadow-md space-y-5">
        <div>
          <span
            className={`text-xs font-black uppercase tracking-wider ${
              clearedAll ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {clearedAll ? 'Knockout Victory · All 15 Cleared' : 'The Mistake · 3 Strikes'}
          </span>

          {lastMistake && !clearedAll ? (
            <div className="mt-2 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs space-y-1">
              <div className="font-black text-rose-700 dark:text-rose-300 uppercase">
                You Punched &ldquo;{lastMistake.punchedText}&rdquo;
              </div>
              <div className="font-bold text-[#0c1a30] dark:text-white">
                Right Answer: {lastMistake.correctText}
              </div>
              <p className="text-slate-600 dark:text-slate-300">{lastMistake.explanation}</p>
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Sharp reflexes! Mind refreshed and ready for study.</span>
            </div>
          )}
        </div>

        <div className="py-2">
          <div className="flex items-center justify-center gap-2">
            <Trophy className="w-6 h-6 text-[#1D4ED8] dark:text-blue-400" />
            <span className="text-4xl font-black text-[#0c1a30] dark:text-white tabular-nums">{score}</span>
            {isNewBest && (
              <span className="px-2 py-0.5 rounded bg-amber-300 text-[#0c1a30] text-[10px] font-black uppercase">
                New Best
              </span>
            )}
          </div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Best Score: {bestScore}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-xl font-black text-[#0c1a30] dark:text-white tabular-nums">{rightCount}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">Right</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-xl font-black text-[#1D4ED8] dark:text-blue-400 tabular-nums">{knockouts}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">Knockouts</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <div className="text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">{bestStreak}</div>
            <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">Streak</div>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={startGame}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0c1a30] font-black text-sm border-2 border-[#0c1a30] flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>PLAY AGAIN</span>
          </button>
          <button
            type="button"
            onClick={() => setStage('TITLE_MENU')}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Switch Question Category
          </button>
        </div>
      </div>
    </div>
  );
}
