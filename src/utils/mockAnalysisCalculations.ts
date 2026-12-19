/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionReviewItem, SectionalTestAttempt, PracticeDifficulty, PracticeSubject } from '../types/practice.ts';
import { StudentTarget } from '../types/targetCoach.ts';
import {
  TopicPerformanceMetric,
  DifficultyPerformanceMetric,
  SectionBreakdownMetric,
  MockPerformanceDiagnosis,
  PersonalizedImprovementPlan,
  ImprovementPlanTask,
} from '../types/mockAnalysis.ts';
import { getDaysRemaining } from './dailyCoachStorage.ts';

/**
 * Aggregates performance by topic from question reviews
 */
export function calculateTopicMetrics(reviews: QuestionReviewItem[]): TopicPerformanceMetric[] {
  const map = new Map<string, {
    total: number;
    attempted: number;
    correct: number;
    incorrect: number;
    topicName: string;
  }>();

  for (const r of reviews) {
    const key = r.topicName || 'General Practice';
    let entry = map.get(key);
    if (!entry) {
      entry = { total: 0, attempted: 0, correct: 0, incorrect: 0, topicName: key };
      map.set(key, entry);
    }
    entry.total += 1;
    if (r.selectedOptionIndex !== null) {
      entry.attempted += 1;
      if (r.isCorrect) {
        entry.correct += 1;
      } else {
        entry.incorrect += 1;
      }
    }
  }

  const results: TopicPerformanceMetric[] = [];
  map.forEach((data) => {
    const acc = data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0;
    let status: TopicPerformanceMetric['status'] = 'moderate';

    // Sample size guard: fewer than 2 questions is insufficient to declare a topic definitively weak or strong
    if (data.total < 2) {
      status = 'insufficient_sample';
    } else if (acc >= 75) {
      status = 'strong';
    } else if (acc < 50 || data.incorrect >= 2) {
      status = 'needs_improvement';
    } else {
      status = 'moderate';
    }

    results.push({
      topicName: data.topicName,
      totalQuestions: data.total,
      attemptedCount: data.attempted,
      correctCount: data.correct,
      incorrectCount: data.incorrect,
      accuracyPercentage: acc,
      status,
    });
  });

  return results.sort((a, b) => b.totalQuestions - a.totalQuestions);
}

/**
 * Aggregates performance by difficulty level (Easy, Moderate, Difficult)
 */
export function calculateDifficultyMetrics(reviews: QuestionReviewItem[]): DifficultyPerformanceMetric[] {
  const difficulties: PracticeDifficulty[] = ['Easy', 'Moderate', 'Difficult'];
  return difficulties.map((diff) => {
    const items = reviews.filter((r) => r.difficulty === diff);
    const total = items.length;
    const attempted = items.filter((r) => r.selectedOptionIndex !== null).length;
    const correct = items.filter((r) => r.isCorrect).length;
    const incorrect = items.filter((r) => r.selectedOptionIndex !== null && !r.isCorrect).length;
    const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    return {
      difficulty: diff,
      totalQuestions: total,
      attemptedCount: attempted,
      correctCount: correct,
      incorrectCount: incorrect,
      accuracyPercentage: acc,
    };
  }).filter((d) => d.totalQuestions > 0);
}

/**
 * Computes section breakdown for the test attempt
 */
export function calculateSectionBreakdowns(attempt: SectionalTestAttempt): SectionBreakdownMetric[] {
  const subjectNameMap: Record<string, string> = {
    quant: 'Quantitative Aptitude',
    reasoning: 'Reasoning Ability',
    english: 'English Language',
    composite: attempt.sourcePaperTitle ? 'Composite Memory Paper' : 'Composite Full Mock',
  };

  return [
    {
      subject: attempt.subject,
      subjectTitle: subjectNameMap[attempt.subject] || attempt.subject,
      totalQuestions: attempt.totalQuestions,
      attemptedCount: attempt.attemptedCount,
      correctCount: attempt.correctCount,
      incorrectCount: attempt.incorrectCount,
      unansweredCount: attempt.unansweredCount,
      score: attempt.score,
      maxScore: attempt.maxScore,
      accuracyPercentage: attempt.accuracyPercentage,
    },
  ];
}

/**
 * Comprehensive performance diagnostic engine
 */
