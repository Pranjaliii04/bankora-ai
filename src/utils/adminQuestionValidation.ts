/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AdminQuestion, QuestionValidationResult } from '../types/admin.ts';

const VALID_SUBJECTS = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'General Awareness',
  'Banking Awareness',
  'Computer Knowledge',
];

const VALID_DIFFICULTIES = ['Easy', 'Moderate', 'Difficult'];

export function validateAdminQuestion(
  q: Partial<AdminQuestion>
): QuestionValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Question Text
  if (!q.questionText || typeof q.questionText !== 'string' || q.questionText.trim().length < 8) {
    errors.push('Question statement must be at least 8 characters long.');
  }

  // 2. Options validation
  if (!Array.isArray(q.options) || q.options.length < 4) {
    errors.push('Question must have at least 4 answer options.');
  } else {
    // Check for empty options
    const emptyIndices = q.options
      .map((opt, i) => (typeof opt === 'string' && opt.trim() === '' ? i + 1 : -1))
      .filter((i) => i !== -1);
    if (emptyIndices.length > 0) {
      errors.push(`Options ${emptyIndices.join(', ')} cannot be blank.`);
    }

    // Check for duplicates
    const normalizedOptions = q.options.map((opt) =>
      typeof opt === 'string' ? opt.trim().toLowerCase() : ''
    );
    const uniqueOptions = new Set(normalizedOptions);
    if (uniqueOptions.size !== q.options.length) {
      errors.push('Options contain duplicate choices. Each option text must be distinct.');
    }
  }

  // 3. Correct Option Index
  if (
    typeof q.correctOptionIndex !== 'number' ||
    !Number.isInteger(q.correctOptionIndex) ||
    q.correctOptionIndex < 0 ||
    (Array.isArray(q.options) && q.correctOptionIndex >= q.options.length)
  ) {
    errors.push(
      `Correct answer index (${q.correctOptionIndex}) is out of bounds. Must be between 0 and ${(q.options?.length || 4) - 1}.`
    );
  } else if (Array.isArray(q.options) && (!q.options[q.correctOptionIndex] || q.options[q.correctOptionIndex].trim() === '')) {
    errors.push('The option designated as the correct answer is empty.');
  }

  // 4. Explanation
  if (!q.explanation || typeof q.explanation !== 'string' || q.explanation.trim().length < 10) {
    errors.push('Detailed solution explanation is required (minimum 10 characters).');
  }

  // 5. Subject
  if (!q.subject || !VALID_SUBJECTS.includes(q.subject)) {
    errors.push(
      `Subject must be one of: ${VALID_SUBJECTS.join(', ')}.`
    );
  }

  // 6. Topic
  if (!q.topic || typeof q.topic !== 'string' || q.topic.trim().length < 2) {
    errors.push('Topic name is required.');
  }

  // 7. Difficulty
  if (!q.difficulty || !VALID_DIFFICULTIES.includes(q.difficulty)) {
    errors.push('Difficulty must be Easy, Moderate, or Difficult.');
  }

  // Warnings
  if (q.questionText && q.questionText.length > 1000) {
    warnings.push('Question statement is unusually lengthy. Consider moving background context to passage context.');
  }
  if (!q.sourceReference || q.sourceReference.trim() === '') {
    warnings.push('Source reference is recommended for tracking question origin.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
