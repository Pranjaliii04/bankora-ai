/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  PracticeAttempt,
  PracticeSubject,
  SectionalTestAttempt,
} from '../types/practice.ts';
import {
  getAllPracticeHistory,
  getPracticeHistory,
  getSectionalTestHistory,
} from './practiceStorage.ts';

export type DateRangeFilter = '7d' | '30d' | 'all';

export interface SubjectAnalytics {
  subject: PracticeSubject;
  subjectTitle: string;
  totalPresented: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number | null; // null if attemptedCount === 0
  sessionsCompleted: number;
  mockTestsCompleted: number;
  totalDurationSeconds: number;
  avgSecondsPerQuestion: number | null; // null if no timed attempted questions
}

export interface TopicAnalyticsItem {
  topicName: string;
  subject: PracticeSubject;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number | null;
  status: 'strong' | 'needs_improvement' | 'moderate' | 'insufficient';
  statusLabel: string;
}

export interface RecommendationItem {
  id: string;
  type: 'weakness' | 'pacing' | 'balance' | 'mastery' | 'diagnostic' | 'simulation';
  title: string;
  description: string;
  actionText: string;
  actionPath: string;
  priority: 'high' | 'medium' | 'low';
}

export interface PerformanceTrend {
  hasSufficientData: boolean;
  earlierAccuracy: number | null;
  recentAccuracy: number | null;
  accuracyDelta: number | null;
  earlierAvgPace: number | null;
  recentAvgPace: number | null;
  paceDeltaSeconds: number | null;
  attemptCount: number;
}

export interface AnalyticsSummary {
  dateFilter: DateRangeFilter;
  hasAnyData: boolean;
  totalPresented: number;
  totalAttempted: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalUnanswered: number;
  overallAccuracy: number | null; // null if totalAttempted === 0
  practiceSessionsCount: number;
  mockTestsCount: number;
  totalDurationSeconds: number;
  overallAvgSecondsPerQuestion: number | null;
  
  // Subject breakdown
  subjects: {
    quant: SubjectAnalytics;
    reasoning: SubjectAnalytics;
    english: SubjectAnalytics;
  };

  // Topic breakdown
  topics: TopicAnalyticsItem[];
  strongTopics: TopicAnalyticsItem[];
  needsImprovementTopics: TopicAnalyticsItem[];
  insufficientTopics: TopicAnalyticsItem[];

  // Mock test logs
  completedMockTests: SectionalTestAttempt[];

  // Pacing and trend
  trend: PerformanceTrend;

  // Rule-based recommendations
  recommendations: RecommendationItem[];
}

/**
 * Filters items according to the selected date range
 */
export function filterByDate<T extends { completedAt: string }>(
  items: T[],
  range: DateRangeFilter
): T[] {
  if (range === 'all') return items;

  const now = Date.now();
  const days = range === '7d' ? 7 : 30;
  const cutoffTime = now - days * 24 * 60 * 60 * 1000;

  return items.filter((item) => {
    const itemTime = new Date(item.completedAt).getTime();
    return !isNaN(itemTime) && itemTime >= cutoffTime;
  });
}

/**
 * Calculates comprehensive analytics for a user given a date filter.
 * Ensures consistent computation between /dashboard and /analytics.
 */
