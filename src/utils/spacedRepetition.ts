/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Flashcard,
  FlashcardRating,
  FlashcardSubject,
  ReviewAttempt,
  SpacedRepetitionStats,
  StudentCardProgress,
} from '../types/revision.ts';
import { VERIFIED_FLASHCARDS_DATA } from '../data/verifiedFlashcardsData.ts';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Configurable review intervals in days:
// Difficult: +1 day
// Good: +3 days
// Easy: +7 days
export const INTERVAL_DAYS: Record<FlashcardRating, number> = {
  Difficult: 1,
  Good: 3,
  Easy: 7,
};

function getProgressStorageKey(userId: string): string {
  return `bankora_flashcard_progress_${userId || 'guest'}`;
}

function getCustomCardsStorageKey(userId: string): string {
  return `bankora_custom_flashcards_${userId || 'guest'}`;
}

function getStreakDatesStorageKey(userId: string): string {
  return `bankora_revision_dates_${userId || 'guest'}`;
}

/**
 * Retrieves custom flashcards created by or generated for this user.
 */
export function getCustomFlashcards(userId: string): Flashcard[] {
  try {
    const raw = localStorage.getItem(getCustomCardsStorageKey(userId));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load custom flashcards:', e);
    return [];
  }
}

/**
 * Saves a new custom or AI-generated flashcard to localStorage.
 */