export function diagnoseMockPerformance(
  attempt: SectionalTestAttempt,
  previousAttempts: SectionalTestAttempt[] = [],
  activeTarget?: StudentTarget | null
): MockPerformanceDiagnosis {
  const reviews = attempt.questionReviews || [];
  const topicMetrics = calculateTopicMetrics(reviews);
  const isPreliminary = previousAttempts.length === 0;

  // Identify strongest and weakest areas with sample size consideration
  const eligibleTopics = topicMetrics.filter((t) => t.attemptedCount > 0);
  let strongestArea: { name: string; accuracy: number; sampleSize: number } | null = null;
  let weakestArea: { name: string; accuracy: number; sampleSize: number } | null = null;

  if (eligibleTopics.length > 0) {
    const sortedByAcc = [...eligibleTopics].sort((a, b) => b.accuracyPercentage - a.accuracyPercentage);
    strongestArea = {
      name: sortedByAcc[0].topicName,
      accuracy: sortedByAcc[0].accuracyPercentage,
      sampleSize: sortedByAcc[0].attemptedCount,
    };

    const weakestCandidate = [...eligibleTopics].sort((a, b) => a.accuracyPercentage - b.accuracyPercentage)[0];
    if (weakestCandidate && weakestCandidate.accuracyPercentage < 75) {
      weakestArea = {
        name: weakestCandidate.topicName,
        accuracy: weakestCandidate.accuracyPercentage,
        sampleSize: weakestCandidate.attemptedCount,
      };
    }
  }

  // Low accuracy topics
  const lowAccuracyTopics = topicMetrics.filter(
    (t) => t.attemptedCount >= 1 && (t.status === 'needs_improvement' || t.accuracyPercentage < 60)
  );

  // Trap questions: answered incorrectly, especially on Moderate or Difficult questions
  const trapQuestions = reviews
    .filter((r) => r.selectedOptionIndex !== null && !r.isCorrect)
    .map((r) => ({
      questionId: r.questionId,
      questionText: r.questionText,
      topicName: r.topicName,
      difficulty: r.difficulty,
      userAnswer: r.selectedOptionIndex !== null ? r.options[r.selectedOptionIndex] : 'Unanswered',
      correctAnswer: r.options[r.correctOptionIndex] || 'Verified Answer',
    }));

  // Average time per attempted question
  const avgSeconds = attempt.attemptedCount > 0
    ? Math.round(attempt.timeTakenSeconds / attempt.attemptedCount)
    : 0;

  let speedStatus: 'Fast' | 'Balanced' | 'Slow' = 'Balanced';
  if (avgSeconds < 45) {
    speedStatus = 'Fast';
  } else if (avgSeconds > 75) {
    speedStatus = 'Slow';
  }

  let accuracyStatus: 'High' | 'Moderate' | 'Low' = 'Moderate';
  if (attempt.accuracyPercentage >= 80) {
    accuracyStatus = 'High';
  } else if (attempt.accuracyPercentage < 60) {
    accuracyStatus = 'Low';
  }

  let speedAccuracySummary = '';
  if (speedStatus === 'Fast' && accuracyStatus === 'Low') {
    speedAccuracySummary =
      'High speed combined with lower accuracy indicates rushing through questions. Slow down by 10–15 seconds to double-check calculation signs and restrictive clauses.';
  } else if (speedStatus === 'Slow' && accuracyStatus === 'High') {
    speedAccuracySummary =
      'High accuracy confirms solid conceptual foundations, but slow pacing will cause question skips in real 20-minute sectional limits. Focus on speed shortcuts and quick elimination.';
  } else if (speedStatus === 'Balanced' && accuracyStatus === 'High') {
    speedAccuracySummary =
      'Optimal balance between speed and precision. Pacing is right on target for Prelims cutoff safety with minimal negative penalty.';
  } else {
    speedAccuracySummary =
      'Moderate pacing with room to tighten negative penalty deductions. Prioritize direct elimination before full calculations.';
  }

  const negativePenalty = Number((attempt.incorrectCount * attempt.markingScheme.negativeMark).toFixed(2));

  // Target comparison
  let targetComparison: MockPerformanceDiagnosis['targetComparison'] = {
    hasTarget: false,
    targetScore: null,
    currentScore: attempt.score,
    scoreGap: null,
    isScaleCompatible: false,
    daysRemaining: null,
    targetMilestoneMessage: 'Set an exam target in the Study Planner to benchmark your progress.',
  };

  if (activeTarget) {
    const isScaleCompatible = activeTarget.maxMarks === attempt.maxScore;
    let scoreGap: number | null = null;
    let scaleNote = '';

    if (isScaleCompatible) {
      scoreGap = Number(Math.max(0, activeTarget.targetScore - attempt.score).toFixed(2));
      scaleNote = `Both evaluated on ${attempt.maxScore}-mark standard.`;
    } else {
      // Normalize percentage score to target scale for honest comparison
      const percentScore = (attempt.score / attempt.maxScore) * 100;
      const normalizedScore = Number(((percentScore / 100) * activeTarget.maxMarks).toFixed(1));
      scoreGap = Number(Math.max(0, activeTarget.targetScore - normalizedScore).toFixed(1));
      scaleNote = `Sectional test is out of ${attempt.maxScore} marks. Scaled to ${activeTarget.maxMarks}-mark equivalent: ${normalizedScore} marks.`;
    }

    const daysRemaining = activeTarget.targetExamDate ? getDaysRemaining(activeTarget.targetExamDate) : null;

    let targetMilestoneMessage = '';
    if (scoreGap !== null) {
      if (scoreGap <= 0) {
        targetMilestoneMessage = `Current test performance exceeds your target goal of ${activeTarget.targetScore} marks! Maintain consistency with timed simulations.`;
      } else {
        targetMilestoneMessage = `Gap to target (${activeTarget.targetScore} marks): ${scoreGap} marks. Eliminating ${Math.ceil(scoreGap / (1 + attempt.markingScheme.negativeMark))} unforced errors will bridge this margin.`;
      }
    }

    targetComparison = {
      hasTarget: true,
      targetScore: activeTarget.targetScore,
      currentScore: attempt.score,
      scoreGap,
      isScaleCompatible,
      scaleNote,
      daysRemaining,
      targetMilestoneMessage,
    };
  }

  // Historical comparison
  let historicalComparison: MockPerformanceDiagnosis['historicalComparison'] = undefined;
  if (previousAttempts.length > 0) {
    // Compare against the immediately preceding attempt
    const prev = previousAttempts[0];
    const scoreDelta = Number((attempt.score - prev.score).toFixed(2));
    const accuracyDelta = attempt.accuracyPercentage - prev.accuracyPercentage;
    const timeDeltaSeconds = attempt.timeTakenSeconds - prev.timeTakenSeconds;

    // Detect improved or declined topics
    const prevTopicMetrics = calculateTopicMetrics(prev.questionReviews || []);
    const improvedTopics: string[] = [];
    const declinedTopics: string[] = [];

    topicMetrics.forEach((currT) => {
      const match = prevTopicMetrics.find((p) => p.topicName === currT.topicName);
      if (match && currT.attemptedCount > 0 && match.attemptedCount > 0) {
        if (currT.accuracyPercentage > match.accuracyPercentage) {
          improvedTopics.push(currT.topicName);
        } else if (currT.accuracyPercentage < match.accuracyPercentage) {
          declinedTopics.push(currT.topicName);
        }
      }
    });

    historicalComparison = {
      hasComparison: true,
      previousAttemptId: prev.id,
      scoreDelta,
      accuracyDelta,
      timeDeltaSeconds,
      improvedTopics,
      declinedTopics,
      isPreliminary: previousAttempts.length < 3,
    };
  }

  return {
    strongestArea,
    weakestArea,
    lowAccuracyTopics,
    trapQuestions,
    skippedQuestionsCount: attempt.unansweredCount,
    speedAccuracyDiagnosis: {
      speedStatus,
      accuracyStatus,
      avgSecondsPerAttemptedQ: avgSeconds,
      summary: speedAccuracySummary,
    },
    negativeMarkPenalty: negativePenalty,
    targetComparison,
    historicalComparison,
    isPreliminary,
  };
}

