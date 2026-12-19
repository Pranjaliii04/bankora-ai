/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getTodayDateString } from '../context/TaskContext.tsx';
import { BrainGamesStats, DailyGameTasksStatus } from '../types/brainGames.ts';

const STORAGE_PREFIX = 'bankora_brain_games_v1_';
export const GAMES_STATS_KEY = 'bankora_games_stats_v1';

function createFreshDaily(dateStr: string): DailyGameTasksStatus {
  return {
    date: dateStr,
    speedMathDone: false,
    vedicMathsDone: false,
    englishArcadeDone: false,
    morningWordsLearnedIds: [],
    nightQuizDone: false,
    nightQuizScore: null,
    nightQuizTotal: 5,
    nightMissedIds: [],
  };
}

function createDefaultStats(today: string): BrainGamesStats {
  return {
    totalRoundsPlayed: 0,
    bestSpeedMathScore: 0,
    bestSpeedMathAccuracy: 0,
    vedicBestScore: 0,
    vedicBestAccuracy: 0,
    vedicSutrasCompleted: [],
    englishBestScore: 0,
    englishBestAccuracy: 0,
    dailyVocabStreakDays: 0,
    streakDays: 0,
    lastCompletedDate: null,
    lastPlayedDate: null,
    daily: createFreshDaily(today),
  };
}