export function saveCustomFlashcard(card: Flashcard, userId: string): void {
  try {
    const existing = getCustomFlashcards(userId);
    const updated = [card, ...existing.filter((c) => c.id !== card.id)];
    localStorage.setItem(getCustomCardsStorageKey(userId), JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save custom flashcard:', e);
  }
}

/**
 * Returns all flashcards available for the student (verified catalogue + user custom).
 */
export function getAllAvailableFlashcards(userId: string): Flashcard[] {
  const custom = getCustomFlashcards(userId);
  return [...custom, ...VERIFIED_FLASHCARDS_DATA];
}

/**
 * Retrieves student review progress records for all cards.
 */
export function getStudentCardProgressMap(
  userId: string
): Record<string, StudentCardProgress> {
  try {
    const raw = localStorage.getItem(getProgressStorageKey(userId));
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load card progress:', e);
    return {};
  }
}

/**
 * Records a flashcard review rating and updates spaced repetition schedule & mastery status.
 *
 * Mastery Criterion:
 * A card is marked mastered ONLY when rated 'Good' or 'Easy' at least 2 consecutive reviews.
 * If rated 'Difficult', consecutive streak resets to 0 and mastered is set to false.
 */
export function recordFlashcardReview(params: {
  cardId: string;
  rating: FlashcardRating;
  card: Flashcard;
  userId: string;
}): StudentCardProgress {
  const { cardId, rating, card, userId } = params;
  const progressMap = getStudentCardProgressMap(userId);
  const now = Date.now();

  const existing: StudentCardProgress = progressMap[cardId] || {
    cardId,
    userId,
    subject: card.subject,
    topic: card.topic,
    reviewHistory: [],
    consecutiveGoodEasy: 0,
    isMastered: false,
    lastReviewedTimestamp: null,
    nextReviewDueTimestamp: null,
    isBookmarked: false,
  };

  const intervalDays = INTERVAL_DAYS[rating] || 1;
  const nextDue = now + intervalDays * MS_PER_DAY;

  let consecutive = existing.consecutiveGoodEasy;
  let mastered = existing.isMastered;

  if (rating === 'Difficult') {
    consecutive = 0;
    mastered = false; // Relapsed, needs rebuilding
  } else {
    consecutive += 1;
    if (consecutive >= 2) {
      mastered = true; // Meets mastery threshold
    }
  }

  const newAttempt: ReviewAttempt = {
    timestamp: now,
    rating,
    scheduledIntervalDays: intervalDays,
  };

  const updated: StudentCardProgress = {
    ...existing,
    reviewHistory: [...existing.reviewHistory, newAttempt],
    consecutiveGoodEasy: consecutive,
    isMastered: mastered,
    lastReviewedTimestamp: now,
    nextReviewDueTimestamp: nextDue,
  };

  progressMap[cardId] = updated;

  try {
    localStorage.setItem(getProgressStorageKey(userId), JSON.stringify(progressMap));
  } catch (e) {
    console.error('Failed to save flashcard review progress:', e);
  }

  // Update revision streak
  recordRevisionDate(userId);

  return updated;
}

/**
 * Toggles bookmark / star on a flashcard for quick later review.
 */
export function toggleCardBookmark(
  cardId: string,
  card: Flashcard,
  userId: string
): boolean {
  const progressMap = getStudentCardProgressMap(userId);
  const existing = progressMap[cardId] || {
    cardId,
    userId,
    subject: card.subject,
    topic: card.topic,
    reviewHistory: [],
    consecutiveGoodEasy: 0,
    isMastered: false,
    lastReviewedTimestamp: null,
    nextReviewDueTimestamp: null,
    isBookmarked: false,
  };

  const newStatus = !existing.isBookmarked;
  progressMap[cardId] = {
    ...existing,
    isBookmarked: newStatus,
  };

  try {
    localStorage.setItem(getProgressStorageKey(userId), JSON.stringify(progressMap));
  } catch (e) {
    console.error('Failed to toggle bookmark:', e);
  }

  return newStatus;
}

/**
 * Records the current date string (YYYY-MM-DD) for revision streak tracking.
 */
function recordRevisionDate(userId: string): void {
  try {
    const today = new Date().toISOString().split('T')[0];
    const key = getStreakDatesStorageKey(userId);
    const raw = localStorage.getItem(key);
    const set: Set<string> = raw ? new Set(JSON.parse(raw)) : new Set();
    set.add(today);
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.error('Failed to record revision date:', e);
  }
}

/**
 * Calculates current consecutive revision streak in days.
 */
export function calculateRevisionStreak(userId: string): number {
  try {
    const key = getStreakDatesStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const dates: string[] = JSON.parse(raw);
    if (!dates || dates.length === 0) return 0;

    const dateSet = new Set(dates);
    let streak = 0;
    const cursor = new Date();

    // Check if reviewed today or yesterday to maintain active streak
    const todayStr = cursor.toISOString().split('T')[0];
    cursor.setDate(cursor.getDate() - 1);
    const yesterdayStr = cursor.toISOString().split('T')[0];

    let startFromYesterday = false;
    if (dateSet.has(todayStr)) {
      streak = 1;
    } else if (dateSet.has(yesterdayStr)) {
      streak = 1;
      startFromYesterday = true;
    } else {
      return 0; // Streak broken
    }

    const checkDate = new Date();
    if (startFromYesterday) {
      checkDate.setDate(checkDate.getDate() - 2);
    } else {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (dateSet.has(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  } catch (e) {
    return 0;
  }
}

/**
 * Calculates high-level Spaced Repetition statistics for the student.
 */
export function getSpacedRepetitionStats(
  userId: string,
  subjectFilter?: FlashcardSubject | 'All'
): SpacedRepetitionStats {
  const allCards = getAllAvailableFlashcards(userId);
  const progressMap = getStudentCardProgressMap(userId);
  const now = Date.now();
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const endOfToday = new Date().setHours(23, 59, 59, 999);

  let cardsDueToday = 0;
  let cardsOverdue = 0;
  let upcomingReviews = 0;
  let cardsMastered = 0;
  let totalCardsReviewed = 0;
  let difficultCardsCount = 0;

  allCards.forEach((card) => {
    if (subjectFilter && subjectFilter !== 'All' && card.subject !== subjectFilter) {
      return;
    }

    const prog = progressMap[card.id];
    if (!prog || prog.reviewHistory.length === 0) {
      // Unreviewed card: considered due for initial diagnostic review
      cardsDueToday++;
      return;
    }

    totalCardsReviewed++;

    if (prog.isMastered) {
      cardsMastered++;
    }

    // Check last review rating
    const lastAttempt = prog.reviewHistory[prog.reviewHistory.length - 1];
    if (lastAttempt && lastAttempt.rating === 'Difficult') {
      difficultCardsCount++;
    }

    if (!prog.nextReviewDueTimestamp) {
      cardsDueToday++;
    } else if (prog.nextReviewDueTimestamp < startOfToday) {
      cardsOverdue++;
    } else if (prog.nextReviewDueTimestamp <= endOfToday) {
      cardsDueToday++;
    } else {
      upcomingReviews++;
    }
  });

  return {
    cardsDueToday,
    cardsOverdue,
    upcomingReviews,
    cardsMastered,
    totalCardsReviewed,
    revisionStreakDays: calculateRevisionStreak(userId),
    difficultCardsCount,
  };
}

/**
 * Generates the "Revise Today" queue prioritized by:
 * 1. Overdue cards (missed reviews)
 * 2. Cards due today
 * 3. Cards previously rated 'Difficult'
 * 4. Cards not yet reviewed
 * 5. Bookmarked cards
 *
 * Sized appropriately for the student's available duration (e.g., ~1 card per 45-60 seconds).
 */
export function generateReviseTodayQueue(params: {
  userId: string;
  durationMinutes: number; // e.g. 10, 15, 20, 30
  subject?: FlashcardSubject | 'All';
}): Flashcard[] {
  const { userId, durationMinutes, subject = 'All' } = params;
  const allCards = getAllAvailableFlashcards(userId).filter(
    (c) => subject === 'All' || c.subject === subject
  );
  const progressMap = getStudentCardProgressMap(userId);
  const now = Date.now();
  const endOfToday = new Date().setHours(23, 59, 59, 999);

  // Maximum cards for the session (approx 1 card per minute with buffer)
  const maxCards = Math.max(5, Math.min(60, durationMinutes));

  const overdueList: Flashcard[] = [];
  const dueTodayList: Flashcard[] = [];
  const difficultList: Flashcard[] = [];
  const unreviewedList: Flashcard[] = [];
  const upcomingList: Flashcard[] = [];

  allCards.forEach((c) => {
    const prog = progressMap[c.id];
    if (!prog || prog.reviewHistory.length === 0) {
      unreviewedList.push(c);
      return;
    }

    const lastAttempt = prog.reviewHistory[prog.reviewHistory.length - 1];
    const isDifficult = lastAttempt && lastAttempt.rating === 'Difficult';

    if (prog.nextReviewDueTimestamp && prog.nextReviewDueTimestamp < Date.now() - MS_PER_DAY) {
      overdueList.push(c);
    } else if (prog.nextReviewDueTimestamp && prog.nextReviewDueTimestamp <= endOfToday) {
      dueTodayList.push(c);
    } else if (isDifficult && !prog.isMastered) {
      difficultList.push(c);
    } else {
      upcomingList.push(c);
    }
  });

  const queue: Flashcard[] = [];
  const addedIds = new Set<string>();

  const add = (card: Flashcard) => {
    if (queue.length < maxCards && !addedIds.has(card.id)) {
      queue.push(card);
      addedIds.add(card.id);
    }
  };

  // 1. Overdue first
  overdueList.forEach(add);
  // 2. Due today
  dueTodayList.forEach(add);
  // 3. Difficult
  difficultList.forEach(add);
  // 4. Unreviewed
  unreviewedList.forEach(add);
  // 5. Fill remaining from upcoming if needed
  upcomingList.forEach(add);

  return queue;
}
