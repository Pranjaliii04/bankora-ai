/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExamReadinessReport, ReadinessCategory, SectionReadinessItem, ScoreTrendPoint, ReadinessNextStepItem } from '../types/readiness.ts';
import { TargetExam, TargetStage } from '../types/targetCoach.ts';
import { getSectionalTestHistory, getPracticeHistory, getAllPracticeHistory } from './practiceStorage.ts';
import { getActiveTarget } from './targetStorage.ts';
import { calculateStudentAnalytics } from './analyticsCalculations.ts';
import { getAuthenticSyllabusProgress } from './studentProgress.ts';

// Historical Banking Exam Prelims Cutoff & Max Score Benchmarks
export const EXAM_BENCHMARKS: Record<
  TargetExam,
  {
    prelimsCutoff: number;
    prelimsMax: number;
    mainsCutoff: number;
    mainsMax: number;
    prelimsPaceBudgetSeconds: number; // e.g. 60 min for 100 Q = 36s
    description: string;
  }
> = {
  'SBI PO': {
    prelimsCutoff: 59,
    prelimsMax: 100,
    mainsCutoff: 88,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'SBI PO requires high speed in Quant and complex puzzle handling in Reasoning.',
  },
  'IBPS PO': {
    prelimsCutoff: 54,
    prelimsMax: 100,
    mainsCutoff: 78,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'IBPS PO requires balanced sectional clearance and strong DI accuracy.',
  },
  'IBPS SO': {
    prelimsCutoff: 52,
    prelimsMax: 125,
    mainsCutoff: 36,
    mainsMax: 60,
    prelimsPaceBudgetSeconds: 48,
    description: 'IBPS SO combines Prelims Aptitude with Professional Knowledge in Mains.',
  },
  'SBI Clerk': {
    prelimsCutoff: 73,
    prelimsMax: 100,
    mainsCutoff: 86,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'Clerical prelims demand raw accuracy (>80%) with fast mental calculation.',
  },
  'IBPS Clerk': {
    prelimsCutoff: 74,
    prelimsMax: 100,
    mainsCutoff: 82,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'High cutoff competition requiring minimal negative marks across all 3 sections.',
  },
  'SBI CBO': {
    prelimsCutoff: 65,
    prelimsMax: 120,
    mainsCutoff: 75,
    mainsMax: 170,
    prelimsPaceBudgetSeconds: 60,
    description: 'SBI CBO focuses on Banking Knowledge, General Awareness, Economy, and Computer Aptitude.',
  },
  'IBPS RRB PO': {
    prelimsCutoff: 56,
    prelimsMax: 80,
    mainsCutoff: 94,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 33.75,
    description: 'RRB Prelims tests Quant and Reasoning only; composite 45-minute timer.',
  },
  'IBPS RRB Clerk': {
    prelimsCutoff: 71,
    prelimsMax: 80,
    mainsCutoff: 110,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 33.75,
    description: 'High-speed clerical test requiring near-perfect accuracy in reasoning and quant.',
  },
  'IDBI JAM': {
    prelimsCutoff: 112,
    prelimsMax: 200,
    mainsCutoff: 115,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'IDBI JAM evaluates Logical Reasoning, DI, English, Quant, and Banking Awareness.',
  },
  'RBI Grade B': {
    prelimsCutoff: 68,
    prelimsMax: 200,
    mainsCutoff: 172,
    mainsMax: 300,
    prelimsPaceBudgetSeconds: 36,
    description: 'RBI Grade B Phase I demands strong GA mastery alongside tough Reasoning, Quant, and Phase II ESI/Finance.',
  },
  'RBI Grade A': {
    prelimsCutoff: 70,
    prelimsMax: 200,
    mainsCutoff: 160,
    mainsMax: 300,
    prelimsPaceBudgetSeconds: 38,
    description: 'RBI Grade A combines Aptitude & GA with domain-specific regulatory/specialist evaluation.',
  },
  'RBI Assistant': {
    prelimsCutoff: 88,
    prelimsMax: 100,
    mainsCutoff: 118,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'RBI Assistant Prelims has ultra-high speed cutoffs requiring near-100% accuracy.',
  },
  'NABARD Grade A': {
    prelimsCutoff: 42,
    prelimsMax: 100,
    mainsCutoff: 120,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'NABARD Grade A features qualifying aptitude sections plus Merit ESI & Agriculture/Rural Development.',
  },
  'SEBI Grade A': {
    prelimsCutoff: 40,
    prelimsMax: 100,
    mainsCutoff: 68,
    mainsMax: 100,
    prelimsPaceBudgetSeconds: 36,
    description: 'SEBI Grade A tests Phase I Aptitude + Commerce/Finance fundamentals and Phase II descriptive skills.',
  },
  'SIDBI Grade A': {
    prelimsCutoff: 110,
    prelimsMax: 200,
    mainsCutoff: 125,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'SIDBI Grade A evaluates MSME finance, quantitative analysis, reasoning, and descriptive aptitude.',
  },
  'NICL AO': {
    prelimsCutoff: 71,
    prelimsMax: 100,
    mainsCutoff: 124,
    mainsMax: 250,
    prelimsPaceBudgetSeconds: 36,
    description: 'NICL AO combines fast Prelims clearance with Mains General/Insurance Awareness and Descriptive essay.',
  },
  'NICL Assistant': {
    prelimsCutoff: 78,
    prelimsMax: 100,
    mainsCutoff: 132,
    mainsMax: 250,
    prelimsPaceBudgetSeconds: 36,
    description: 'NICL Assistant requires high accuracy across Reasoning, Numerical Ability, English, GA, and Computer.',
  },
  'NIACL AO': {
    prelimsCutoff: 72,
    prelimsMax: 100,
    mainsCutoff: 122,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'NIACL AO tests Prelims speed and Mains analytical DI, Reasoning, GA, and Descriptive English.',
  },
  'NIACL Assistant': {
    prelimsCutoff: 80,
    prelimsMax: 100,
    mainsCutoff: 136,
    mainsMax: 250,
    prelimsPaceBudgetSeconds: 36,
    description: 'NIACL Assistant demands rapid speed drills and zero negative-mark slips across Prelims and Mains.',
  },
  'LIC AAO': {
    prelimsCutoff: 58,
    prelimsMax: 70,
    mainsCutoff: 175,
    mainsMax: 300,
    prelimsPaceBudgetSeconds: 36,
    description: 'LIC AAO counts Quant and Reasoning for Prelims merit while Mains emphasizes Insurance & Financial Markets.',
  },
  'LIC ADO': {
    prelimsCutoff: 55,
    prelimsMax: 70,
    mainsCutoff: 112,
    mainsMax: 160,
    prelimsPaceBudgetSeconds: 36,
    description: 'LIC ADO evaluates Numerical Ability, Reasoning, English, GK, and Insurance Marketing Awareness.',
  },
  'OICL AO': {
    prelimsCutoff: 70,
    prelimsMax: 100,
    mainsCutoff: 120,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'OICL AO tests Prelims aptitude and Mains General/Insurance Awareness with descriptive writing.',
  },
  'UIIC AO': {
    prelimsCutoff: 128,
    prelimsMax: 200,
    mainsCutoff: 130,
    mainsMax: 200,
    prelimsPaceBudgetSeconds: 36,
    description: 'UIIC AO evaluates Quant, Reasoning, English, Computer Knowledge, and Financial/Insurance Awareness.',
  },
  'GIC Scale I': {
    prelimsCutoff: 85,
    prelimsMax: 150,
    mainsCutoff: 95,
    mainsMax: 150,
    prelimsPaceBudgetSeconds: 40,
    description: 'GIC Assistant Manager exam emphasizes Higher-Order Reasoning, Critical Thinking, and Descriptive precision.',
  },
};