function computeNextStreak(currentStreak: number, lastPlayedDate: string | null | undefined, today: string): number {
  if (lastPlayedDate === today) {
    return Math.max(1, currentStreak);
  }
  if (!lastPlayedDate) {
    return 1;
  }
  // Check if lastPlayedDate was yesterday
  const todayDate = new Date(`${today}T00:00:00`);
  const prevDate = new Date(`${lastPlayedDate}T00:00:00`);
  const diffDays = Math.round((todayDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return currentStreak + 1;
  }
  return 1;
}

function syncCanonicalGamesStats(stats: BrainGamesStats): void {
  try {
    const payload = {
      totalRoundsPlayed: stats.totalRoundsPlayed,
      bestSpeedMathScore: stats.bestSpeedMathScore,
      bestSpeedMathAccuracy: stats.bestSpeedMathAccuracy,
      vedicBestScore: stats.vedicBestScore || 0,
      vedicBestAccuracy: stats.vedicBestAccuracy || 0,
      vedicSutrasCompleted: stats.vedicSutrasCompleted,
      englishBestScore: stats.englishBestScore,
      englishBestAccuracy: stats.englishBestAccuracy || 0,
      dailyVocabStreakDays: stats.dailyVocabStreakDays,
      streakDays: stats.streakDays || stats.dailyVocabStreakDays || 0,
      lastCompletedDate: stats.lastCompletedDate,
      lastPlayedDate: stats.lastPlayedDate || null,
      daily: stats.daily,
    };
    localStorage.setItem(GAMES_STATS_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getBrainGamesStats(userId: string): BrainGamesStats {
  const today = getTodayDateString();
  const key = `${STORAGE_PREFIX}${userId || 'guest'}`;

  try {
    const raw = localStorage.getItem(key) || localStorage.getItem(GAMES_STATS_KEY);
    if (!raw) return createDefaultStats(today);
    const parsed = JSON.parse(raw) as BrainGamesStats;
    if (!parsed || typeof parsed !== 'object') return createDefaultStats(today);

    const normalized: BrainGamesStats = {
      ...createDefaultStats(today),
      ...parsed,
    };

    // Roll daily tasks forward if the calendar day changed while preserving cumulative bests/streaks
    if (!normalized.daily || normalized.daily.date !== today) {
      return {
        ...normalized,
        daily: createFreshDaily(today),
      };
    }
    return normalized;
  } catch {
    return createDefaultStats(today);
  }
}

export function saveBrainGamesStats(userId: string, stats: BrainGamesStats): BrainGamesStats {
  const key = `${STORAGE_PREFIX}${userId || 'guest'}`;
  try {
    localStorage.setItem(key, JSON.stringify(stats));
  } catch {
    // Ignore storage quota restrictions
  }
  syncCanonicalGamesStats(stats);
  return stats;
}

export function recordSpeedMathCompletion(
  userId: string,
  score: number,
  accuracy: number
): BrainGamesStats {
  const current = getBrainGamesStats(userId);
  const today = getTodayDateString();
  const updated: BrainGamesStats = {
    ...current,
    totalRoundsPlayed: current.totalRoundsPlayed + 1,
    bestSpeedMathScore: Math.max(current.bestSpeedMathScore, score),
    bestSpeedMathAccuracy: Math.max(current.bestSpeedMathAccuracy, accuracy),
    streakDays: computeNextStreak(current.streakDays || 0, current.lastPlayedDate, today),
    lastPlayedDate: today,
    daily: {
      ...current.daily,
      speedMathDone: true,
    },
  };
  return saveBrainGamesStats(userId, updated);
}

export function recordVedicSutraCompletion(
  userId: string,
  sutraId: string,
  score = 0,
  accuracy = 0
): BrainGamesStats {
  const current = getBrainGamesStats(userId);
  const today = getTodayDateString();
  const sutras =
    sutraId === 'vedic_sprint_60'
      ? current.vedicSutrasCompleted
      : Array.from(new Set([...current.vedicSutrasCompleted, sutraId]));

  const updated: BrainGamesStats = {
    ...current,
    totalRoundsPlayed: current.totalRoundsPlayed + 1,
    vedicBestScore: Math.max(current.vedicBestScore || 0, score),
    vedicBestAccuracy: Math.max(current.vedicBestAccuracy || 0, accuracy),
    vedicSutrasCompleted: sutras,
    streakDays: computeNextStreak(current.streakDays || 0, current.lastPlayedDate, today),
    lastPlayedDate: today,
    daily: {
      ...current.daily,
      vedicMathsDone: true,
    },
  };
  return saveBrainGamesStats(userId, updated);
}

export function recordVedicSprintCompletion(
  userId: string,
  score: number,
  accuracy: number
): BrainGamesStats {
  return recordVedicSutraCompletion(userId, 'vedic_sprint_60', score, accuracy);
}

export function recordEnglishArcadeCompletion(
  userId: string,
  score: number,
  accuracy = 0
): BrainGamesStats {
  const current = getBrainGamesStats(userId);
  const today = getTodayDateString();
  const updated: BrainGamesStats = {
    ...current,
    totalRoundsPlayed: current.totalRoundsPlayed + 1,
    englishBestScore: Math.max(current.englishBestScore, score),
    englishBestAccuracy: Math.max(current.englishBestAccuracy || 0, accuracy),
    streakDays: computeNextStreak(current.streakDays || 0, current.lastPlayedDate, today),
    lastPlayedDate: today,
    daily: {
      ...current.daily,
      englishArcadeDone: true,
    },
  };
  return saveBrainGamesStats(userId, updated);
}

export function markMorningVocabItemLearned(userId: string, itemId: string): BrainGamesStats {
  const current = getBrainGamesStats(userId);
  const ids = Array.from(new Set([...current.daily.morningWordsLearnedIds, itemId]));
  const updated: BrainGamesStats = {
    ...current,
    daily: {
      ...current.daily,
      morningWordsLearnedIds: ids,
    },
  };
  return saveBrainGamesStats(userId, updated);
}

export function recordNightQuizCompletion(
  userId: string,
  score: number,
  total: number,
  missedIds: string[]
): BrainGamesStats {
  const current = getBrainGamesStats(userId);
  const today = getTodayDateString();
  const alreadyCountedToday = current.lastCompletedDate === today;

  const updated: BrainGamesStats = {
    ...current,
    dailyVocabStreakDays: alreadyCountedToday
      ? current.dailyVocabStreakDays
      : current.dailyVocabStreakDays + 1,
    streakDays: computeNextStreak(current.streakDays || 0, current.lastPlayedDate, today),
    lastCompletedDate: today,
    lastPlayedDate: today,
    daily: {
      ...current.daily,
      nightQuizDone: true,
      nightQuizScore: score,
      nightQuizTotal: total,
      nightMissedIds: missedIds,
    },
  };
  return saveBrainGamesStats(userId, updated);
}

export function getCompletedDailyTaskCount(daily: DailyGameTasksStatus): number {
  let count = 0;
  if (daily.speedMathDone) count++;
  if (daily.vedicMathsDone) count++;
  if (daily.englishArcadeDone) count++;
  if (daily.morningWordsLearnedIds.length >= 5) count++;
  if (daily.nightQuizDone) count++;
  return count;
}
