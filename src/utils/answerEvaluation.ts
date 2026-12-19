/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeQuestion } from '../types/practice.ts';

export type MarkingStatus = 'correct' | 'incorrect' | 'skipped' | 'unverified';

export interface AnswerEvaluationResult {
  questionId: string;
  isAnswered: boolean;
  selectedOptionIndex: number | null;
  selectedOptionText: string | null;
  correctOptionIndex: number;
  correctOptionText: string;
  isCorrect: boolean;
  isVerified: boolean;
  verificationMessage?: string;
  scoreDelta: number; // e.g. +1.0 for correct, -0.25 for incorrect, 0 for skipped/unverified
  markingStatus: MarkingStatus;
}

export interface QuestionIntegrityResult {
  isVerified: boolean;
  reason?: string;
}

export interface AnswerKeyReport {
  id: string;
  questionId: string;
  questionText: string;
  topicName?: string;
  selectedAnswer: string;
  correctAnswerExpected: string;
  reason: string;
  studentComment?: string;
  userId: string;
  reportedAt: string;
  status: 'Pending Review' | 'Verified' | 'Dismissed';
}

/**
 * Validates question data integrity.
 * Checks for missing options, invalid answer indexes, missing explanation, and duplicate options.
 */
export function validateQuestionIntegrity(
  question: Partial<PracticeQuestion> | null | undefined
): QuestionIntegrityResult {
  if (!question) {
    return { isVerified: false, reason: 'Question record is null or undefined.' };
  }

  if (!question.id) {
    return { isVerified: false, reason: 'Question has no unique identifier.' };
  }

  if (!Array.isArray(question.options) || question.options.length < 2) {
    return {
      isVerified: false,
      reason: 'Question options are missing or contain fewer than 2 choices.',
    };
  }

  if (
    typeof question.correctOptionIndex !== 'number' ||
    !Number.isInteger(question.correctOptionIndex) ||
    question.correctOptionIndex < 0 ||
    question.correctOptionIndex >= question.options.length
  ) {
    return {
      isVerified: false,
      reason: `Correct answer index (${question.correctOptionIndex}) is missing or out of bounds (options count: ${question.options.length}).`,
    };
  }

  const correctText = question.options[question.correctOptionIndex];
  if (!correctText || typeof correctText !== 'string' || correctText.trim() === '') {
    return {
      isVerified: false,
      reason: 'Correct option text is empty or corrupt.',
    };
  }

  // Check for duplicate options that would confuse candidate selection
  const uniqueNormalized = new Set(
    question.options.map((opt) => normalizeAnswerText(opt))
  );
  if (uniqueNormalized.size !== question.options.length) {
    return {
      isVerified: false,
      reason: 'Question contains duplicate answer options.',
    };
  }

  return { isVerified: true };
}

/**
 * Normalizes answer text for safe and accurate comparisons without false negatives.
 * Handles:
 * - Trimming whitespace and multiple continuous spaces
 * - Common currency symbols (e.g. "₹1,500" vs "1500")
 * - Thousands comma separators (e.g. "1,500" vs "1500")
 * - Case-insensitivity
 * - Does NOT treat different numerical values as equivalent (e.g. "50" !== "50.5")
 */
export function normalizeAnswerText(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return '';

  let str = String(raw).trim().toLowerCase();

  // Collapse multiple whitespace characters into a single space
  str = str.replace(/\s+/g, ' ');

  // Strip harmless Indian Rupee symbols and currency prefixes: ₹, rs., inr
  str = str.replace(/^(?:₹|rs\.?|inr)\s*/i, '');

  // Remove commas in numbers (e.g. "1,500" -> "1500", "12,000" -> "12000")
  str = str.replace(/(\d),(\d)/g, '$1$2');

  // Strip trailing decimal zeros if exact integer (e.g. "50.0" -> "50", but "50.5" stays "50.5")
  if (/^\d+\.0+$/.test(str)) {
    str = str.replace(/\.0+$/, '');
  }

  return str.trim();
}

/**
 * The single authoritative answer evaluation function used across all test and practice modes.
 * Compares selected answer against authoritative correct answer data.
 * Safely handles numeric indexes, string representations, option order, and unverified questions.
 */
