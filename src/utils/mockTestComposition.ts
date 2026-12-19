/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ExamStage,
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSubject,
} from '../types/practice.ts';
import { QUANT_QUESTIONS_POOL } from '../data/quantQuestions.ts';
import { REASONING_QUESTIONS_POOL } from '../data/reasoningQuestions.ts';
import { ENGLISH_QUESTIONS_POOL } from '../data/englishQuestions.ts';
import {
  EXTRA_PROGRESSIVE_ENGLISH_QUESTIONS,
  EXTRA_PROGRESSIVE_QUANT_QUESTIONS,
  EXTRA_PROGRESSIVE_REASONING_QUESTIONS,
  MEMORY_BASED_2025_PAPERS,
} from '../data/memoryBasedMockBank.ts';
import { PREVIOUS_PAPERS_DATA } from '../data/previousPapersData.ts';
import { PreviousPaperRecord } from '../types/papers.ts';

export type MockDifficultyLevel =
  | 'Progressive'
  | 'Easy'
  | 'Moderate'
  | 'Difficult'
  | 'Mixed';

export interface TestCompositionOptions {
  subject: PracticeSubject | 'all';
  stage: ExamStage;
  difficulty: MockDifficultyLevel;
  questionCount: number;
  examCode?: string;
}

export interface MockTestCompositionResult {
  questions: PracticeQuestion[];
  selectedDifficulty: MockDifficultyLevel;
  totalRequested: number;
  totalAvailable: number;
  difficultyBreakdown: {
    Easy: number;
    Moderate: number;
    Difficult: number;
  };
  isCompositionValid: boolean;
  limitationNotice?: string;
  suggestedAlternatives?: string[];
  isPracticeTest: boolean;
  sourcePaper?: PreviousPaperRecord;
}

/**
 * Returns combined question pool with section labels for a subject.
 */
function getRawSubjectPool(subject: PracticeSubject): PracticeQuestion[] {
  switch (subject) {
    case 'quant':
      return [
        ...EXTRA_PROGRESSIVE_QUANT_QUESTIONS,
        ...(QUANT_QUESTIONS_POOL as unknown as PracticeQuestion[]).map((q) => ({
          ...q,
          sectionName: q.sectionName || 'Quantitative Aptitude',
        })),
      ];
    case 'reasoning':
      return [
        ...EXTRA_PROGRESSIVE_REASONING_QUESTIONS,
        ...REASONING_QUESTIONS_POOL.map((q) => ({
          ...q,
          sectionName: q.sectionName || 'Reasoning Ability',
        })),
      ];
    case 'english':
      return [
        ...EXTRA_PROGRESSIVE_ENGLISH_QUESTIONS,
        ...ENGLISH_QUESTIONS_POOL.map((q) => ({
          ...q,
          sectionName: q.sectionName || 'English Language',
        })),
      ];
    default:
      return [];
  }
}

/**
 * Builds a progressive sequence where:
 * - First 10 questions (Q1–Q10) are strictly Easy to Moderate (first ~5 Easy, next ~5 Moderate).
 * - Questions 11 onwards (Q11+) escalate strictly to Difficult (then fallback to remaining Moderate if pool exhausted).
 */
