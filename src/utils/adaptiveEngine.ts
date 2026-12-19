/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSubject,
  PracticeTopicInfo,
  QuestionReviewItem,
} from '../types/practice.ts';
import {
  AdaptiveConfig,
  AdaptivePerformanceDiagnosis,
  AdaptiveSessionSummary,
  InSessionAdaptationEvent,
} from '../types/adaptivePractice.ts';
import { QUANT_TOPICS_LIST, QUANT_QUESTIONS_POOL } from '../data/quantQuestions.ts';
import { REASONING_TOPICS_LIST, REASONING_QUESTIONS_POOL } from '../data/reasoningQuestions.ts';
import { ENGLISH_TOPICS_LIST, ENGLISH_QUESTIONS_POOL } from '../data/englishQuestions.ts';
import { getPracticeHistory } from './practiceStorage.ts';

/**
 * Returns available topics for a given subject.
 */
export function getAvailableTopics(subject: PracticeSubject): PracticeTopicInfo[] {
  switch (subject) {
    case 'quant':
      return QUANT_TOPICS_LIST;
    case 'reasoning':
      return REASONING_TOPICS_LIST;
    case 'english':
      return ENGLISH_TOPICS_LIST;
    default:
      return [];
  }
}

/**
 * Returns the entire verified questions pool for a given subject.
 */
export function getVerifiedQuestionsPool(subject: PracticeSubject): PracticeQuestion[] {
  switch (subject) {
    case 'quant':
      return QUANT_QUESTIONS_POOL as unknown as PracticeQuestion[];
    case 'reasoning':
      return REASONING_QUESTIONS_POOL;
    case 'english':
      return ENGLISH_QUESTIONS_POOL;
    default:
      return [];
  }
}

/**
 * Transparent, rule-based performance diagnosis from actual recorded attempts.
 * Avoids guesses when real student history is available.
 */