/**
 * Calculates genuine exam readiness report strictly from completed attempts.
 */
export function calculateExamReadiness(
  userId: string = 'guest',
  selectedExam?: TargetExam,
  selectedStage?: TargetStage
): ExamReadinessReport {
  const activeTarget = getActiveTarget(userId);
  const exam: TargetExam = selectedExam || (activeTarget?.examName as TargetExam) || 'SBI PO';
  const stage: TargetStage = selectedStage || activeTarget?.stage || 'Prelims';

  const benchmark = EXAM_BENCHMARKS[exam] || EXAM_BENCHMARKS['SBI PO'];
  const isMains = stage === 'Mains';
  const cutoffBenchmark = isMains ? benchmark.mainsCutoff : benchmark.prelimsCutoff;
  const maxMarks = isMains ? benchmark.mainsMax : benchmark.prelimsMax;

  // Retrieve actual completed tests
  const sectionalHistory = getSectionalTestHistory(userId);
  const quantAttempts = getPracticeHistory('quant', userId);
  const reasoningAttempts = getPracticeHistory('reasoning', userId);
  const englishAttempts = getPracticeHistory('english', userId);
  const allPractice = getAllPracticeHistory(userId);
  const analytics = calculateStudentAnalytics(userId, 'all');

  // Filter sectional history matching stage if applicable, or all
  const relevantTests = sectionalHistory.filter((t) => {
    if (stage === 'Prelims') return t.stage === 'prelims';
    if (stage === 'Mains') return t.stage === 'mains';
    return true;
  });

  const testListToUse = relevantTests.length > 0 ? relevantTests : sectionalHistory;

  // Score trend points (chronological order)
  const scoreHistory: ScoreTrendPoint[] = [...testListToUse]
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
    .map((t) => ({
      testId: t.id,
      testTitle: t.testTitle,
      score: t.score,
      maxScore: t.maxScore,
      percentageScore: Math.round((t.score / t.maxScore) * 100),
      accuracyPercentage: t.accuracyPercentage,
      date: new Date(t.completedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      timeTakenSeconds: t.durationSeconds,
    }));

  const mockTestsCompletedCount = scoreHistory.length;
  const totalQuestionsAttempted = analytics.totalAttempted;
  const hasSufficientData = mockTestsCompletedCount > 0;
  const isPreliminary = mockTestsCompletedCount === 1;

  // Recent scores
  const latestTest = testListToUse.length > 0 ? testListToUse[0] : null;
  const latestScore = latestTest ? latestTest.score : null;
  const latestMaxMarks = latestTest ? latestTest.maxScore : maxMarks;
  const latestCompletedDate = latestTest
    ? new Date(latestTest.completedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const targetScore = activeTarget ? activeTarget.targetScore : Math.round(cutoffBenchmark * 1.1);
  const targetMaxMarks = activeTarget ? activeTarget.maxMarks : maxMarks;
  const scoreGap = latestScore !== null && targetScore !== null ? Math.max(0, targetScore - latestScore) : null;

  // Genuine syllabus coverage
  const syllabusData = getAuthenticSyllabusProgress(
    userId,
    [],
    exam.toLowerCase().replace(/\s+/g, '-'),
    stage.toLowerCase().includes('prelims') ? 'prelims' : 'both'
  );

  const syllabusCoverage = {
    percentage: syllabusData.overallPercentage,
    completedTopics: syllabusData.totalCompletedTopics,
    totalTopics: syllabusData.totalSyllabusTopics,
    isAvailable: syllabusData.isAvailable,
    statusLabel: syllabusData.isAvailable ? syllabusData.summaryText : 'Syllabus progress unavailable',
  };

  // Calculate score trend
  let scoreTrend: 'improving' | 'declining' | 'stable' | 'insufficient_history' = 'insufficient_history';
  let trendDelta = 0;

  if (scoreHistory.length >= 2) {
    const lastScore = scoreHistory[scoreHistory.length - 1].score;
    const prevScore = scoreHistory[scoreHistory.length - 2].score;
    trendDelta = Math.round((lastScore - prevScore) * 10) / 10;
    if (trendDelta >= 2) {
      scoreTrend = 'improving';
    } else if (trendDelta <= -2) {
      scoreTrend = 'declining';
    } else {
      scoreTrend = 'stable';
    }
  }

  // Section-wise readiness calculations
  const quantSubject = analytics.subjects.quant;
  const reasoningSubject = analytics.subjects.reasoning;
  const englishSubject = analytics.subjects.english;

  const quantPace =
    quantAttempts.length > 0
      ? Math.round(
          quantAttempts.reduce((acc, a) => acc + a.durationSeconds, 0) /
            Math.max(1, quantAttempts.reduce((acc, a) => acc + a.totalQuestions, 0))
        )
      : null;

  const reasoningPace =
    reasoningAttempts.length > 0
      ? Math.round(
          reasoningAttempts.reduce((acc, a) => acc + a.durationSeconds, 0) /
            Math.max(1, reasoningAttempts.reduce((acc, a) => acc + a.totalQuestions, 0))
        )
      : null;

  const englishPace =
    englishAttempts.length > 0
      ? Math.round(
          englishAttempts.reduce((acc, a) => acc + a.durationSeconds, 0) /
            Math.max(1, englishAttempts.reduce((acc, a) => acc + a.totalQuestions, 0))
        )
      : null;

  const getSectionStatus = (
    acc: number | null,
    attempted: number
  ): 'Strong' | 'Average' | 'Needs Improvement' | 'Insufficient Data' => {
    if (attempted < 3 || acc === null) return 'Insufficient Data';
    if (acc >= 75) return 'Strong';
    if (acc >= 60) return 'Average';
    return 'Needs Improvement';
  };

  const sections: {
    quant: SectionReadinessItem;
    reasoning: SectionReadinessItem;
    english: SectionReadinessItem;
  } = {
    quant: {
      subjectKey: 'quant',
      subjectName: 'Quantitative Aptitude',
      accuracyPercentage: quantSubject.accuracyPercentage,
      questionsAttempted: quantSubject.attemptedCount,
      averagePaceSeconds: quantPace,
      status: getSectionStatus(quantSubject.accuracyPercentage, quantSubject.attemptedCount),
      maxMarks: 35,
      recommendation:
        quantSubject.accuracyPercentage === null
          ? 'Complete your first Quant sectional drill to calibrate numerical readiness.'
          : quantSubject.accuracyPercentage < 65
          ? 'High calculation error frequency. Focus on Simplification and Quadratic roots.'
          : 'Solid numerical base. Train speed on multi-graph Data Interpretation.',
    },
    reasoning: {
      subjectKey: 'reasoning',
      subjectName: 'Reasoning Ability',
      accuracyPercentage: reasoningSubject.accuracyPercentage,
      questionsAttempted: reasoningSubject.attemptedCount,
      averagePaceSeconds: reasoningPace,
      status: getSectionStatus(reasoningSubject.accuracyPercentage, reasoningSubject.attemptedCount),
      maxMarks: 35,
      recommendation:
        reasoningSubject.accuracyPercentage === null
          ? 'Complete your first Reasoning sectional test to evaluate logic and puzzle pacing.'
          : reasoningSubject.accuracyPercentage < 65
          ? 'Puzzle execution is dropping marks. Master Syllogisms & Inequalities first.'
          : 'High logical accuracy. Practice 2-variable floor puzzles within 3.5 minutes.',
    },
    english: {
      subjectKey: 'english',
      subjectName: 'English Language',
      accuracyPercentage: englishSubject.accuracyPercentage,
      questionsAttempted: englishSubject.attemptedCount,
      averagePaceSeconds: englishPace,
      status: getSectionStatus(englishSubject.accuracyPercentage, englishSubject.attemptedCount),
      maxMarks: 30,
      recommendation:
        englishSubject.accuracyPercentage === null
          ? 'Complete an English sectional drill to evaluate reading comprehension and error spotting.'
          : englishSubject.accuracyPercentage < 65
          ? 'Grammar and vocabulary errors observed. Focus on Cloze tests and Error Spotting rules.'
          : 'Consistent reading accuracy. Maintain verbal speed to save time for Quant.',
    },
  };

  // Readiness Score & Category Calculation
  let readinessScore = 0;
  let readinessCategory: ReadinessCategory = 'Insufficient Data';

  if (!hasSufficientData) {
    readinessScore = 0;
    readinessCategory = 'Insufficient Data';
  } else {
    // Grounded weighted model:
    // 1. Score vs. Cutoff benchmark (40%)
    // 2. Overall Accuracy (30%)
    // 3. Section Balance (15%)
    // 4. Pacing vs. Exam Budget (15%)

    const scoreRatio = latestScore !== null ? Math.min(1.2, latestScore / cutoffBenchmark) : 0;
    const scoreFactor = Math.min(100, Math.round(scoreRatio * 100));

    const accuracyFactor = analytics.overallAccuracy !== null ? analytics.overallAccuracy : 50;

    // Section balance: penalty if any attempted section has <50% accuracy
    let balanceFactor = 85;
    const sectionAccs = [
      sections.quant.accuracyPercentage,
      sections.reasoning.accuracyPercentage,
      sections.english.accuracyPercentage,
    ].filter((v): v is number => v !== null);

    if (sectionAccs.length > 0) {
      const minAcc = Math.min(...sectionAccs);
      if (minAcc < 50) balanceFactor = 55;
      else if (minAcc < 65) balanceFactor = 70;
      else balanceFactor = 95;
    }

    // Pacing factor
    let paceFactor = 75;
    if (analytics.overallAvgSecondsPerQuestion !== null) {
      const targetPace = benchmark.prelimsPaceBudgetSeconds;
      if (analytics.overallAvgSecondsPerQuestion <= targetPace * 1.1) {
        paceFactor = 95;
      } else if (analytics.overallAvgSecondsPerQuestion <= targetPace * 1.5) {
        paceFactor = 75;
      } else {
        paceFactor = 55;
      }
    }

    // Compute raw readiness index
    const rawScore = Math.round(
      scoreFactor * 0.4 + accuracyFactor * 0.3 + balanceFactor * 0.15 + paceFactor * 0.15
    );

    readinessScore = Math.min(98, Math.max(10, rawScore));

    // Threshold classification matching requirements:
    // - Building Foundations: < 50% target score or accuracy < 60%
    // - Progressing: 60-75% target score, accuracy 60-75%
    // - Approaching Target: 75-90% target score, consistent section cutoff clearance
    // - Target Performance Demonstrated: >= 90% target score with balanced section performance
    const targetRatio = targetScore && latestScore !== null ? (latestScore / targetScore) * 100 : scoreRatio * 100;

    if (targetRatio >= 90 && (analytics.overallAccuracy || 0) >= 75) {
      readinessCategory = 'Target Performance Demonstrated in Practice';
    } else if (targetRatio >= 75 && (analytics.overallAccuracy || 0) >= 65) {
      readinessCategory = 'Approaching Target';
    } else if (targetRatio >= 55 || (analytics.overallAccuracy || 0) >= 60) {
      readinessCategory = 'Progressing';
    } else {
      readinessCategory = 'Building Foundations';
    }
  }

  // Strengths & Priority Gaps
  const strengths: string[] = [];
  const priorityGaps: string[] = [];

  if (sections.quant.status === 'Strong') {
    strengths.push(`Quantitative Aptitude: High accuracy (${sections.quant.accuracyPercentage}%)`);
  }
  if (sections.reasoning.status === 'Strong') {
    strengths.push(`Reasoning Ability: Strong logical deduction (${sections.reasoning.accuracyPercentage}%)`);
  }
  if (sections.english.status === 'Strong') {
    strengths.push(`English Language: Reliable comprehension (${sections.english.accuracyPercentage}%)`);
  }

  if (analytics.overallAccuracy !== null && analytics.overallAccuracy >= 80) {
    strengths.push(`Consistent overall accuracy of ${analytics.overallAccuracy}% exceeds preliminary baseline`);
  }

  if (sections.quant.status === 'Needs Improvement') {
    priorityGaps.push(`Quant accuracy is below 60% (${sections.quant.accuracyPercentage}%). Numerical error elimination needed.`);
  }
  if (sections.reasoning.status === 'Needs Improvement') {
    priorityGaps.push(`Reasoning accuracy is below 60% (${sections.reasoning.accuracyPercentage}%). Puzzles consume time without marks.`);
  }
  if (sections.english.status === 'Needs Improvement') {
    priorityGaps.push(`English accuracy is below 60% (${sections.english.accuracyPercentage}%). Grammar & vocabulary rules need revision.`);
  }

  if (latestScore !== null && latestScore < cutoffBenchmark) {
    priorityGaps.push(`Latest score (${latestScore}) is below benchmark cutoff (${cutoffBenchmark}). Need +${cutoffBenchmark - latestScore} marks buffer.`);
  }

  if (analytics.overallAvgSecondsPerQuestion && analytics.overallAvgSecondsPerQuestion > 55) {
    priorityGaps.push(`Pacing (${analytics.overallAvgSecondsPerQuestion}s/Q) exceeds optimal Prelims threshold (36-45s/Q).`);
  }

  if (strengths.length === 0) {
    strengths.push('Active participation and diagnostic baseline registered in Bankora AI.');
  }
  if (priorityGaps.length === 0 && !hasSufficientData) {
    priorityGaps.push('No completed mock test recorded yet. Take a diagnostic test to identify specific gaps.');
  } else if (priorityGaps.length === 0) {
    priorityGaps.push('Maintain consistent daily drills to prevent speed decay before official exam notification.');
  }

  // Next Steps Plan (up to 3 prioritized actions)
  const nextStepsPlan: ReadinessNextStepItem[] = [];

  if (!hasSufficientData) {
    nextStepsPlan.push({
      id: 'step-diagnostic-mock',
      priority: 'High',
      subject: 'Mock Test',
      title: `Take ${exam} Prelims Diagnostic Mock Test`,
      durationMinutes: 60,
      reason: 'No completed mock test found. A diagnostic test is required to calibrate your baseline readiness index.',
      suggestedAction: 'Start 60-minute simulated test with timer.',
      selected: true,
    });
    nextStepsPlan.push({
      id: 'step-quant-simplification',
      priority: 'High',
      subject: 'Quantitative Aptitude',
      title: 'Simplification & Approximation Speed Drill',
      durationMinutes: 30,
      reason: 'Builds foundational mental arithmetic speed necessary for clearing Quant sectional cutoffs.',
      suggestedAction: 'Solve 25 rapid questions with BODMAS rules.',
      selected: true,
    });
    nextStepsPlan.push({
      id: 'step-reasoning-syllogisms',
      priority: 'Medium',
      subject: 'Reasoning Ability',
      title: 'Syllogisms & Inequality Elimination Drill',
      durationMinutes: 30,
      reason: 'High-yield topics in banking prelims (10 guaranteed marks in under 5 minutes).',
      suggestedAction: 'Practice 20 Venn diagram syllogisms.',
      selected: true,
    });
  } else {
    // Dynamic based on weakest section
    const sortedSections = [sections.quant, sections.reasoning, sections.english].sort(
      (a, b) => (a.accuracyPercentage || 0) - (b.accuracyPercentage || 0)
    );
    const weakest = sortedSections[0];

    nextStepsPlan.push({
      id: `step-weak-${weakest.subjectKey}`,
      priority: 'High',
      subject: weakest.subjectName,
      title: `Targeted ${weakest.subjectName} Accuracy Calibration`,
      durationMinutes: 45,
      reason: `${weakest.subjectName} currently has the lowest accuracy (${weakest.accuracyPercentage || 0}%). Eliminating errors here yields the highest score gain.`,
      suggestedAction: 'Complete 25 untimed questions with detailed review of negative marks.',
      selected: true,
    });

    nextStepsPlan.push({
      id: 'step-timed-sectional',
      priority: 'High',
      subject: 'Mock Test',
      title: `${exam} Sectional Speed Simulation`,
      durationMinutes: 20,
      reason: `Bridge the ${scoreGap ? `${scoreGap}-mark` : 'cutoff'} gap by testing negative marking discipline under a strict 20-minute countdown.`,
      suggestedAction: 'Attempt 35 questions, skipping traps immediately.',
      selected: true,
    });

    nextStepsPlan.push({
      id: 'step-revision-capsule',
      priority: 'Medium',
      subject: 'Revision',
      title: 'Negative Marking Review & Formula Sheet',
      durationMinutes: 25,
      reason: 'Prevent score erosion from -0.25 deductions in uncertain guesses.',
      suggestedAction: 'Review all incorrect solutions from your last test.',
      selected: true,
    });
  }

  // Coach summary text
  let coachSummary = '';
  if (!hasSufficientData) {
    coachSummary = `No completed mock test is recorded yet for ${exam}. To generate an authentic exam readiness prediction, complete at least one 20-minute or 60-minute test.`;
  } else if (isPreliminary) {
    coachSummary = `Your readiness prediction of ${readinessScore}/100 is based on 1 preliminary test. Complete 1 to 2 additional mock tests to confirm stability across varying question difficulty.`;
  } else if (readinessCategory === 'Target Performance Demonstrated in Practice') {
    coachSummary = `Your preparation shows consistent target-level performance (${latestScore}/${latestMaxMarks} marks, ${analytics.overallAccuracy}% accuracy). Maintain speed and focus on minimizing careless errors.`;
  } else if (readinessCategory === 'Approaching Target') {
    coachSummary = `You are within striking distance of the ${exam} cutoff (${latestScore}/${cutoffBenchmark} benchmark). Sharpening your lowest section (${sections.quant.status === 'Needs Improvement' ? 'Quant' : 'Reasoning'}) will secure qualification buffer.`;
  } else {
    coachSummary = `Preparation is in the ${readinessCategory} phase. Current focus must be conceptual clarity and error elimination before shifting to pure speed drilling.`;
  }

  return {
    examName: exam,
    stage,
    readinessScore,
    readinessCategory,
    isPreliminary,
    hasSufficientData,
    mockTestsCompletedCount,
    totalQuestionsAttempted,
    overallAccuracy: analytics.overallAccuracy,
    averagePaceSeconds: analytics.overallAvgSecondsPerQuestion,
    latestScore,
    latestMaxMarks,
    latestCompletedDate,
    syllabusCoverage,
    targetScore,
    targetMaxMarks,
    scoreGap,
    cutoffBenchmark,
    scoreTrend,
    trendDelta,
    scoreHistory,
    sections,
    strengths,
    priorityGaps,
    nextStepsPlan,
    coachSummary,
  };
}
