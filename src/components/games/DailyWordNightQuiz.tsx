/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { useNavigation } from '../../context/NavigationContext.tsx';
import {
  Sun,
  Moon,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  BookmarkCheck,
  Lightbulb,
} from 'lucide-react';
import { getTodayDateString } from '../../context/TaskContext.tsx';
import { BrainGamesStats, DailyVocabItem } from '../../types/brainGames.ts';
import { getDailyWordsAndPhrasesForDate } from '../../data/brainGamesData.ts';
import {
  markMorningVocabItemLearned,
  recordNightQuizCompletion,
} from '../../utils/brainGamesStorage.ts';
import { playGameSound } from '../../utils/gameAudio.ts';

interface DailyWordNightQuizProps {
  userId: string;
  stats: BrainGamesStats;
  onStatsChange: (updated: BrainGamesStats) => void;
  onMorningComplete: () => void;
  onNightComplete: (score: number, total: number, missedTerms: string[]) => void;
}

interface NightQuizAnswer {
  item: DailyVocabItem;
  selectedIndex: number;
  isCorrect: boolean;
}

export function DailyWordNightQuiz({
  userId,
  stats,
  onStatsChange,
  onMorningComplete,
  onNightComplete,
}: DailyWordNightQuizProps) {
  const { navigate } = useNavigation();
  const today = getTodayDateString();
  const dailyItems = useMemo(() => getDailyWordsAndPhrasesForDate(today), [today]);

  const currentHour = new Date().getHours();
  const isEveningWindow = currentHour >= 18;

  const [quizActive, setQuizActive] = useState<boolean>(false);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<NightQuizAnswer[]>([]);

  const learnedIds = stats.daily.morningWordsLearnedIds;
  const learnedCount = dailyItems.filter((item) => learnedIds.includes(item.id)).length;
  const allMorningLearned = learnedCount === dailyItems.length;

  const handleMarkLearned = (itemId: string) => {
    const updated = markMorningVocabItemLearned(userId, itemId);
    onStatsChange(updated);
    playGameSound('tap', false);
    const nowCount = dailyItems.filter((i) => updated.daily.morningWordsLearnedIds.includes(i.id)).length;
    if (nowCount === dailyItems.length) {
      playGameSound('complete', false);
      onMorningComplete();
    }
  };

  const handleStartNightQuiz = () => {
    setQuizActive(true);
    setQuizIndex(0);
    setPickedOption(null);
    setQuizAnswers([]);
  };

  const currentQuizItem = dailyItems[quizIndex] || null;

  const handleAnswerNightQuestion = (optIdx: number) => {
    if (!currentQuizItem || pickedOption !== null) return;
    const isCorrect = optIdx === currentQuizItem.nightCorrectIndex;
    playGameSound(isCorrect ? 'correct' : 'wrong', false);
    setPickedOption(optIdx);
    setQuizAnswers((prev) => [...prev, { item: currentQuizItem, selectedIndex: optIdx, isCorrect }]);
  };

  const handleAdvanceNightQuiz = () => {
    if (quizIndex + 1 >= dailyItems.length) {
      const score = quizAnswers.filter((a) => a.isCorrect).length;
      const missed = quizAnswers.filter((a) => !a.isCorrect).map((a) => a.item);
      const missedIds = missed.map((m) => m.id);
      const missedTerms = missed.map((m) => m.term);

      const updated = recordNightQuizCompletion(userId, score, dailyItems.length, missedIds);
      onStatsChange(updated);
      playGameSound('complete', false);
      onNightComplete(score, dailyItems.length, missedTerms);
      setQuizActive(false);
    } else {
      setQuizIndex((i) => i + 1);
      setPickedOption(null);
    }
  };

  const missedItemsFromLastRun = dailyItems.filter((item) =>
    stats.daily.nightMissedIds.includes(item.id)
  );

  return (
    <div className="space-y-6">
      {/* Phase 1: Morning / Daytime Daily 5 Words & Phrases */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white">
                Step 1 · Today&apos;s 5 Daily Words &amp; Phrases
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Study 3 curated banking words and 2 idioms/phrasal verbs today. Tonight&apos;s recall check tests these exact 5 items.
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 whitespace-nowrap shrink-0 tabular-nums">
            {learnedCount} / {dailyItems.length} Marked Learned
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {dailyItems.map((item) => {
            const isLearned = learnedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isLearned
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        {item.kind === 'word' ? 'Daily Word' : 'Daily Phrase'} · {item.partOfSpeech}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#0c1a30] dark:text-white mt-0.5">{item.term}</h3>
                    </div>
                    {isLearned && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Learned
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200 mt-2">{item.meaning}</p>

                  <div className="mt-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-[#0c1a30] dark:text-white">Exam Usage: </span>
                    {item.examExample}
                  </div>

                  <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>{item.memoryTip}</span>
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/70 flex justify-end">
                  <button
                    type="button"
                    disabled={isLearned}
                    onClick={() => handleMarkLearned(item.id)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isLearned
                        ? 'bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 cursor-default'
                        : 'bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white cursor-pointer'
                    }`}
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    {isLearned ? 'Marked Learned' : 'Mark Learned'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {allMorningLearned && (
          <div className="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-emerald-900 dark:text-emerald-200 font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>All 5 daily words &amp; phrases learned! Complete the Night Recall Check below to lock them into memory.</span>
            </div>
            {!quizActive && (
              <button
                type="button"
                onClick={handleStartNightQuiz}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#0c1a30] dark:hover:bg-blue-600 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Night Recall Check
              </button>
            )}
          </div>
        )}
      </div>

      {/* Phase 2: Night Recall Check */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0c1a30] dark:bg-slate-800 text-teal-300 flex items-center justify-center shrink-0">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0c1a30] dark:text-white">
                Step 2 · Night Recall Check (Today&apos;s 5 Items)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {isEveningWindow
                  ? 'Night Check-In Active (Evening Window) — Verify how well you retained today’s 5 words & phrases.'
                  : 'Scheduled for Tonight (6:00 PM Onwards) — you can also run an early recall check right now.'}
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
            Vocab Streak: <span className="font-bold text-[#0c1a30] dark:text-white">{stats.dailyVocabStreakDays} Days</span>
          </div>
        </div>

        {/* Active Quiz Question */}
        {quizActive && currentQuizItem ? (
          <div className="mt-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              <span className="uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Night Recall · {currentQuizItem.kind === 'word' ? 'Word' : 'Phrase'} Check
              </span>
              <span className="tabular-nums">
                Question {quizIndex + 1} / {dailyItems.length}
              </span>
            </div>

            <h3 className="text-lg font-bold text-[#0c1a30] dark:text-white">{currentQuizItem.nightQuestion}</h3>

            <div className="mt-4 space-y-2.5">
              {currentQuizItem.nightOptions.map((opt, idx) => {
                const answered = pickedOption !== null;
                const isCorrect = idx === currentQuizItem.nightCorrectIndex;
                const isPicked = idx === pickedOption;

                let cls =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 hover:border-[#1D4ED8] dark:hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 text-[#0c1a30] dark:text-white';
                if (answered) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                  else cls = 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleAnswerNightQuestion(idx)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl border-2 text-left text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${cls}`}
                  >
                    <span>
                      <strong className="mr-2 opacity-60">{String.fromCharCode(65 + idx)}.</strong>
                      {opt}
                    </span>
                    {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    {answered && isPicked && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {pickedOption !== null && (
              <div className="mt-5 space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  <strong className="text-[#0c1a30] dark:text-white">{currentQuizItem.term}:</strong> {currentQuizItem.meaning}
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceNightQuiz}
                  className="w-full min-h-[46px] py-3 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {quizIndex + 1 >= dailyItems.length ? 'Submit Night Check' : 'Next Recall Question'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : stats.daily.nightQuizDone ? (
          /* Completed Summary + Tailored Retention Suggestions */
          <div className="mt-5 space-y-4">
            <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0c1a30] dark:text-white">
                    Tonight&apos;s Recall Score: {stats.daily.nightQuizScore} / {stats.daily.nightQuizTotal}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {missedItemsFromLastRun.length === 0
                      ? '100% recall on today’s words & phrases! Your retention loop for today is complete.'
                      : `Missed ${missedItemsFromLastRun.length} item(s). Review the quick memory cards below before sleeping.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartNightQuiz}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-[#0c1a30] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake Night Quiz
              </button>
            </div>

            {missedItemsFromLastRun.length > 0 && (
              <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Suggested Quick Re-Study Before Sleep
                </div>
                {missedItemsFromLastRun.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-amber-100 dark:border-amber-900/60 text-xs">
                    <span className="font-bold text-[#0c1a30] dark:text-white">{m.term}:</span>{' '}
                    <span className="text-slate-700 dark:text-slate-200">{m.meaning}</span>
                    <div className="text-slate-500 dark:text-slate-400 mt-1">Memory Tip: {m.memoryTip}</div>
                  </div>
                ))}
                <div className="pt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/revision')}
                    className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0c1a30] dark:bg-[#1D4ED8] text-white text-xs font-bold hover:bg-[#1D4ED8] dark:hover:bg-blue-600 cursor-pointer"
                  >
                    Open Revision Centre
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/study-planner')}
                    className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Check Study Planner
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Ready to launch Night Recall Quiz */
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <p className="text-sm font-semibold text-[#0c1a30] dark:text-white">
                {allMorningLearned
                  ? 'All 5 items studied! Ready for your 5-question Night Recall Check.'
                  : `You have marked ${learnedCount}/5 items learned. You can finish learning them first or start the recall check anytime.`}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Completing the Night Recall Check extends your daily vocab streak and logs the task in your Study Planner.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartNightQuiz}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 rounded-xl bg-[#0c1a30] dark:bg-[#1D4ED8] hover:bg-[#1D4ED8] dark:hover:bg-blue-600 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Moon className="w-4 h-4 text-teal-300" />
              Start Night Recall Check
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
