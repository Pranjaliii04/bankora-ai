/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ActiveTestSession,
  PracticeAttempt,
  PracticeSubject,
  SectionalTestAttempt,
} from '../types/practice.ts';

const STORAGE_PREFIX = 'bankora_';

export function getPracticeHistory(
  subject: PracticeSubject,
  userId: string = 'guest'
): PracticeAttempt[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = `${STORAGE_PREFIX}${subject}_practice_history_${userId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    console.error(`Failed to read ${subject} practice history from localStorage:`, err);
    return [];
  }
}

export function savePracticeAttempt(
  data: Omit<PracticeAttempt, 'id' | 'completedAt'>
): PracticeAttempt {
  const attempt: PracticeAttempt = {
    ...data,
    id: `attempt_${data.subject}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    completedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const key = `${STORAGE_PREFIX}${data.subject}_practice_history_${data.userId}`;
      const current = getPracticeHistory(data.subject, data.userId);
      const updated = [attempt, ...current].slice(0, 50); // Keep latest 50 attempts
      localStorage.setItem(key, JSON.stringify(updated));
    } catch (err) {
      console.error(`Failed to save ${data.subject} practice attempt to localStorage:`, err);
    }
  }

  return attempt;
}

export function getAllPracticeHistory(userId: string = 'guest'): PracticeAttempt[] {
  const quant = getPracticeHistory('quant', userId);
  const reasoning = getPracticeHistory('reasoning', userId);
  const english = getPracticeHistory('english', userId);

  return [...quant, ...reasoning, ...english].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
}

// ==========================================
// SECTIONAL TEST STORAGE & ACTIVE SESSIONS
// ==========================================

export function getSectionalTestHistory(userId: string = 'guest'): SectionalTestAttempt[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = `${STORAGE_PREFIX}sectional_test_history_${userId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    console.error('Failed to read sectional test history from localStorage:', err);
    return [];
  }
}

export function saveSectionalTestAttempt(
  data: Omit<SectionalTestAttempt, 'id' | 'completedAt'>
): SectionalTestAttempt {
  const attempt: SectionalTestAttempt = {
    ...data,
    id: `sec_test_${data.subject}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    completedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      // 1. Save to dedicated sectional test history
      const key = `${STORAGE_PREFIX}sectional_test_history_${data.userId}`;
      const current = getSectionalTestHistory(data.userId);
      const updated = [attempt, ...current].slice(0, 50);
      localStorage.setItem(key, JSON.stringify(updated));

      // 2. Also register in subject practice history so dashboard and subject stats stay unified
      if (data.subject !== 'composite') {
        savePracticeAttempt({
          userId: data.userId,
          subject: data.subject,
          topicId: `sec_${data.stage}`,
          topicName: `${data.testTitle}`,
          difficulty: data.stage === 'mains' ? 'Difficult' : 'Moderate',
          totalQuestions: data.totalQuestions,
          correctCount: data.correctCount,
          incorrectCount: data.incorrectCount,
          unansweredCount: data.unansweredCount,
          accuracyPercentage: data.accuracyPercentage,
          durationSeconds: data.timeTakenSeconds,
          testType: 'sectional',
          stage: data.stage,
          score: data.score,
          maxScore: data.maxScore,
        });
      }

      // Clear any active session once saved
      clearActiveTestSession(data.userId);
    } catch (err) {
      console.error('Failed to save sectional test attempt to localStorage:', err);
    }
  }

  return attempt;
}

export function getActiveTestSession(userId: string = 'guest'): ActiveTestSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = `${STORAGE_PREFIX}active_test_session_${userId}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const session = JSON.parse(raw) as ActiveTestSession;
    if (session && session.testId && session.expiresAtTimestamp) {
      return session;
    }
    return null;
  } catch (err) {
    console.error('Failed to retrieve active test session from localStorage:', err);
    return null;
  }
}

export function saveActiveTestSession(
  session: ActiveTestSession,
  userId: string = 'guest'
): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${STORAGE_PREFIX}active_test_session_${userId}`;
    localStorage.setItem(key, JSON.stringify(session));
  } catch (err) {
    console.error('Failed to save active test session to localStorage:', err);
  }
}

export function clearActiveTestSession(userId: string = 'guest'): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${STORAGE_PREFIX}active_test_session_${userId}`;
    localStorage.removeItem(key);
  } catch (err) {
    console.error('Failed to clear active test session from localStorage:', err);
  }
}
