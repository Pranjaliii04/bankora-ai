/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ExamStage,
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSubject,
  SectionalTestConfig,
} from '../types/practice.ts';
import { QUANT_QUESTIONS_POOL } from './quantQuestions.ts';
import { REASONING_QUESTIONS_POOL } from './reasoningQuestions.ts';
import { ENGLISH_QUESTIONS_POOL } from './englishQuestions.ts';

export const SECTIONAL_TEST_CONFIGS: SectionalTestConfig[] = [
  // 1. Quantitative Aptitude - Prelims
  {
    id: 'sec-quant-prelims',
    title: 'Quantitative Aptitude Prelims Practice Drill',
    subject: 'quant',
    stage: 'prelims',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 15,
    availableDurationsMinutes: [10, 15, 20],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'High-frequency Prelims practice drill covering Simplification, Number Series, Quadratic Equations, Percentage, and Arithmetic.',
    instructions: [
      'This is a practice test calibrated for speed and computational accuracy under timed conditions.',
      'Total Questions: 10 sample practice questions (customizable).',
      'Time Limit: 10 minutes (timer submits automatically upon expiry).',
      'Marking Scheme: +1.00 for each correct answer; -0.25 penalty for each incorrect answer; 0 for unattempted questions.',
      'You can freely navigate between questions, change your selected answers, or clear responses at any time before submission.',
      'Mark for Review can be used to flag questions for a final check prior to submitting.',
      'Refreshing or reloading the page preserves your remaining time and progress.',
    ],
  },

  // 2. Quantitative Aptitude - Mains
  {
    id: 'sec-quant-mains',
    title: 'Quantitative Aptitude Mains Practice Drill',
    subject: 'quant',
    stage: 'mains',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 18,
    availableDurationsMinutes: [12, 18, 25],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'Analytical Mains practice drill focusing on Data Interpretation caselets, Compound Interest, and advanced arithmetic problem solving.',
    instructions: [
      'This practice drill emphasizes multi-step analytical reasoning and data interpretation.',
      'Total Questions: 8 sample practice questions.',
      'Time Limit: 12 minutes with persistent countdown.',
      'Marking Scheme: +1.00 for correct answer; -0.25 penalty for wrong answer.',
      'Full step-by-step verified mathematical solutions are provided upon test submission.',
      'Automatic submission occurs when the countdown expires without penalty loss of answered questions.',
    ],
  },

  // 3. Reasoning Ability - Prelims
  {
    id: 'sec-reasoning-prelims',
    title: 'Reasoning Ability Prelims Practice Drill',
    subject: 'reasoning',
    stage: 'prelims',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 15,
    availableDurationsMinutes: [10, 15, 20],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'Speed and logical accuracy drill covering Syllogisms, Inequalities, Coding-Decoding, Direction vectors, and Order Ranking.',
    instructions: [
      'Calibrated for rapid deduction and pattern recognition under time constraints.',
      'Total Questions: 10 sample practice questions.',
      'Time Limit: 10 minutes (accurate countdown timer).',
      'Marking Scheme: +1.00 for each correct answer; -0.25 penalty for each incorrect response.',
      'Use the numbered question palette to monitor answered, unanswered, and reviewed items.',
      'You can modify your answer choices at any point before clicking Submit.',
    ],
  },

  // 4. Reasoning Ability - Mains
  {
    id: 'sec-reasoning-mains',
    title: 'Reasoning Ability Mains Practice Drill',
    subject: 'reasoning',
    stage: 'mains',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 18,
    availableDurationsMinutes: [12, 18, 25],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'In-depth practice drill for floor and box puzzles, circular seating arrangements, and logical deductions.',
    instructions: [
      'Focuses on complex multi-variable conditions and spatial deduction.',
      'Arrangement constraints remain permanently visible above the question statement.',
      'Total Questions: 8 sample practice questions.',
      'Time Limit: 12 minutes countdown.',
      'Marking Scheme: +1.00 for correct answer; -0.25 penalty for incorrect response.',
    ],
  },

  // 5. English Language - Prelims
  {
    id: 'sec-english-prelims',
    title: 'English Language Prelims Practice Drill',
    subject: 'english',
    stage: 'prelims',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 15,
    availableDurationsMinutes: [10, 15, 20],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'Verbal accuracy practice drill covering Error Detection, Sentence Improvement, Cloze Test, and Vocabulary in Context.',
    instructions: [
      'Calibrated for swift grammatical spotting and vocabulary precision.',
      'Total Questions: 10 sample practice questions.',
      'Time Limit: 10 minutes with auto-submission upon expiry.',
      'Marking Scheme: +1.00 for correct answer; -0.25 penalty for incorrect response.',
      'Explanations explicitly state the underlying grammatical rule for every item.',
    ],
  },

  // 6. English Language - Mains
  {
    id: 'sec-english-mains',
    title: 'English Language Mains Practice Drill',
    subject: 'english',
    stage: 'mains',
    defaultQuestionCount: 15,
    availableQuestionCounts: [10, 15, 20],
    defaultDurationMinutes: 18,
    availableDurationsMinutes: [12, 18, 25],
    markingScheme: {
      correctMark: 1.0,
      negativeMark: 0.25,
    },
    description:
      'Advanced Reading Comprehension, coherent Para Jumbles, and nuanced vocabulary usage in banking and economy contexts.',
    instructions: [
      'Reading passages remain persistently accessible alongside each related question.',
      'Total Questions: 8 sample practice questions.',
      'Time Limit: 12 minutes with accurate countdown.',
      'Marking Scheme: +1.00 for correct answer; -0.25 penalty for incorrect answer.',
    ],
  },
];

/**
 * Curate questions for a sectional test based on subject, stage, and requested count.
 * Reuses verified questions from QUANT_QUESTIONS_POOL, REASONING_QUESTIONS_POOL, and ENGLISH_QUESTIONS_POOL.
 */
export function getQuestionsForSectionalTest(
  subject: PracticeSubject,
  stage: ExamStage,
  count: number = 10
): PracticeQuestion[] {
  let pool: PracticeQuestion[] = [];

  if (subject === 'quant') {
    // Map Quant questions to PracticeQuestion format
    pool = QUANT_QUESTIONS_POOL.map((q) => ({
      id: q.id,
      topicId: q.topicId,
      topicName: q.topicName,
      difficulty: q.difficulty as PracticeDifficulty,
      questionText: q.questionText,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation,
    }));
  } else if (subject === 'reasoning') {
    pool = [...REASONING_QUESTIONS_POOL];
  } else {
    pool = [...ENGLISH_QUESTIONS_POOL];
  }

  // Filter based on stage difficulty inclination
  if (stage === 'prelims') {
    // Prefer Easy and Moderate first, then Difficult if needed
    const easyMod = pool.filter((q) => q.difficulty === 'Easy' || q.difficulty === 'Moderate');
    const diff = pool.filter((q) => q.difficulty === 'Difficult');
    const combined = [...easyMod, ...diff];
    return combined.slice(0, count);
  } else {
    // Mains: prefer Moderate and Difficult first
    const modDiff = pool.filter((q) => q.difficulty === 'Moderate' || q.difficulty === 'Difficult');
    const easy = pool.filter((q) => q.difficulty === 'Easy');
    const combined = [...modDiff, ...easy];
    return combined.slice(0, count);
  }
}
