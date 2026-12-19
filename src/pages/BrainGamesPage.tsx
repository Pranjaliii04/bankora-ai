/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { getTodayDateString, TaskSubject, useStudyTasks } from '../context/TaskContext.tsx';
import { SpeedMathGame } from '../components/games/SpeedMathGame.tsx';
import { VedicMathsGame } from '../components/games/VedicMathsGame.tsx';
import { EnglishArcadeGame } from '../components/games/EnglishArcadeGame.tsx';
import { DailyWordNightQuiz } from '../components/games/DailyWordNightQuiz.tsx';
import { PunchQuizGame } from '../components/games/PunchQuizGame.tsx';
import { TablesSquaresCubesGame } from '../components/games/TablesSquaresCubesGame.tsx';
import {
  getBrainGamesStats,
  getCompletedDailyTaskCount,
} from '../utils/brainGamesStorage.ts';
import { BrainGamesStats } from '../types/brainGames.ts';
import {
  Zap,
  Sparkles,
  BookA,
  Moon,
  CheckCircle2,
  Circle,
  Trophy,
  Flame,
  CalendarCheck,
  Swords,
  Grid3X3,
} from 'lucide-react';

type GameTabId = 'punch' | 'tables-cubes' | 'speed' | 'vedic' | 'english' | 'daily-night';