export function diagnoseStudentReadinessForTopic(
  userId: string,
  subject: PracticeSubject,
  topicId: string = 'all'
): AdaptivePerformanceDiagnosis {
  const history = getPracticeHistory(subject, userId);

  // Filter history for the selected topic (or use all subject history if 'all' is selected)
  const filteredAttempts =
    topicId === 'all'
      ? history
      : history.filter((a) => a.topicId === topicId);

  if (filteredAttempts.length === 0) {
    return {
      historicalAttemptsCount: 0,
      historicalAccuracy: null,
      averagePaceSeconds: null,
      dataSufficiency: 'none',
      diagnosisLabel: 'Initial Diagnostic Baseline',
      diagnosisReason:
        'No prior practice sessions recorded for this selection. We recommend a Moderate baseline set to map your starting skill profile.',
      recommendedDifficulty: 'Moderate',
      recommendedTimeMinutes: 0, // Untimed
    };
  }

  // Aggregate attempted questions and correct answers
  let totalAttempted = 0;
  let totalCorrect = 0;
  let totalDurationSeconds = 0;

  filteredAttempts.forEach((a) => {
    const attempted = (a.correctCount || 0) + (a.incorrectCount || 0);
    totalAttempted += attempted;
    totalCorrect += a.correctCount || 0;
    totalDurationSeconds += a.durationSeconds || 0;
  });

  const accuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : null;
  const avgPace =
    totalAttempted > 0 ? Math.round(totalDurationSeconds / totalAttempted) : null;

  // Pace benchmark: 60s for Quant/Reasoning, 45s for English
  const benchmarkPace = subject === 'english' ? 45 : 60;
  let paceStatus: 'fast' | 'optimal' | 'slow' = 'optimal';
  if (avgPace !== null) {
    if (avgPace < benchmarkPace - 15) paceStatus = 'fast';
    else if (avgPace > benchmarkPace + 10) paceStatus = 'slow';
  }

  // If fewer than 2 sessions or fewer than 5 attempted questions, conclusions are limited
  if (filteredAttempts.length < 2 || totalAttempted < 5) {
    return {
      historicalAttemptsCount: filteredAttempts.length,
      historicalAccuracy: accuracy,
      averagePaceSeconds: avgPace,
      dataSufficiency: 'limited',
      diagnosisLabel: 'Preliminary Calibration (Limited Data)',
      diagnosisReason: `Only ${filteredAttempts.length} prior session (${totalAttempted} questions, ${accuracy ?? 0}% accuracy) recorded. Recommending Moderate difficulty drills to establish consistent evidence.`,
      recommendedDifficulty: 'Moderate',
      recommendedTimeMinutes: 10,
      recentPaceStatus: paceStatus,
    };
  }

  // Sizable evidence available: apply rule-based thresholds
  if (accuracy !== null && accuracy < 60) {
    return {
      historicalAttemptsCount: filteredAttempts.length,
      historicalAccuracy: accuracy,
      averagePaceSeconds: avgPace,
      dataSufficiency: 'sufficient',
      diagnosisLabel: 'Foundation Rebuilding Required',
      diagnosisReason: `Recorded accuracy is ${accuracy}% (< 60% threshold across ${totalAttempted} questions). Recommending foundational Easy drills to rebuild core concepts and eliminate -0.25 negative marking penalties.`,
      recommendedDifficulty: 'Easy',
      recommendedTimeMinutes: 0, // Remove time pressure temporarily
      recentPaceStatus: paceStatus,
    };
  }

  if (accuracy !== null && accuracy >= 60 && accuracy < 80) {
    return {
      historicalAttemptsCount: filteredAttempts.length,
      historicalAccuracy: accuracy,
      averagePaceSeconds: avgPace,
      dataSufficiency: 'sufficient',
      diagnosisLabel: 'Steady Progression',
      diagnosisReason: `Recorded accuracy is in a solid improving band at ${accuracy}%. Recommending Moderate difficulty drills to balance speed and consistency.`,
      recommendedDifficulty: 'Moderate',
      recommendedTimeMinutes: 15,
      recentPaceStatus: paceStatus,
    };
  }

  // Strong accuracy (>= 80%)
  if (avgPace !== null && avgPace > benchmarkPace + 10) {
    return {
      historicalAttemptsCount: filteredAttempts.length,
      historicalAccuracy: accuracy,
      averagePaceSeconds: avgPace,
      dataSufficiency: 'sufficient',
      diagnosisLabel: 'High Accuracy · Speed Optimization Needed',
      diagnosisReason: `Accuracy is strong at ${accuracy}%, but average pace (${avgPace}s/q) exceeds the ${benchmarkPace}s exam benchmark. Recommending timed Moderate drills to train rapid shortcut reflexes.`,
      recommendedDifficulty: 'Moderate',
      recommendedTimeMinutes: 10,
      recentPaceStatus: 'slow',
    };
  }

  return {
    historicalAttemptsCount: filteredAttempts.length,
    historicalAccuracy: accuracy,
    averagePaceSeconds: avgPace,
    dataSufficiency: 'sufficient',
    diagnosisLabel: 'Concept Mastery Demonstrated',
    diagnosisReason: `Consistently high accuracy (${accuracy}%) with efficient pacing (${avgPace ?? benchmarkPace}s/q). You are ready for Difficult tier challenges including multi-step constraints and exam traps.`,
    recommendedDifficulty: 'Difficult',
    recommendedTimeMinutes: 15,
    recentPaceStatus: paceStatus,
  };
}

/**
 * Builds a verified question set for adaptive practice from the verified question bank.
 * Preserves question IDs, answer options, correct answers, topic tags, and difficulty metadata.
 * Never invents fake questions or modifies official answer keys.
 */