/**
 * Generates an actionable personalized improvement plan based on the completed mock test
 */
export function generateMockImprovementPlan(
  attempt: SectionalTestAttempt,
  diagnosis: MockPerformanceDiagnosis,
  activeTarget: StudentTarget | null
): PersonalizedImprovementPlan {
  const targetExam = activeTarget?.examName || 'IBPS PO / SBI PO';
  const weakTopics = diagnosis.lowAccuracyTopics;
  const primaryWeakTopic = weakTopics[0]?.topicName || diagnosis.weakestArea?.name || 'Speed Fundamentals';
  const secondaryWeakTopic = weakTopics[1]?.topicName || 'Arithmetic & Logical Caselets';

  const subjectLabel =
    attempt.subject === 'quant'
      ? 'Quantitative Aptitude'
      : attempt.subject === 'reasoning'
      ? 'Reasoning Ability'
      : attempt.subject === 'composite'
      ? 'Mock Test'
      : 'English Language';

  const topPriorities = [
    {
      priorityRank: 1,
      title: `Eliminate Negative Penalties in ${primaryWeakTopic}`,
      subject: subjectLabel,
      topicName: primaryWeakTopic,
      targetScoreLift: `+${Math.max(2, Math.round(diagnosis.negativeMarkPenalty + 2))} Marks`,
      rationale: `You lost marks to incorrect answers in ${primaryWeakTopic}. Stopping low-confidence guesses immediately recovers positive score.`,
    },
    {
      priorityRank: 2,
      title: `Pacing Calibration: Solve in under 45s`,
      subject: subjectLabel,
      topicName: secondaryWeakTopic,
      targetScoreLift: `+2.5 Marks`,
      rationale: `Current average pace is ${diagnosis.speedAccuracyDiagnosis.avgSecondsPerAttemptedQ}s/Q. Rapid elimination on direct questions frees time for complex sets.`,
    },
    {
      priorityRank: 3,
      title: `Strict 3-Round Question Selection Strategy`,
      subject: 'Mock Test',
      topicName: 'Sectional Speed Simulation',
      targetScoreLift: `+3.0 Marks`,
      rationale: `Skipping lengthy multi-variable puzzles on pass 1 guarantees attempting all high-accuracy speed items before the countdown ends.`,
    },
  ];

  const recommendedTasks: ImprovementPlanTask[] = [
    {
      id: `plan_task_1_${Date.now()}`,
      title: `Focused Remediation Drill: ${primaryWeakTopic} (20 Qs)`,
      subject: subjectLabel,
      topicName: primaryWeakTopic,
      durationMinutes: 35,
      priority: 'High',
      questionTarget: 20,
      taskType: 'practice',
      notes: 'Review detailed step-by-step explanations after each question. Focus on 100% accuracy.',
      reason: `Identified as lowest accuracy topic (${weakTopics[0]?.accuracyPercentage ?? 0}%) in latest test.`,
      included: true,
    },
    {
      id: `plan_task_2_${Date.now()}`,
      title: `Speed Drill: Rapid 15-Question Pacing Simulation`,
      subject: subjectLabel,
      topicName: secondaryWeakTopic,
      durationMinutes: 25,
      priority: 'High',
      questionTarget: 15,
      taskType: 'practice',
      notes: 'Enforce strict 45-second cap per problem. Skip immediately if stuck.',
      reason: 'Calibrate speed to overcome negative marking penalties.',
      included: true,
    },
    {
      id: `plan_task_3_${Date.now()}`,
      title: 'Mistake Audit & Error Log Review',
      subject: 'Revision',
      topicName: 'Error Log & Formulas',
      durationMinutes: 20,
      priority: 'Medium',
      questionTarget: 0,
      taskType: 'revision',
      notes: 'Document all incorrect answers from this test and note key formula traps.',
      reason: 'Prevent recurring unforced errors in subsequent tests.',
      included: true,
    },
    {
      id: `plan_task_4_${Date.now()}`,
      title: 'Next Timed Sectional Benchmark Test',
      subject: 'Mock Test',
      topicName: 'Sectional Test',
      durationMinutes: 20,
      priority: 'High',
      questionTarget: attempt.totalQuestions,
      taskType: 'sectional',
      notes: `Re-evaluate pacing under strict countdown timer. Target score: ≥ ${Number((attempt.score + 2.5).toFixed(1))} marks.`,
      reason: 'Benchmark score improvement after completing the practice drills.',
      included: true,
    },
  ];

  return {
    id: `imp_plan_${attempt.id}_${Date.now()}`,
    attemptId: attempt.id,
    generatedAt: new Date().toISOString(),
    targetExam,
    topPriorities,
    recommendedTasks,
    nextMockRecommendation: {
      recommendedDateDaysFromNow: 2,
      condition: `Complete the ${primaryWeakTopic} drill and error log review before taking the next mock test.`,
    },
    targetProgressImpact: `Executing this 4-step plan is calibrated to yield a +${Number((diagnosis.negativeMarkPenalty + 3).toFixed(1))} mark improvement on your next attempt.`,
  };
}