export function calculateStudentAnalytics(
  userId: string = 'guest',
  dateFilter: DateRangeFilter = 'all'
): AnalyticsSummary {
  // 1. Fetch raw logs from practiceStorage
  const rawQuant = getPracticeHistory('quant', userId);
  const rawReasoning = getPracticeHistory('reasoning', userId);
  const rawEnglish = getPracticeHistory('english', userId);
  const rawSectionalTests = getSectionalTestHistory(userId);

  // 2. Filter by date
  const quantAttempts = filterByDate(rawQuant, dateFilter);
  const reasoningAttempts = filterByDate(rawReasoning, dateFilter);
  const englishAttempts = filterByDate(rawEnglish, dateFilter);
  const sectionalTests = filterByDate(rawSectionalTests, dateFilter);

  // Combine subject practice attempts
  const allPracticeAttempts: PracticeAttempt[] = [
    ...quantAttempts,
    ...reasoningAttempts,
    ...englishAttempts,
  ].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  // Count distinct practice sessions (non-sectional) vs mock tests
  const regularDrills = allPracticeAttempts.filter((a) => a.testType !== 'sectional');
  const practiceSessionsCount = regularDrills.length;
  const mockTestsCount = sectionalTests.length;

  // Calculate subject-specific metrics
  const computeSubjectMetrics = (
    subject: PracticeSubject,
    subjectTitle: string,
    attempts: PracticeAttempt[]
  ): SubjectAnalytics => {
    let totalPresented = 0;
    let attemptedCount = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let totalDurationSeconds = 0;
    let timedAttemptedCount = 0;
    let timedDurationSeconds = 0;
    let sessionsCompleted = 0;
    let mockTestsCompleted = 0;

    attempts.forEach((a) => {
      totalPresented += a.totalQuestions || 0;
      const att = (a.correctCount || 0) + (a.incorrectCount || 0);
      attemptedCount += att;
      correctCount += a.correctCount || 0;
      incorrectCount += a.incorrectCount || 0;
      unansweredCount += a.unansweredCount || 0;

      if (a.testType === 'sectional') {
        mockTestsCompleted++;
      } else {
        sessionsCompleted++;
      }

      if (typeof a.durationSeconds === 'number' && a.durationSeconds > 0) {
        totalDurationSeconds += a.durationSeconds;
        if (att > 0) {
          timedAttemptedCount += att;
          timedDurationSeconds += a.durationSeconds;
        }
      }
    });

    const accuracyPercentage =
      attemptedCount > 0 ? Number(((correctCount / attemptedCount) * 100).toFixed(1)) : null;

    const avgSecondsPerQuestion =
      timedAttemptedCount > 0
        ? Math.round(timedDurationSeconds / timedAttemptedCount)
        : null;

    return {
      subject,
      subjectTitle,
      totalPresented,
      attemptedCount,
      correctCount,
      incorrectCount,
      unansweredCount,
      accuracyPercentage,
      sessionsCompleted,
      mockTestsCompleted,
      totalDurationSeconds,
      avgSecondsPerQuestion,
    };
  };

  const quantMetrics = computeSubjectMetrics('quant', 'Quantitative Aptitude', quantAttempts);
  const reasoningMetrics = computeSubjectMetrics('reasoning', 'Reasoning Ability', reasoningAttempts);
  const englishMetrics = computeSubjectMetrics('english', 'English Language', englishAttempts);

  // Overall totals
  let totalPresented = 0;
  let totalAttempted = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let totalUnanswered = 0;
  let totalDurationSeconds = 0;
  let totalTimedAttempted = 0;
  let totalTimedDuration = 0;

  allPracticeAttempts.forEach((a) => {
    totalPresented += a.totalQuestions || 0;
    const att = (a.correctCount || 0) + (a.incorrectCount || 0);
    totalAttempted += att;
    totalCorrect += a.correctCount || 0;
    totalIncorrect += a.incorrectCount || 0;
    totalUnanswered += a.unansweredCount || 0;

    if (typeof a.durationSeconds === 'number' && a.durationSeconds > 0) {
      totalDurationSeconds += a.durationSeconds;
      if (att > 0) {
        totalTimedAttempted += att;
        totalTimedDuration += a.durationSeconds;
      }
    }
  });

  const overallAccuracy =
    totalAttempted > 0 ? Number(((totalCorrect / totalAttempted) * 100).toFixed(1)) : null;

  const overallAvgSecondsPerQuestion =
    totalTimedAttempted > 0
      ? Math.round(totalTimedDuration / totalTimedAttempted)
      : null;

  const hasAnyData = allPracticeAttempts.length > 0 || sectionalTests.length > 0;

  // 3. Topic-Wise Analytics (with standard threshold >= 3 questions)
  // Aggregate attempts per topic name
  const topicMap: Record<
    string,
    {
      topicName: string;
      subject: PracticeSubject;
      attemptedCount: number;
      correctCount: number;
      incorrectCount: number;
    }
  > = {};

  allPracticeAttempts.forEach((a) => {
    // Only classify meaningful topic practice names or clean sectional topic names
    if (!a.topicName) return;
    const topicKey = `${a.subject}__${a.topicName}`;
    if (!topicMap[topicKey]) {
      topicMap[topicKey] = {
        topicName: a.topicName,
        subject: a.subject,
        attemptedCount: 0,
        correctCount: 0,
        incorrectCount: 0,
      };
    }
    const att = (a.correctCount || 0) + (a.incorrectCount || 0);
    topicMap[topicKey].attemptedCount += att;
    topicMap[topicKey].correctCount += a.correctCount || 0;
    topicMap[topicKey].incorrectCount += a.incorrectCount || 0;
  });

  const topicsList: TopicAnalyticsItem[] = Object.values(topicMap).map((t) => {
    const accuracy =
      t.attemptedCount > 0 ? Number(((t.correctCount / t.attemptedCount) * 100).toFixed(1)) : null;

    let status: 'strong' | 'needs_improvement' | 'moderate' | 'insufficient';
    let statusLabel: string;

    if (t.attemptedCount < 3) {
      status = 'insufficient';
      statusLabel = 'Insufficient Attempts (< 3 Qs)';
    } else if (accuracy !== null && accuracy >= 75) {
      status = 'strong';
      statusLabel = 'Strong Topic (≥ 75%)';
    } else if (accuracy !== null && accuracy < 60) {
      status = 'needs_improvement';
      statusLabel = 'Needs Improvement (< 60%)';
    } else {
      status = 'moderate';
      statusLabel = 'Moderate / Balanced';
    }

    return {
      topicName: t.topicName,
      subject: t.subject,
      attemptedCount: t.attemptedCount,
      correctCount: t.correctCount,
      incorrectCount: t.incorrectCount,
      accuracyPercentage: accuracy,
      status,
      statusLabel,
    };
  });

  // Sort topics by attemptedCount descending
  topicsList.sort((a, b) => b.attemptedCount - a.attemptedCount);

  const strongTopics = topicsList.filter((t) => t.status === 'strong');
  const needsImprovementTopics = topicsList.filter((t) => t.status === 'needs_improvement');
  const insufficientTopics = topicsList.filter((t) => t.status === 'insufficient');

  // 4. Performance Trend (comparing recent half of attempts to earlier half)
  let trend: PerformanceTrend = {
    hasSufficientData: false,
    earlierAccuracy: null,
    recentAccuracy: null,
    accuracyDelta: null,
    earlierAvgPace: null,
    recentAvgPace: null,
    paceDeltaSeconds: null,
    attemptCount: allPracticeAttempts.length,
  };

  // We need at least 4 attempts to compare two halves
  if (allPracticeAttempts.length >= 4) {
    // allPracticeAttempts is sorted descending by date (recent first)
    const mid = Math.floor(allPracticeAttempts.length / 2);
    const recentAttempts = allPracticeAttempts.slice(0, mid);
    const earlierAttempts = allPracticeAttempts.slice(mid);

    const calcBatch = (batch: PracticeAttempt[]) => {
      let att = 0;
      let corr = 0;
      let timedAtt = 0;
      let dur = 0;
      batch.forEach((b) => {
        const aCount = (b.correctCount || 0) + (b.incorrectCount || 0);
        att += aCount;
        corr += b.correctCount || 0;
        if (typeof b.durationSeconds === 'number' && b.durationSeconds > 0 && aCount > 0) {
          timedAtt += aCount;
          dur += b.durationSeconds;
        }
      });
      const acc = att > 0 ? Number(((corr / att) * 100).toFixed(1)) : null;
      const pace = timedAtt > 0 ? Math.round(dur / timedAtt) : null;
      return { acc, pace };
    };

    const recentStats = calcBatch(recentAttempts);
    const earlierStats = calcBatch(earlierAttempts);

    if (recentStats.acc !== null && earlierStats.acc !== null) {
      const accuracyDelta = Number((recentStats.acc - earlierStats.acc).toFixed(1));
      const paceDeltaSeconds =
        recentStats.pace !== null && earlierStats.pace !== null
          ? recentStats.pace - earlierStats.pace
          : null;

      trend = {
        hasSufficientData: true,
        earlierAccuracy: earlierStats.acc,
        recentAccuracy: recentStats.acc,
        accuracyDelta,
        earlierAvgPace: earlierStats.pace,
        recentAvgPace: recentStats.pace,
        paceDeltaSeconds,
        attemptCount: allPracticeAttempts.length,
      };
    }
  }

  // 5. Deterministic Rule-Based Recommendations
  const recommendations: RecommendationItem[] = [];

  if (!hasAnyData || totalAttempted === 0) {
    // Empty state recommendations
    recommendations.push({
      id: 'rec_diag_quant',
      type: 'diagnostic',
      title: 'Take Quantitative Aptitude Baseline Drill',
      description:
        'Establish your foundation speed and baseline accuracy with a 10-question drill in Simplification or Number Series.',
      actionText: 'Start Quant Drill',
      actionPath: '/practice/quant',
      priority: 'high',
    });
    recommendations.push({
      id: 'rec_diag_reasoning',
      type: 'diagnostic',
      title: 'Practice Speed Syllogisms & Inequalities',
      description:
        'Reasoning Ability sectional scoring relies on zero-error accuracy in Syllogisms and Inequalities before tackling puzzles.',
      actionText: 'Start Reasoning Drill',
      actionPath: '/practice/reasoning',
      priority: 'medium',
    });
    recommendations.push({
      id: 'rec_diag_planner',
      type: 'diagnostic',
      title: 'Set Up Your Daily Schedule in Study Planner',
      description:
        'Schedule your daily subject targets to maintain disciplined preparation across Prelims and Mains.',
      actionText: 'Open Study Planner',
      actionPath: '/study-planner',
      priority: 'medium',
    });
  } else {
    // 1. Weakest topic recommendation
    if (needsImprovementTopics.length > 0) {
      const weakest = needsImprovementTopics[0];
      recommendations.push({
        id: `rec_weakness_${weakest.topicName}`,
        type: 'weakness',
        title: `Strengthen ${weakest.topicName} (${weakest.accuracyPercentage}% Accuracy)`,
        description: `Your accuracy in ${weakest.topicName} is currently ${weakest.accuracyPercentage}% across ${weakest.attemptedCount} attempted questions. Practice 15-20 moderate-level drills to master solution methods and eliminate negative penalties.`,
        actionText: `Practice ${weakest.topicName}`,
        actionPath: `/practice/${weakest.subject}`,
        priority: 'high',
      });
    }

    // 2. Pacing recommendation (slow pace > 75s/Q with good accuracy >= 70%)
    if (
      overallAccuracy !== null &&
      overallAccuracy >= 70 &&
      overallAvgSecondsPerQuestion !== null &&
      overallAvgSecondsPerQuestion > 75
    ) {
      recommendations.push({
        id: 'rec_pacing_speed',
        type: 'pacing',
        title: `Calibrate Speed: Average Pace is ${overallAvgSecondsPerQuestion}s/Q`,
        description: `Your accuracy is high (${overallAccuracy}%), but your average time per question (${overallAvgSecondsPerQuestion}s) exceeds the Prelims benchmark (≤ 60s/Q). Launch timed sectional drills to improve mental math and option elimination.`,
        actionText: 'Launch Timed Sectional Drill',
        actionPath: '/mock-tests',
        priority: 'high',
      });
    }

    // 3. Subject balance recommendation
    const subjectAttemptMap = [
      { name: 'Quantitative Aptitude', count: quantMetrics.attemptedCount, path: '/practice/quant' },
      { name: 'Reasoning Ability', count: reasoningMetrics.attemptedCount, path: '/practice/reasoning' },
      { name: 'English Language', count: englishMetrics.attemptedCount, path: '/practice/english' },
    ];
    subjectAttemptMap.sort((a, b) => a.count - b.count);
    const leastAttempted = subjectAttemptMap[0];
    const mostAttempted = subjectAttemptMap[2];

    if (mostAttempted.count >= 10 && leastAttempted.count < 5) {
      recommendations.push({
        id: 'rec_balance_subjects',
        type: 'balance',
        title: `Balance Practice: Focus on ${leastAttempted.name}`,
        description: `You have attempted ${leastAttempted.count} questions in ${leastAttempted.name} versus ${mostAttempted.count} in ${mostAttempted.name}. Banking recruitments enforce individual sectional cutoffs; balance your practice allocation.`,
        actionText: `Drill ${leastAttempted.name}`,
        actionPath: leastAttempted.path,
        priority: 'medium',
      });
    }

    // 4. Mock test simulation recommendation
    if (mockTestsCount === 0 && totalAttempted >= 15) {
      recommendations.push({
        id: 'rec_take_first_mock',
        type: 'simulation',
        title: 'Take Your First Timed Sectional Test',
        description: `You have completed ${practiceSessionsCount} topic practice sessions with ${totalAttempted} questions attempted. Test your speed under strict countdown timers and negative marking (-0.25) pressure.`,
        actionText: 'Start Timed Test',
        actionPath: '/mock-tests',
        priority: 'high',
      });
    }

    // 5. Strong topic mastery recommendation
    if (strongTopics.length > 0) {
      const topTopic = strongTopics[0];
      recommendations.push({
        id: `rec_mastery_${topTopic.topicName}`,
        type: 'mastery',
        title: `Maintain Peak Mastery in ${topTopic.topicName} (${topTopic.accuracyPercentage}%)`,
        description: `You have demonstrated strong proficiency with ${topTopic.accuracyPercentage}% accuracy across ${topTopic.attemptedCount} questions. Keep sharp with one weekly revision set while investing extra hours into weaker topics.`,
        actionText: 'Review Questions',
        actionPath: `/practice/${topTopic.subject}`,
        priority: 'low',
      });
    }
  }

  return {
    dateFilter,
    hasAnyData,
    totalPresented,
    totalAttempted,
    totalCorrect,
    totalIncorrect,
    totalUnanswered,
    overallAccuracy,
    practiceSessionsCount,
    mockTestsCount,
    totalDurationSeconds,
    overallAvgSecondsPerQuestion,
    subjects: {
      quant: quantMetrics,
      reasoning: reasoningMetrics,
      english: englishMetrics,
    },
    topics: topicsList,
    strongTopics,
    needsImprovementTopics,
    insufficientTopics,
    completedMockTests: sectionalTests,
    trend,
    recommendations,
  };
}