export function buildAdaptiveQuestionSet(
  config: AdaptiveConfig
): { questions: PracticeQuestion[]; note?: string } {
  const pool = getVerifiedQuestionsPool(config.subject);

  // If specific topic is chosen
  if (config.topicId !== 'all') {
    const topicPool = pool.filter((q) => q.topicId === config.topicId);

    if (topicPool.length === 0) {
      // Graceful fallback to subject pool if topic ID has no direct matches
      return {
        questions: pool.slice(0, Math.min(config.questionCount, pool.length)),
        note: 'Displaying verified questions from the subject pool.',
      };
    }

    // Sort by baseline difficulty first, then other difficulties
    const exact = topicPool.filter((q) => q.difficulty === config.baselineDifficulty);
    const others = topicPool.filter((q) => q.difficulty !== config.baselineDifficulty);
    const combined = [...exact, ...others];

    const result = combined.slice(0, config.questionCount);
    let note: string | undefined = undefined;

    if (result.length < config.questionCount) {
      note = `Verified questions for this specific topic are currently limited to ${result.length} questions. Displaying all ${result.length} verified questions.`;
    }

    return { questions: result, note };
  }

  // 'all' topics selected: create an adaptive mix across topics
  // Start with questions matching baseline difficulty
  const matchingDiff = pool.filter((q) => q.difficulty === config.baselineDifficulty);
  const otherDiff = pool.filter((q) => q.difficulty !== config.baselineDifficulty);

  // Interleave questions to ensure subject diversity
  const selected: PracticeQuestion[] = [];
  const usedIds = new Set<string>();

  // Add baseline questions
  for (const q of matchingDiff) {
    if (selected.length >= config.questionCount) break;
    selected.push(q);
    usedIds.add(q.id);
  }

  // If more are needed to reach questionCount, pick from other difficulties
  for (const q of otherDiff) {
    if (selected.length >= config.questionCount) break;
    if (!usedIds.has(q.id)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  return { questions: selected };
}

/**
 * Calculates in-session difficulty adaptation based on student's consecutive answer streaks.
 */
export function evaluateInSessionAdaptation(
  currentDifficulty: PracticeDifficulty,
  consecutiveCorrect: number,
  consecutiveIncorrect: number
): {
  shouldChange: boolean;
  newDifficulty: PracticeDifficulty;
  reason: string;
} {
  // Step UP conditions
  if (currentDifficulty === 'Easy' && consecutiveCorrect >= 2) {
    return {
      shouldChange: true,
      newDifficulty: 'Moderate',
      reason: '2 consecutive correct answers: elevating difficulty to Moderate tier.',
    };
  }

  if (currentDifficulty === 'Moderate' && consecutiveCorrect >= 3) {
    return {
      shouldChange: true,
      newDifficulty: 'Difficult',
      reason: '3 consecutive correct answers: promoting to Difficult tier challenges.',
    };
  }

  // Step DOWN conditions
  if (currentDifficulty === 'Difficult' && consecutiveIncorrect >= 2) {
    return {
      shouldChange: true,
      newDifficulty: 'Moderate',
      reason: '2 consecutive incorrect answers: adjusting to Moderate tier to stabilize accuracy.',
    };
  }

  if (currentDifficulty === 'Moderate' && consecutiveIncorrect >= 2) {
    return {
      shouldChange: true,
      newDifficulty: 'Easy',
      reason: '2 consecutive incorrect answers: stepping down to Easy foundation to rebuild concepts.',
    };
  }

  return {
    shouldChange: false,
    newDifficulty: currentDifficulty,
    reason: '',
  };
}

/**
 * Computes comprehensive, authentic session summary from actual submitted answers.
 * Does not fabricate statistics or mark unanswered questions as attempted.
 */
export function calculateAdaptiveSessionSummary(params: {
  userId: string;
  config: AdaptiveConfig;
  subjectTitle: string;
  questions: PracticeQuestion[];
  userAnswers: Record<string, number | null>; // questionId -> selectedOptionIndex (or null)
  isSubmitted: Record<string, boolean>; // questionId -> boolean
  durationSeconds: number;
  adaptationEvents: InSessionAdaptationEvent[];
  endingDifficulty: PracticeDifficulty;
}): AdaptiveSessionSummary {
  const {
    userId,
    config,
    subjectTitle,
    questions,
    userAnswers,
    isSubmitted,
    durationSeconds,
    adaptationEvents,
    endingDifficulty,
  } = params;

  let attemptedCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const difficultyBreakdown: AdaptiveSessionSummary['difficultyBreakdown'] = {
    Easy: { presented: 0, attempted: 0, correct: 0 },
    Moderate: { presented: 0, attempted: 0, correct: 0 },
    Difficult: { presented: 0, attempted: 0, correct: 0 },
  };

  const topicBreakdown: AdaptiveSessionSummary['topicBreakdown'] = {};
  const questionReviews: QuestionReviewItem[] = [];
  const missedTopics = new Set<string>();

  questions.forEach((q) => {
    const diff = q.difficulty;
    difficultyBreakdown[diff].presented += 1;

    if (!topicBreakdown[q.topicId]) {
      topicBreakdown[q.topicId] = {
        topicName: q.topicName,
        presented: 0,
        attempted: 0,
        correct: 0,
      };
    }
    topicBreakdown[q.topicId].presented += 1;

    const selectedOption = userAnswers[q.id];
    const submitted = Boolean(isSubmitted[q.id]);

    if (!submitted || selectedOption === null || selectedOption === undefined) {
      unansweredCount++;
      questionReviews.push({
        questionId: q.id,
        questionText: q.questionText,
        passageContext: q.passageContext,
        topicName: q.topicName,
        difficulty: q.difficulty,
        options: q.options,
        selectedOptionIndex: null,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect: false,
        explanation: q.explanation,
      });
    } else {
      attemptedCount++;
      difficultyBreakdown[diff].attempted += 1;
      topicBreakdown[q.topicId].attempted += 1;

      const isCorrect = selectedOption === q.correctOptionIndex;
      if (isCorrect) {
        correctCount++;
        difficultyBreakdown[diff].correct += 1;
        topicBreakdown[q.topicId].correct += 1;
      } else {
        incorrectCount++;
        missedTopics.add(q.topicName);
      }

      questionReviews.push({
        questionId: q.id,
        questionText: q.questionText,
        passageContext: q.passageContext,
        topicName: q.topicName,
        difficulty: q.difficulty,
        options: q.options,
        selectedOptionIndex: selectedOption,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }
  });

  const totalQuestions = questions.length;
  const accuracyPercentage =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const averageTimePerAttemptSeconds =
    attemptedCount > 0 ? Math.round(durationSeconds / attemptedCount) : 0;

  // Next recommended difficulty based on this session's actual performance
  let nextRecommendedDifficulty: PracticeDifficulty = config.baselineDifficulty;
  let recommendedNextStep = '';

  if (attemptedCount === 0) {
    nextRecommendedDifficulty = 'Moderate';
    recommendedNextStep =
      'Complete at least one full session with submitted answers to calibrate your next level.';
  } else if (accuracyPercentage >= 80) {
    if (endingDifficulty === 'Easy') {
      nextRecommendedDifficulty = 'Moderate';
      recommendedNextStep =
        'Strong accuracy achieved! Advance to Moderate difficulty in your next session to build speed.';
    } else {
      nextRecommendedDifficulty = 'Difficult';
      recommendedNextStep =
        'Exceptional accuracy demonstrated. Progress to Difficult tier problem sets or full sectional mocks.';
    }
  } else if (accuracyPercentage >= 60) {
    nextRecommendedDifficulty = 'Moderate';
    recommendedNextStep =
      'Solid performance in the intermediate band. Continue Moderate drills with a focus on speed.';
  } else {
    nextRecommendedDifficulty = 'Easy';
    recommendedNextStep =
      'Accuracy is below 60%. Step back to Easy foundation drills to rebuild core concepts and eliminate negative marking errors.';
  }

  const topicName =
    config.topicId === 'all'
      ? 'All Topics (Adaptive Mix)'
      : questions[0]?.topicName || 'Custom Topic';

  return {
    attemptId: `adaptive_${config.subject}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId,
    exam: config.exam,
    stage: config.stage,
    subject: config.subject,
    subjectTitle,
    topicId: config.topicId,
    topicName,
    totalQuestions,
    attemptedCount,
    correctCount,
    incorrectCount,
    unansweredCount,
    accuracyPercentage,
    durationSeconds,
    averageTimePerAttemptSeconds,
    startingDifficulty: config.baselineDifficulty,
    endingDifficulty,
    difficultyBreakdown,
    topicBreakdown,
    nextRecommendedDifficulty,
    recommendedNextStep,
    suggestedRevisionTopics: Array.from(missedTopics),
    adaptationEvents,
    questionReviews,
    completedAt: new Date().toISOString(),
  };
}
