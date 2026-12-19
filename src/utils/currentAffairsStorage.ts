/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CAQuizAttempt } from '../types/currentAffairs.ts';

function getQuizHistoryStorageKey(userId: string): string {
  return `bankora_ca_quiz_history_${userId || 'guest'}`;
}

function getBookmarksStorageKey(userId: string): string {
  return `bankora_ca_bookmarks_${userId || 'guest'}`;
}

/**
 * Retrieves all saved Current Affairs quiz attempts for a student.
 */
export function getCAQuizHistory(userId: string): CAQuizAttempt[] {
  try {
    const raw = localStorage.getItem(getQuizHistoryStorageKey(userId));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load CA quiz history:', e);
    return [];
  }
}

/**
 * Saves a completed Current Affairs quiz attempt.
 */
export function saveCAQuizAttempt(
  attempt: Omit<CAQuizAttempt, 'id' | 'completedAt'>,
  userId: string
): CAQuizAttempt {
  const fullAttempt: CAQuizAttempt = {
    ...attempt,
    id: `ca_quiz_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    completedAt: new Date().toISOString(),
  };

  try {
    const existing = getCAQuizHistory(userId);
    const updated = [fullAttempt, ...existing];
    localStorage.setItem(getQuizHistoryStorageKey(userId), JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save CA quiz attempt:', e);
  }

  return fullAttempt;
}

/**
 * Retrieves list of bookmarked Current Affairs item IDs.
 */
export function getBookmarkedCAIds(userId: string): string[] {
  try {
    const raw = localStorage.getItem(getBookmarksStorageKey(userId));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load CA bookmarks:', e);
    return [];
  }
}

/**
 * Toggles bookmark status of a Current Affairs item.
 */
export function toggleCABookmark(itemId: string, userId: string): boolean {
  try {
    const existing = new Set(getBookmarkedCAIds(userId));
    const isNowBookmarked = !existing.has(itemId);
    if (isNowBookmarked) {
      existing.add(itemId);
    } else {
      existing.delete(itemId);
    }
    localStorage.setItem(
      getBookmarksStorageKey(userId),
      JSON.stringify(Array.from(existing))
    );
    return isNowBookmarked;
  } catch (e) {
    console.error('Failed to toggle CA bookmark:', e);
    return false;
  }
}

/**
 * Calculates student's Current Affairs practice analytics.
 */
export function getCAStudentAnalytics(userId: string) {
  const history = getCAQuizHistory(userId);
  const bookmarked = getBookmarkedCAIds(userId);

  const totalQuizzes = history.length;
  let totalAttempted = 0;
  let totalCorrect = 0;

  history.forEach((h) => {
    totalAttempted += h.attemptedCount;
    totalCorrect += h.correctCount;
  });

  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : null;

  return {
    totalQuizzes,
    totalAttempted,
    totalCorrect,
    overallAccuracy,
    bookmarkedCount: bookmarked.length,
    latestAttempt: history[0] || null,
  };
}
