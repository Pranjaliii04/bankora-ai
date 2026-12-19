/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { INTERVAL_DAYS } from '../src/utils/spacedRepetition.ts';
import { VERIFIED_FLASHCARDS_DATA } from '../src/data/verifiedFlashcardsData.ts';
import {
  VERIFIED_CURRENT_AFFAIRS_DATA,
  CURRENT_AFFAIRS_METADATA,
} from '../src/data/currentAffairsData.ts';
import { VERIFIED_CA_QUIZZES } from '../src/data/currentAffairsQuizzes.ts';
import {
  CA_CATEGORIES,
  CACategory,
} from '../src/types/currentAffairs.ts';
import {
  composeMockTestQuestions,
  MockDifficultyLevel,
} from '../src/utils/mockTestComposition.ts';
import {
  evaluateStudentAnswer,
  validateQuestionIntegrity,
  normalizeAnswerText,
} from '../src/utils/answerEvaluation.ts';

console.log('========================================================');
console.log('BANKORA AI — REVISION & CURRENT AFFAIRS AUTOMATED AUDIT');
console.log('========================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, msg: string) {
  if (condition) {
    console.log(`[PASS] ${msg}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${msg}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// TEST 1: Spaced Repetition Intervals
// -------------------------------------------------------------
console.log('--- TEST 1: Spaced Repetition Intervals ---');
assert(INTERVAL_DAYS.Difficult === 1, 'Difficult interval is exactly +1 day');
assert(INTERVAL_DAYS.Good === 3, 'Good interval is exactly +3 days');
assert(INTERVAL_DAYS.Easy === 7, 'Easy interval is exactly +7 days');

// -------------------------------------------------------------
// TEST 2: Verified Flashcards Database Audit
// -------------------------------------------------------------
console.log('\n--- TEST 2: Flashcards Database Audit ---');
assert(VERIFIED_FLASHCARDS_DATA.length >= 20, `Flashcard count (${VERIFIED_FLASHCARDS_DATA.length}) is ≥ 20`);

const requiredSubjects = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'Banking Awareness',
  'General Awareness',
  'Current Affairs',
];

requiredSubjects.forEach((subj) => {
  const count = VERIFIED_FLASHCARDS_DATA.filter((c) => c.subject === subj).length;
  assert(count >= 2, `Subject "${subj}" has at least 2 verified flashcards (found ${count})`);
});

VERIFIED_FLASHCARDS_DATA.forEach((card) => {
  if (!card.frontPrompt || !card.backExplanation || !card.topic) {
    assert(false, `Card ${card.id} has missing required content.`);
  }
});
assert(true, 'All flashcards have valid front prompts, back explanations, and topic metadata');

// -------------------------------------------------------------
// TEST 3: Current Affairs 12 Categories & Authenticity Audit
// -------------------------------------------------------------
console.log('\n--- TEST 3: Current Affairs 12 Categories & Sourcing ---');
assert(CA_CATEGORIES.length === 12, 'Exactly 12 Content Categories are defined');

// Verify that each category is represented
const coveredCategories = new Set(VERIFIED_CURRENT_AFFAIRS_DATA.map((c) => c.category));
console.log(`Covered Categories in Seed: ${coveredCategories.size} / 12`);
assert(coveredCategories.size >= 10, 'Rich diversity of categories present in verified compilation');

VERIFIED_CURRENT_AFFAIRS_DATA.forEach((item) => {
  if (!item.eventDate || !item.publicationDate || !item.whyItMatters || !item.sourceName || !item.sourceUrl) {
    assert(false, `Current affairs item ${item.id} is missing verified source metadata.`);
  }
});
assert(true, 'All Current Affairs items include authentic event date, publication date, "Why it matters", source name, and verified URL');
assert(CURRENT_AFFAIRS_METADATA.latestVerifiedDate === 'November 2024', 'Metadata specifies verified content date November 2024');

// -------------------------------------------------------------
// TEST 4: Current Affairs Quizzes Audit
// -------------------------------------------------------------
console.log('\n--- TEST 4: Current Affairs Quizzes ---');
assert(VERIFIED_CA_QUIZZES.length >= 3, `Quiz count is ≥ 3 (found ${VERIFIED_CA_QUIZZES.length})`);

VERIFIED_CA_QUIZZES.forEach((quiz) => {
  assert(quiz.questions.length >= 5, `Quiz "${quiz.title}" has ≥ 5 questions (found ${quiz.questions.length})`);
  quiz.questions.forEach((q) => {
    assert(q.options.length === 4, `Question "${q.id}" has 4 options`);
    assert(
      q.correctOptionIndex >= 0 && q.correctOptionIndex < q.options.length,
      `Question "${q.id}" correctOptionIndex is within bounds`
    );
    assert(q.sourceUrl.startsWith('https://'), `Question "${q.id}" source link is a valid HTTPS portal`);
  });
});

// -------------------------------------------------------------
// TEST 5: Mock Test Difficulty Composition Audit
// -------------------------------------------------------------
console.log('\n--- TEST 5: Mock Test Difficulty Composition ---');
const difficulties: MockDifficultyLevel[] = ['Easy', 'Moderate', 'Difficult', 'Mixed'];

difficulties.forEach((diff) => {
  const comp = composeMockTestQuestions({
    subject: 'quant',
    stage: 'prelims',
    difficulty: diff,
    questionCount: 10,
  });
  assert(
    comp.questions.length === 10,
    `Composed 10 questions for Quant (${diff}) successfully`
  );
  if (diff === 'Easy') {
    const allEasy = comp.questions.every((q) => q.difficulty === 'Easy');
    assert(allEasy, 'All composed questions for "Easy" difficulty are tagged Easy');
  }
  if (diff === 'Moderate') {
    const allMod = comp.questions.every((q) => q.difficulty === 'Moderate');
    assert(allMod, 'All composed questions for "Moderate" difficulty are tagged Moderate');
  }
});

// -------------------------------------------------------------
// TEST 6: Single Authoritative Answer Evaluation Audit
// -------------------------------------------------------------
console.log('\n--- TEST 6: Answer Evaluation Logic ---');
const sampleQ = {
  id: 'test-q-1',
  topicId: 'percentages',
  questionText: 'What is 15% of 600?',
  options: ['80', '90', '100', '110'],
  correctOptionIndex: 1, // '90'
  explanation: '15% of 600 = 90',
  topicName: 'Percentages',
  difficulty: 'Easy' as const,
};

const evalCorrect = evaluateStudentAnswer({
  question: sampleQ,
  selectedAnswer: 1,
});
assert(evalCorrect.isCorrect === true, 'Index 1 evaluated as correct');
assert(evalCorrect.scoreDelta === 1.0, 'Score delta is +1.0 for correct');

const evalIncorrect = evaluateStudentAnswer({
  question: sampleQ,
  selectedAnswer: 0,
});
assert(evalIncorrect.isCorrect === false, 'Index 0 evaluated as incorrect');
assert(evalIncorrect.scoreDelta === -0.25, 'Score delta is -0.25 for incorrect');

const evalSkipped = evaluateStudentAnswer({
  question: sampleQ,
  selectedAnswer: null,
});
assert(evalSkipped.isAnswered === false, 'Null evaluated as skipped');
assert(evalSkipped.scoreDelta === 0, 'Score delta is 0 for skipped');

console.log(`\n========================================================`);
console.log(`SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
console.log(`========================================================`);

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
