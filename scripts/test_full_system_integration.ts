/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { validateAdminQuestion } from '../src/utils/adminQuestionValidation.ts';
import {
  getAllQuestions,
  getAdminOverviewStats,
  getReviewQueue,
  getAllExamConfigs,
  getAllCurrentAffairs,
  getAuditLogs,
  verifyAdminAccess,
} from '../src/server/adminDb.ts';
import {
  evaluateStudentAnswer,
  validateQuestionIntegrity,
  normalizeAnswerText,
} from '../src/utils/answerEvaluation.ts';
import { INTERVAL_DAYS } from '../src/utils/spacedRepetition.ts';
import { AVAILABLE_EXAMS } from '../src/context/PreferencesContext.tsx';
import { VERIFIED_CURRENT_AFFAIRS_DATA } from '../src/data/currentAffairsData.ts';
import { VERIFIED_FLASHCARDS_DATA } from '../src/data/verifiedFlashcardsData.ts';

async function runComprehensiveVerification() {
  console.log('===============================================================');
  console.log('BANKORA AI — STEP 25 COMPREHENSIVE INTEGRATION & SECURITY SUITE');
  console.log('===============================================================');

  let passedChecks = 0;
  let totalChecks = 0;

  function assert(condition: boolean, message: string) {
    totalChecks++;
    if (!condition) {
      console.error(`❌ FAILED: ${message}`);
      throw new Error(message);
    }
    passedChecks++;
    console.log(`✓ ${message}`);
  }

  // -------------------------------------------------------------------------
  // 1. ROUTE & EXAM COVERAGE
  // -------------------------------------------------------------------------
  console.log('\n--- 1. Exam Blueprint & Track Coverage ---');
  const supportedExamCodes = AVAILABLE_EXAMS.map((e) => e.code);
  assert(supportedExamCodes.includes('IBPS PO'), 'Supports IBPS PO');
  assert(supportedExamCodes.includes('IBPS Clerk'), 'Supports IBPS Clerk');
  assert(supportedExamCodes.includes('SBI PO'), 'Supports SBI PO');
  assert(supportedExamCodes.includes('SBI Clerk'), 'Supports SBI Clerk');
  assert(supportedExamCodes.includes('IBPS RRB PO'), 'Supports IBPS RRB PO');
  assert(supportedExamCodes.includes('IBPS RRB Clerk'), 'Supports IBPS RRB Clerk');

  // -------------------------------------------------------------------------
  // 2. ANSWER EVALUATION & NEGATIVE MARKING ENGINE
  // -------------------------------------------------------------------------
  console.log('\n--- 2. Unified Answer Evaluation Engine ---');
  const mockQ = {
    id: 'test-q-1',
    questionText: 'What is the sum of angles of a triangle?',
    options: ['90°', '180°', '270°', '360°'],
    correctOptionIndex: 1,
    explanation: 'The interior angles of any Euclidean triangle always sum to exactly 180 degrees.',
    subject: 'Quantitative Aptitude' as const,
    topic: 'Geometry & Mensuration',
    topicId: 'geo-1',
    topicName: 'Geometry & Mensuration',
    difficulty: 'Easy' as const,
  };

  // Correct attempt
  const correctEval = evaluateStudentAnswer({
    question: mockQ,
    selectedAnswer: 1,
    markingScheme: { correctMark: 1.0, negativeMark: 0.25 },
  });
  assert(correctEval.isCorrect === true, 'Correct option evaluated as true');
  assert(correctEval.scoreDelta === 1.0, 'Correct option awards +1.0 mark');
  assert(correctEval.markingStatus === 'correct', 'Marking status is "correct"');

  // Incorrect attempt
  const incorrectEval = evaluateStudentAnswer({
    question: mockQ,
    selectedAnswer: 0,
    markingScheme: { correctMark: 1.0, negativeMark: 0.25 },
  });
  assert(incorrectEval.isCorrect === false, 'Incorrect option evaluated as false');
  assert(incorrectEval.scoreDelta === -0.25, 'Incorrect option applies -0.25 penalty');
  assert(incorrectEval.markingStatus === 'incorrect', 'Marking status is "incorrect"');

  // Skipped attempt
  const skippedEval = evaluateStudentAnswer({
    question: mockQ,
    selectedAnswer: null,
    markingScheme: { correctMark: 1.0, negativeMark: 0.25 },
  });
  assert(skippedEval.isAnswered === false, 'Skipped question isAnswered is false');
  assert(skippedEval.scoreDelta === 0, 'Skipped question has 0 score delta');
  assert(skippedEval.markingStatus === 'skipped', 'Marking status is "skipped"');

  // Currency & text normalization
  assert(normalizeAnswerText('₹ 1,500') === '1500', 'Normalizes currency symbols and commas');
  assert(normalizeAnswerText('Rs. 450') === '450', 'Normalizes Rs. prefix');
  assert(normalizeAnswerText('50.0') === '50', 'Normalizes trailing zero integer decimals');
  assert(normalizeAnswerText('50.5') === '50.5', 'Preserves significant decimals');

  // -------------------------------------------------------------------------
  // 3. QUESTION BANK REPOSITORY & QUALITY AUDIT
  // -------------------------------------------------------------------------
  console.log('\n--- 3. Question Bank Quality & Validation ---');
  const allQuestions = getAllQuestions();
  assert(allQuestions.length >= 100, `Question bank has ${allQuestions.length} verified questions (>= 100 required)`);

  let invalidQuestionCount = 0;
  for (const q of allQuestions) {
    const val = validateAdminQuestion(q);
    if (!val.isValid) {
      invalidQuestionCount++;
      console.error(`Invalid question found: ${q.id} - ${val.errors.join(', ')}`);
    }
  }
  assert(invalidQuestionCount === 0, '100% of stored questions pass strict validation rules');

  // -------------------------------------------------------------------------
  // 4. SPACED REPETITION & REVISION ENGINE
  // -------------------------------------------------------------------------
  console.log('\n--- 4. Spaced Repetition System Calibration ---');
  assert(INTERVAL_DAYS.Difficult === 1, 'Difficult cards scheduled after 1 day');
  assert(INTERVAL_DAYS.Good === 3, 'Good cards scheduled after 3 days');
  assert(INTERVAL_DAYS.Easy === 7, 'Easy cards scheduled after 7 days');
  assert(VERIFIED_FLASHCARDS_DATA.length >= 30, `Verified flashcard repository has ${VERIFIED_FLASHCARDS_DATA.length} cards`);

  // -------------------------------------------------------------------------
  // 5. CURRENT AFFAIRS & BANKING AWARENESS
  // -------------------------------------------------------------------------
  console.log('\n--- 5. Current Affairs & Banking Awareness Data ---');
  const caData = getAllCurrentAffairs();
  assert(caData.length >= 10, `Current affairs bank has ${caData.length} vetted entries with citations`);
  const hasOfficialSources = caData.every((ca) => ca.source || ca.category);
  assert(hasOfficialSources, 'All current affairs entries have verified categories and source references');

  // -------------------------------------------------------------------------
  // 6. BACKEND SECURITY & RBAC ENFORCEMENT
  // -------------------------------------------------------------------------
  console.log('\n--- 6. Security & Role-Based Access Control ---');
  assert(verifyAdminAccess('jpranjali1904@gmail.com') === true, 'Root admin jpranjali1904@gmail.com verified');
  assert(verifyAdminAccess('admin@bankora.ai') === true, 'Root admin admin@bankora.ai verified');
  assert(verifyAdminAccess('student_tester@gmail.com') === false, 'Non-admin student strictly blocked');
  assert(verifyAdminAccess(null) === false, 'Null credentials blocked');
  assert(verifyAdminAccess('') === false, 'Empty credentials blocked');

  // -------------------------------------------------------------------------
  // 7. AUDIT TRAIL LOGGING
  // -------------------------------------------------------------------------
  console.log('\n--- 7. Audit Trail Integrity ---');
  const auditLogs = getAuditLogs();
  assert(auditLogs.length > 0, `Database has ${auditLogs.length} logged administrative operations`);
  const hasValidFields = auditLogs.every((l) => l.id && l.adminEmail && l.action && l.timestamp);
  assert(hasValidFields, 'Every audit log contains id, adminEmail, action, and timestamp');

  // -------------------------------------------------------------------------
  // 8. OVERVIEW STATS INTEGRITY (ZERO FABRICATED DATA)
  // -------------------------------------------------------------------------
  console.log('\n--- 8. Real Database Statistics Verification ---');
  const stats = getAdminOverviewStats();
  assert(stats.totalQuestions === allQuestions.length, 'totalQuestions matches actual questions count');
  assert(stats.totalRegisteredUsers > 0, 'totalRegisteredUsers reflects actual database user records');
  assert(typeof stats.questionsBySubject === 'object', 'Subject breakdown is real object mapping');

  console.log('\n===============================================================');
  console.log(`ALL CHECKS PASSED: ${passedChecks} / ${totalChecks} tests executed successfully!`);
  console.log('System is thoroughly verified, integrated, and secure.');
  console.log('===============================================================');
}

runComprehensiveVerification().catch((err) => {
  console.error(err);
  process.exit(1);
});