function buildProgressiveSequence(
  pool: PracticeQuestion[],
  questionCount: number,
  seedQuestions: PracticeQuestion[] = []
): PracticeQuestion[] {
  const seen = new Set<string>();
  const dedupedPool: PracticeQuestion[] = [];

  for (const q of [...seedQuestions, ...pool]) {
    const key = q.id || q.questionText.slice(0, 60);
    if (!seen.has(key)) {
      seen.add(key);
      dedupedPool.push(q);
    }
  }

  const easyPool = dedupedPool.filter((q) => q.difficulty === 'Easy');
  const modPool = dedupedPool.filter((q) => q.difficulty === 'Moderate');
  const diffPool = dedupedPool.filter((q) => q.difficulty === 'Difficult');

  const firstTenCount = Math.min(10, questionCount);
  const selected: PracticeQuestion[] = [];
  const usedIds = new Set<string>();

  const takeFrom = (source: PracticeQuestion[], limit: number) => {
    for (const q of source) {
      if (selected.length >= limit) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  };

  // Slots 1..10: strictly Easy to Moderate (aim 5 Easy + 5 Moderate)
  const easyTarget = Math.min(Math.ceil(firstTenCount / 2), easyPool.length);
  takeFrom(easyPool, easyTarget);
  takeFrom(modPool, firstTenCount);
  if (selected.length < firstTenCount) {
    takeFrom(easyPool, firstTenCount);
  }
  if (selected.length < firstTenCount) {
    takeFrom(diffPool, firstTenCount);
  }

  // Slots 11+: strictly escalate to Difficult first
  if (selected.length < questionCount) {
    takeFrom(diffPool, questionCount);
  }
  if (selected.length < questionCount) {
    takeFrom(modPool, questionCount);
  }
  if (selected.length < questionCount) {
    takeFrom(easyPool, questionCount);
  }

  return selected;
}

/**
 * Validates and composes question sets for sectional and full-length mock tests.
 * Supports Progressive mode (Q1–Q10 Easy/Moderate → Q11+ Difficult) as default calibration.
 */
export function composeMockTestQuestions(
  options: TestCompositionOptions
): MockTestCompositionResult {
  const { subject, difficulty, questionCount } = options;

  let basePool: PracticeQuestion[] = [];

  if (subject === 'all') {
    const qPool = getRawSubjectPool('quant');
    const rPool = getRawSubjectPool('reasoning');
    const ePool = getRawSubjectPool('english');
    const maxLen = Math.max(qPool.length, rPool.length, ePool.length);
    for (let i = 0; i < maxLen; i++) {
      if (ePool[i]) basePool.push(ePool[i]);
      if (qPool[i]) basePool.push(qPool[i]);
      if (rPool[i]) basePool.push(rPool[i]);
    }
  } else {
    basePool = getRawSubjectPool(subject);
  }

  const availableEasy = basePool.filter((q) => q.difficulty === 'Easy');
  const availableMod = basePool.filter((q) => q.difficulty === 'Moderate');
  const availableDiff = basePool.filter((q) => q.difficulty === 'Difficult');

  let selectedQuestions: PracticeQuestion[] = [];
  const usedIds = new Set<string>();

  let limitationNotice: string | undefined = undefined;
  const suggestedAlternatives: string[] = [];

  if (difficulty === 'Easy') {
    for (const q of availableEasy) {
      if (selectedQuestions.length >= questionCount) break;
      if (!usedIds.has(q.id)) {
        selectedQuestions.push(q);
        usedIds.add(q.id);
      }
    }
    if (selectedQuestions.length < questionCount) {
      limitationNotice = `Requested ${questionCount} Easy questions, but ${selectedQuestions.length} verified Easy questions are available in this pool.`;
      suggestedAlternatives.push('Switch to "Progressive (Q1–10 Easy/Mod → Q11+ Hard)" for exam-calibrated pacing.');
    }
  } else if (difficulty === 'Moderate') {
    for (const q of availableMod) {
      if (selectedQuestions.length >= questionCount) break;
      if (!usedIds.has(q.id)) {
        selectedQuestions.push(q);
        usedIds.add(q.id);
      }
    }
    if (selectedQuestions.length < questionCount) {
      limitationNotice = `Requested ${questionCount} Moderate questions, but ${selectedQuestions.length} verified Moderate questions are available.`;
      suggestedAlternatives.push('Select "Progressive" to span Easy, Moderate, and Difficult items.');
    }
  } else if (difficulty === 'Difficult') {
    for (const q of availableDiff) {
      if (selectedQuestions.length >= questionCount) break;
      if (!usedIds.has(q.id)) {
        selectedQuestions.push(q);
        usedIds.add(q.id);
      }
    }
    if (selectedQuestions.length < questionCount) {
      limitationNotice = `Requested ${questionCount} Difficult questions, displaying all ${selectedQuestions.length} verified Difficult items without diluting difficulty.`;
      suggestedAlternatives.push('Select "Progressive" for Q1–Q10 warm-up and Q11+ Difficult escalation.');
    }
  } else {
    // Progressive & Mixed both guarantee Q1–Q10 Easy/Moderate followed by Q11+ Difficult
    selectedQuestions = buildProgressiveSequence(basePool, questionCount);
  }

  const breakdown = {
    Easy: selectedQuestions.filter((q) => q.difficulty === 'Easy').length,
    Moderate: selectedQuestions.filter((q) => q.difficulty === 'Moderate').length,
    Difficult: selectedQuestions.filter((q) => q.difficulty === 'Difficult').length,
  };

  return {
    questions: selectedQuestions,
    selectedDifficulty: difficulty,
    totalRequested: questionCount,
    totalAvailable: selectedQuestions.length,
    difficultyBreakdown: breakdown,
    isCompositionValid: selectedQuestions.length > 0,
    limitationNotice,
    suggestedAlternatives,
    isPracticeTest: true,
  };
}

/**
 * Composes an interactive TCS iON mock test seeded directly from a Last-Year Memory-Based Paper.
 * Enforces: First 10 questions Easy/Moderate -> Questions 11+ Difficult.
 */
export function composeMockFromMemoryPaper(
  paperId: string,
  questionCount: number = 20
): MockTestCompositionResult {
  const allPapers = [...MEMORY_BASED_2025_PAPERS, ...PREVIOUS_PAPERS_DATA];
  const paper =
    allPapers.find((p) => p.id === paperId) || MEMORY_BASED_2025_PAPERS[0];

  const seedQuestions: PracticeQuestion[] = (paper.sampleQuestions || []).map(
    (sq, idx) => ({
      id: `${paper.id}-sq-${sq.questionNumber || idx + 1}`,
      topicId: sq.topic.toLowerCase().replace(/\s+/g, '-'),
      topicName: `${sq.topic} (${paper.examName} ${paper.year})`,
      sectionName: sq.section,
      difficulty:
        sq.difficulty ||
        (sq.section.includes('Data Analysis') || sq.topic.includes('Puzzle')
          ? 'Difficult'
          : 'Moderate'),
      passageContext: sq.passageContext,
      questionText: sq.questionText,
      options: sq.options,
      correctOptionIndex: sq.correctOptionIndex,
      explanation: sq.explanation,
    })
  );

  // Determine which sections belong to this paper (e.g. RRB has no English Prelims)
  const hasEnglish = paper.sections.some((s) =>
    s.name.toLowerCase().includes('english')
  );

  const qPool = getRawSubjectPool('quant');
  const rPool = getRawSubjectPool('reasoning');
  const ePool = hasEnglish ? getRawSubjectPool('english') : [];

  const combinedPool: PracticeQuestion[] = [];
  const maxLen = Math.max(qPool.length, rPool.length, ePool.length);
  for (let i = 0; i < maxLen; i++) {
    if (ePool[i]) combinedPool.push(ePool[i]);
    if (qPool[i]) combinedPool.push(qPool[i]);
    if (rPool[i]) combinedPool.push(rPool[i]);
  }

  const ordered = buildProgressiveSequence(
    combinedPool,
    questionCount,
    seedQuestions
  );

  const breakdown = {
    Easy: ordered.filter((q) => q.difficulty === 'Easy').length,
    Moderate: ordered.filter((q) => q.difficulty === 'Moderate').length,
    Difficult: ordered.filter((q) => q.difficulty === 'Difficult').length,
  };

  return {
    questions: ordered,
    selectedDifficulty: 'Progressive',
    totalRequested: questionCount,
    totalAvailable: ordered.length,
    difficultyBreakdown: breakdown,
    isCompositionValid: ordered.length > 0,
    isPracticeTest: false,
    sourcePaper: paper,
  };
}