export function evaluateStudentAnswer(params: {
  question: PracticeQuestion;
  selectedAnswer: number | string | null | undefined;
  originalOptions?: string[]; // If options were presented in a shuffled order
  markingScheme?: {
    correctMark: number;
    negativeMark: number;
  };
}): AnswerEvaluationResult {
  const { question, selectedAnswer, originalOptions, markingScheme } = params;

  const correctMark = markingScheme?.correctMark ?? 1.0;
  const negativeMark = markingScheme?.negativeMark ?? 0.25;

  // 1. Audit Question Data Integrity
  const integrity = validateQuestionIntegrity(question);
  if (!integrity.isVerified) {
    return {
      questionId: question.id || 'unknown',
      isAnswered: selectedAnswer !== null && selectedAnswer !== undefined,
      selectedOptionIndex: typeof selectedAnswer === 'number' ? selectedAnswer : null,
      selectedOptionText:
        typeof selectedAnswer === 'number' && question.options?.[selectedAnswer]
          ? question.options[selectedAnswer]
          : typeof selectedAnswer === 'string'
          ? selectedAnswer
          : null,
      correctOptionIndex: question.correctOptionIndex ?? -1,
      correctOptionText: question.options?.[question.correctOptionIndex] || 'Under Review',
      isCorrect: false,
      isVerified: false,
      verificationMessage: `Answer key is under review: ${integrity.reason}. This question is excluded from score calculation.`,
      scoreDelta: 0,
      markingStatus: 'unverified',
    };
  }

  const authoritativeCorrectText = question.options[question.correctOptionIndex];
  const normalizedCorrectText = normalizeAnswerText(authoritativeCorrectText);

  // 2. Unanswered / Skipped Handling
  if (selectedAnswer === null || selectedAnswer === undefined || selectedAnswer === '') {
    return {
      questionId: question.id,
      isAnswered: false,
      selectedOptionIndex: null,
      selectedOptionText: null,
      correctOptionIndex: question.correctOptionIndex,
      correctOptionText: authoritativeCorrectText,
      isCorrect: false,
      isVerified: true,
      scoreDelta: 0,
      markingStatus: 'skipped',
    };
  }

  // 3. Evaluated Response
  let isCorrect = false;
  let resolvedSelectedIndex: number | null = null;
  let resolvedSelectedText: string | null = null;

  if (typeof selectedAnswer === 'number') {
    resolvedSelectedIndex = selectedAnswer;

    // Check if options were shuffled
    if (originalOptions && Array.isArray(originalOptions) && originalOptions[selectedAnswer] !== undefined) {
      resolvedSelectedText = originalOptions[selectedAnswer];
      // Compare by normalized text of the option the user actually selected
      isCorrect = normalizeAnswerText(resolvedSelectedText) === normalizedCorrectText;
    } else {
      resolvedSelectedText = question.options[selectedAnswer] || null;
      // Direct index comparison
      if (selectedAnswer === question.correctOptionIndex) {
        isCorrect = true;
      } else if (resolvedSelectedText) {
        // Fallback normalized text comparison in case of minor index representation shifts
        isCorrect = normalizeAnswerText(resolvedSelectedText) === normalizedCorrectText;
      }
    }
  } else if (typeof selectedAnswer === 'string') {
    resolvedSelectedText = selectedAnswer.trim();
    const normalizedSelected = normalizeAnswerText(selectedAnswer);

    // Check if string matches single letter option key: 'A', 'B', 'C', 'D'
    const singleLetterMatch = /^[A-Da-d]$/.test(resolvedSelectedText);
    if (singleLetterMatch) {
      const letterIndex = resolvedSelectedText.toUpperCase().charCodeAt(0) - 65;
      resolvedSelectedIndex = letterIndex;
      isCorrect = letterIndex === question.correctOptionIndex;
    } else {
      // Find matching option index by text
      const matchingIndex = question.options.findIndex(
        (opt) => normalizeAnswerText(opt) === normalizedSelected
      );
      if (matchingIndex !== -1) {
        resolvedSelectedIndex = matchingIndex;
      }
      isCorrect = normalizedSelected === normalizedCorrectText;
    }
  }

  const scoreDelta = isCorrect ? correctMark : -negativeMark;
  const markingStatus: MarkingStatus = isCorrect ? 'correct' : 'incorrect';

  return {
    questionId: question.id,
    isAnswered: true,
    selectedOptionIndex: resolvedSelectedIndex,
    selectedOptionText: resolvedSelectedText,
    correctOptionIndex: question.correctOptionIndex,
    correctOptionText: authoritativeCorrectText,
    isCorrect,
    isVerified: true,
    scoreDelta,
    markingStatus,
  };
}

/**
 * Shuffles options for a question while preserving stable correct-answer association.
 * Always maintains exact value mapping so the student's selected choice is evaluated correctly.
 */
export function shuffleQuestionOptions(question: PracticeQuestion): {
  shuffledQuestion: PracticeQuestion;
  newOptions: string[];
} {
  const originalCorrectText = question.options[question.correctOptionIndex];

  // Create indexed list of options
  const indexedOptions = question.options.map((opt, idx) => ({ opt, idx }));

  // Fisher-Yates shuffle
  for (let i = indexedOptions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexedOptions[i], indexedOptions[j]] = [indexedOptions[j], indexedOptions[i]];
  }

  const newOptions = indexedOptions.map((item) => item.opt);
  const newCorrectIndex = newOptions.findIndex(
    (opt) => normalizeAnswerText(opt) === normalizeAnswerText(originalCorrectText)
  );

  const shuffledQuestion: PracticeQuestion = {
    ...question,
    options: newOptions,
    correctOptionIndex: newCorrectIndex !== -1 ? newCorrectIndex : question.correctOptionIndex,
  };

  return { shuffledQuestion, newOptions };
}

// ==========================================
// ANSWER KEY REPORTING UTILITIES
// ==========================================
const REPORT_STORAGE_KEY = 'bankora_answer_key_reports';

export function submitAnswerKeyReport(reportData: {
  questionId: string;
  questionText: string;
  topicName?: string;
  selectedAnswer: string;
  correctAnswerExpected: string;
  reason: string;
  studentComment?: string;
  userId: string;
}): AnswerKeyReport {
  const newReport: AnswerKeyReport = {
    id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    ...reportData,
    reportedAt: new Date().toISOString(),
    status: 'Pending Review',
  };

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(REPORT_STORAGE_KEY);
      const existing: AnswerKeyReport[] = raw ? JSON.parse(raw) : [];
      // Prevent exact duplicate reports within 5 minutes
      const isDuplicate = existing.some(
        (r) =>
          r.questionId === newReport.questionId &&
          r.userId === newReport.userId &&
          Date.now() - new Date(r.reportedAt).getTime() < 300000
      );
      if (!isDuplicate) {
        const updated = [newReport, ...existing].slice(0, 50);
        localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.error('Failed to save answer key report:', e);
    }
  }

  return newReport;
}

export function getAnswerKeyReports(userId?: string): AnswerKeyReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REPORT_STORAGE_KEY);
    if (!raw) return [];
    const list: AnswerKeyReport[] = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return userId ? list.filter((r) => r.userId === userId) : list;
  } catch {
    return [];
  }
}