export const BrainGamesPage: React.FC = () => {
  const { user } = useAuth();
  const { navigate } = useNavigation();
  const { t } = useLanguage();
  const { tasks, addTask, updateTask } = useStudyTasks();
  const userId = user?.id || 'guest';

  const [activeTab, setActiveTab] = useState<GameTabId>('punch');
  const [stats, setStats] = useState<BrainGamesStats>(() => getBrainGamesStats(userId));
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);

  useEffect(() => {
    setStats(getBrainGamesStats(userId));
  }, [userId]);

  useEffect(() => {
    const requestedTab = sessionStorage.getItem('bankora_games_initial_tab') as GameTabId | null;
    if (
      requestedTab &&
      ['punch', 'tables-cubes', 'speed', 'vedic', 'english', 'daily-night'].includes(requestedTab)
    ) {
      setActiveTab(requestedTab);
      sessionStorage.removeItem('bankora_games_initial_tab');
    }
  }, []);

  const syncTodayTaskCompletion = useCallback(
    async (
      markerTag: string,
      title: string,
      subject: TaskSubject,
      durationMinutes: number,
      notes: string
    ) => {
      const today = getTodayDateString();
      const existing = tasks.find(
        (t) => t.date === today && (t.notes?.includes(markerTag) || t.title === title)
      );

      if (existing) {
        if (!existing.completed) {
          await updateTask(existing.id, { completed: true, notes: `${markerTag} · ${notes}` });
        }
      } else {
        await addTask({
          title,
          subject,
          date: today,
          durationMinutes,
          priority: 'High',
          notes: `${markerTag} · ${notes}`,
          completed: true,
        });
      }
    },
    [addTask, tasks, updateTask]
  );

  const refreshStats = () => {
    setStats(getBrainGamesStats(userId));
  };

  const handleSpeedMathComplete = async (summary: {
    mode: string;
    score: number;
    accuracy: number;
  }) => {
    refreshStats();
    await syncTodayTaskCompletion(
      '[brain-task:speed-math]',
      'Speed Math & Quick Puzzle Sprint',
      'Quantitative Aptitude',
      10,
      `Mode: ${summary.mode}, Score: ${summary.score}, Accuracy: ${summary.accuracy}%`
    );
    setCompletionBanner(
      `Speed Math round completed (${summary.accuracy}% accuracy) and logged to Today's Study Planner.`
    );
  };

  const handleVedicComplete = async (sutraTitle: string) => {
    refreshStats();
    await syncTodayTaskCompletion(
      '[brain-task:vedic-maths]',
      'Vedic Maths Sutra Speed Challenge',
      'Quantitative Aptitude',
      10,
      `Practiced sutra: ${sutraTitle}`
    );
    setCompletionBanner(
      `Vedic Maths challenge (${sutraTitle}) completed and logged to Today's Study Planner.`
    );
  };

  const handleEnglishComplete = async (score: number, accuracy: number) => {
    refreshStats();
    await syncTodayTaskCompletion(
      '[brain-task:english-arcade]',
      'English Word, Grammar & Phrase Game',
      'English Language',
      10,
      `Score: ${score}, Accuracy: ${accuracy}%`
    );
    setCompletionBanner(
      `English Arcade round completed (${accuracy}% accuracy) and logged to Today's Study Planner.`
    );
  };

  const handleMorningVocabComplete = async () => {
    refreshStats();
    await syncTodayTaskCompletion(
      '[brain-task:morning-vocab]',
      'Learn Today’s 5 Daily Words & Phrases',
      'English Language',
      10,
      'Completed all 5 daily words & phrases.'
    );
    setCompletionBanner(
      'All 5 daily words & phrases learned! Remember to finish the Night Recall Check to lock your streak.'
    );
  };

  const handleNightQuizComplete = async (
    score: number,
    total: number,
    missedTerms: string[]
  ) => {
    refreshStats();
    const noteText =
      missedTerms.length > 0
        ? `Night Recall Score: ${score}/${total}. Re-check: ${missedTerms.join(', ')}`
        : `Night Recall Score: ${score}/${total} — Perfect retention!`;
    await syncTodayTaskCompletion(
      '[brain-task:night-recall]',
      'Night Recall Check on Daily Words & Phrases',
      'Revision',
      10,
      noteText
    );
    setCompletionBanner(
      `Night Recall Check logged (${score}/${total}) and synced to your Study Planner & Streak.`
    );
  };

  const handlePunchComplete = async (summary: {
    score: number;
    rightCount: number;
    cleared: boolean;
  }) => {
    await syncTodayTaskCompletion(
      '[brain-task:punch-quiz]',
      'Hit the Books · Punch & Quiz Refresh Round',
      'Revision',
      5,
      `Score: ${summary.score}, Right punches: ${summary.rightCount}`
    );
    setCompletionBanner(
      `Punch & Quiz round finished (${summary.score} pts, ${summary.rightCount} right) and logged to Study Planner.`
    );
  };

  const handleTablesSprintComplete = async (summary: {
    focus: string;
    score: number;
    accuracy: number;
  }) => {
    await syncTodayTaskCompletion(
      '[brain-task:tables-squares-cubes]',
      'Tables, Squares & Cubes Memory Recall',
      'Quantitative Aptitude',
      10,
      `Focus: ${summary.focus}, Score: ${summary.score}, Accuracy: ${summary.accuracy}%`
    );
    setCompletionBanner(
      `Tables, Squares & Cubes sprint (${summary.accuracy}% accuracy) logged to Today's Study Planner.`
    );
  };

  const completedTasksCount = getCompletedDailyTaskCount(stats.daily);
  const learnedCount = stats.daily.morningWordsLearnedIds.length;

  const checklistItems: Array<{
    id: string;
    label: string;
    done: boolean;
    meta: string;
    tab: GameTabId;
  }> = [
    {
      id: 'chk_speed',
      label: 'Speed Math / Quick Puzzle',
      done: stats.daily.speedMathDone,
      meta: stats.daily.speedMathDone ? `Best: ${stats.bestSpeedMathScore} pts` : 'Timed sprint',
      tab: 'speed',
    },
    {
      id: 'chk_vedic',
      label: 'Vedic Maths Sutra Lab',
      done: stats.daily.vedicMathsDone,
      meta:
        (stats.vedicBestScore || 0) > 0
          ? `Best: ${stats.vedicBestScore} pts (${stats.vedicBestAccuracy || 0}%)`
          : `${stats.vedicSutrasCompleted.length}/6 sutras mastered`,
      tab: 'vedic',
    },
    {
      id: 'chk_english',
      label: 'English Word & Grammar',
      done: stats.daily.englishArcadeDone,
      meta: stats.englishBestScore > 0 ? `Best: ${stats.englishBestScore} pts` : 'Vocab + Error Spotting',
      tab: 'english',
    },
    {
      id: 'chk_morning',
      label: 'Daily 5 Words & Phrases',
      done: learnedCount >= 5,
      meta: `${learnedCount}/5 learned today`,
      tab: 'daily-night',
    },
    {
      id: 'chk_night',
      label: 'Night Recall Check',
      done: stats.daily.nightQuizDone,
      meta:
        stats.daily.nightQuizDone && stats.daily.nightQuizScore !== null
          ? `Scored ${stats.daily.nightQuizScore}/${stats.daily.nightQuizTotal}`
          : 'Evening test ready',
      tab: 'daily-night',
    },
  ];

  const tabs: Array<{
    id: GameTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'punch', label: 'Hit the Books (Punch Quiz)', icon: Swords },
    { id: 'tables-cubes', label: 'Tables, Squares & Cubes', icon: Grid3X3 },
    { id: 'speed', label: 'Speed Math & Puzzles', icon: Zap },
    { id: 'vedic', label: 'Vedic Maths Sprint', icon: Sparkles },
    { id: 'english', label: 'English Grammar & Vocab', icon: BookA },
    { id: 'daily-night', label: 'Daily 5 Words & Night Quiz', icon: Moon },
  ];

  const activeStreak = Math.max(stats.streakDays || 0, stats.dailyVocabStreakDays || 0);

  return (
    <AppLayout
      pageTitle={t('games.title')}
      pageDescription={t('games.subtitle')}
      breadcrumbs={[{ label: t('sidebar.brainGames') }]}
    >
      <div className="space-y-6">
        {/* Daily Task Completion Strip */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                <CalendarCheck className="w-4 h-4" />
                <span>Today&apos;s Daily Brain Training Routine</span>
              </div>
              <h2 className="text-lg font-extrabold text-[#0c1a30] dark:text-white mt-1">
                {completedTasksCount} of 5 Daily Game &amp; Recall Tasks Completed
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
                <span className="tabular-nums">{stats.totalRoundsPlayed} Rounds Played</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span className="tabular-nums">{activeStreak} Day Streak</span>
              </span>
              <button
                type="button"
                onClick={() => navigate('/study-planner')}
                className="text-[#1D4ED8] dark:text-blue-400 hover:underline font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                View in Study Planner
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mt-4">
            {checklistItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.tab)}
                className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  item.done
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 hover:border-[#1D4ED8]/50 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0c1a30] dark:text-white truncate">{item.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.meta}</div>
                </div>
              </button>
            ))}
          </div>

          {completionBanner && (
            <div className="mt-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-[#0c1a30] dark:text-blue-100 flex items-center justify-between gap-3">
              <span>{completionBanner}</span>
              <button
                type="button"
                onClick={() => setCompletionBanner(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>

        {/* Navigation Tabs across All 6 Brain Games & Memory Modules */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0c1a30] dark:bg-[#1D4ED8] text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'punch' && (
          <PunchQuizGame userId={userId} onRoundComplete={handlePunchComplete} />
        )}

        {activeTab === 'tables-cubes' && (
          <TablesSquaresCubesGame userId={userId} onSprintComplete={handleTablesSprintComplete} />
        )}

        {activeTab === 'speed' && (
          <SpeedMathGame userId={userId} onTaskComplete={handleSpeedMathComplete} />
        )}

        {activeTab === 'vedic' && (
          <VedicMathsGame
            userId={userId}
            completedSutras={stats.vedicSutrasCompleted}
            onTaskComplete={handleVedicComplete}
          />
        )}

        {activeTab === 'english' && (
          <EnglishArcadeGame userId={userId} onTaskComplete={handleEnglishComplete} />
        )}

        {activeTab === 'daily-night' && (
          <DailyWordNightQuiz
            userId={userId}
            stats={stats}
            onStatsChange={setStats}
            onMorningComplete={handleMorningVocabComplete}
            onNightComplete={handleNightQuizComplete}
          />
        )}
      </div>
    </AppLayout>
  );
};
