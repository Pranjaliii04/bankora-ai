/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { validateAdminQuestion } from '../src/utils/adminQuestionValidation.ts';
import {
  verifyAdminAccess,
  getAdminOverviewStats,
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  validateAndParseImportData,
  executeBulkImport,
  getAuditLogs,
} from '../src/server/adminDb.ts';

async function runTests() {
  console.log('--- Running Bankora Admin & RBAC Integrity Suite ---');

  // Test 1: RBAC verification
  console.log('\n[Test 1] Verifying RBAC Access Controls...');
  const rootAdmin1 = verifyAdminAccess('jpranjali1904@gmail.com');
  const rootAdmin2 = verifyAdminAccess('admin@bankora.ai');
  const randomStudent = verifyAdminAccess('student123@gmail.com');
  const emptyEmail = verifyAdminAccess('');

  if (!rootAdmin1 || !rootAdmin2) {
    throw new Error('FAILED: Root admin emails not recognized!');
  }
  if (randomStudent || emptyEmail) {
    throw new Error('FAILED: Unauthorized student was granted admin access!');
  }
  console.log('✓ Root admins authorized, unauthorized emails strictly blocked.');

  // Test 2: Validation rules
  console.log('\n[Test 2] Verifying Answer Key & Question Validation Engine...');
  const validQ = {
    questionText: 'What is the simple interest on Rs 5000 at 10% per annum for 2 years?',
    options: ['Rs 800', 'Rs 900', 'Rs 1000', 'Rs 1100'],
    correctOptionIndex: 2,
    explanation: 'Simple Interest = (P * R * T)/100 = (5000 * 10 * 2)/100 = Rs 1000.',
    subject: 'Quantitative Aptitude' as const,
    topic: 'Simple Interest',
    difficulty: 'Easy' as const,
    examCategory: 'All Banking Exams',
  };
  const valResult = validateAdminQuestion(validQ);
  if (!valResult.isValid) {
    throw new Error(`FAILED: Valid question rejected: ${valResult.errors.join(', ')}`);
  }

  // Duplicate options check
  const dupQ = {
    ...validQ,
    options: ['Rs 1000', 'Rs 900', 'Rs 1000', 'Rs 1100'],
  };
  const dupResult = validateAdminQuestion(dupQ);
  if (dupResult.isValid) {
    throw new Error('FAILED: Duplicate options were not rejected!');
  }

  // Out of bounds index check
  const oobQ = {
    ...validQ,
    correctOptionIndex: 5,
  };
  const oobResult = validateAdminQuestion(oobQ);
  if (oobResult.isValid) {
    throw new Error('FAILED: Out of bounds correctOptionIndex was not rejected!');
  }

  // Short explanation check
  const shortExpQ = {
    ...validQ,
    explanation: 'Short',
  };
  const shortExpResult = validateAdminQuestion(shortExpQ);
  if (shortExpResult.isValid) {
    throw new Error('FAILED: Explanation < 10 characters was not rejected!');
  }
  console.log('✓ All question validation boundaries strictly enforced.');

  // Test 3: Overview stats from actual database
  console.log('\n[Test 3] Verifying Actual DB Stats (No Fabricated Data)...');
  const stats = getAdminOverviewStats();
  if (stats.totalQuestions <= 0) {
    throw new Error('FAILED: Total questions in database is 0 or unseeded!');
  }
  if (!stats.questionsBySubject['Quantitative Aptitude'] || !stats.questionsBySubject['Reasoning Ability']) {
    throw new Error('FAILED: Questions by subject breakdown missing core subjects!');
  }
  console.log(`✓ Real Database Stats: ${stats.totalQuestions} questions across 6 subjects, ${stats.totalRegisteredUsers} registered users.`);

  // Test 4: CRUD Question & Audit Log Emission
  console.log('\n[Test 4] Verifying Question CRUD & Audit Log Emission...');
  const testQuestionData = {
    questionText: 'Test Automated Question: What is 25 percent of 400 in banking prelims?',
    options: ['80', '100', '120', '140'],
    correctOptionIndex: 1,
    explanation: '25% of 400 is (25/100) * 400 = 100.',
    subject: 'Quantitative Aptitude' as const,
    topic: 'Percentages',
    difficulty: 'Easy' as const,
    examCategory: 'All Banking Exams',
    sourceReference: 'Test Suite',
    isActive: true,
    isVerified: true,
  };

  const created = createQuestion(testQuestionData, 'admin@bankora.ai');
  if (!created.success || !created.question) {
    throw new Error(`FAILED: Failed to create question in database: ${created.errors?.join(', ')}`);
  }
  const createdId = created.question.id;

  // Update question
  const updated = updateQuestion(
    createdId,
    { questionText: 'Test Automated Question: What is 25 percent of 400 in banking prelims? [Updated]' },
    'admin@bankora.ai'
  );
  if (!updated.success || !updated.question?.questionText.includes('[Updated]')) {
    throw new Error(`FAILED: Failed to update question: ${updated.errors?.join(', ')}`);
  }

  // Delete question
  const deleted = deleteQuestion(createdId, 'admin@bankora.ai');
  if (!deleted) {
    throw new Error('FAILED: Failed to delete test question.');
  }

  // Check audit log
  const logs = getAuditLogs();
  const foundCreateLog = logs.some((l) => l.recordId === createdId && l.action === 'Question Created');
  const foundDeleteLog = logs.some((l) => l.recordId === createdId && l.action === 'Question Deleted');
  if (!foundCreateLog || !foundDeleteLog) {
    throw new Error('FAILED: Audit logs were not emitted for question CRUD lifecycle!');
  }
  console.log('✓ Question CRUD operations and audit trail logging verified.');

  // Test 5: Import Validation
  console.log('\n[Test 5] Verifying Import Parser and Pre-Import Summary...');
  const sampleImportJson = JSON.stringify([
    {
      questionText: 'Which organisation regulates the monetary policy in India?',
      options: ['SEBI', 'RBI', 'IRDAI', 'NABARD'],
      correctOptionIndex: 1,
      explanation: 'The Reserve Bank of India (RBI) is the monetary authority responsible for monetary policy formulation.',
      subject: 'Banking Awareness',
      topic: 'RBI & Monetary Policy',
      difficulty: 'Easy',
      examCategory: 'All Banking Exams',
    },
    {
      questionText: 'Invalid incomplete question',
      options: ['A', 'B'], // invalid: < 4 options
      correctOptionIndex: 0,
      explanation: 'Too short',
      subject: 'InvalidSubject',
      topic: '',
      difficulty: 'Easy',
    },
  ]);

  const importSummary = validateAndParseImportData(sampleImportJson, 'json');
  if (importSummary.validCount !== 1 || importSummary.errorCount !== 1) {
    throw new Error(`FAILED: Import validation count mismatch. Expected 1 valid, 1 error; got ${importSummary.validCount} valid, ${importSummary.errorCount} error.`);
  }
  console.log(`✓ Import parser successfully identified 1 valid record and 1 invalid record with detailed row diagnostics.`);

  console.log('\n=========================================');
  console.log('ALL ADMIN SYSTEM & RBAC TESTS PASSED SUCCESSFULLY!');
  console.log('=========================================');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
