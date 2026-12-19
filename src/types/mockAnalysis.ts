/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeDifficulty, PracticeSubject, QuestionReviewItem, SectionalTestAttempt } from './practice.ts';
import { StudentTarget } from './targetCoach.ts';

export interface TopicPerformanceMetric {
  topicName: string;
  subject?: PracticeSubject;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
  status: 'strong' | 'needs_improvement' | 'moderate' | 'insufficient_sample';
}

export interface DifficultyPerformanceMetric {
  difficulty: PracticeDifficulty;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
}

export interface SectionBreakdownMetric {
  subject: PracticeSubject | string;
  subjectTitle: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  score: number;
  maxScore: number;
  accuracyPercentage: number;
}

export interface MockPerformanceDiagnosis {
  strongestArea: { name: string; accuracy: number; sampleSize: number } | null;
  weakestArea: { name: string; accuracy: number; sampleSize: number } | null;
  lowAccuracyTopics: TopicPerformanceMetric[];
  trapQuestions: Array<{
    questionId: string;
    questionText: string;
    topicName: string;
    difficulty: PracticeDifficulty;
    userAnswer: string;
    correctAnswer: string;
    timeSpentSeconds?: number;
  }>;
  skippedQuestionsCount: number;
  speedAccuracyDiagnosis: {
    speedStatus: 'Fast' | 'Balanced' | 'Slow';
    accuracyStatus: 'High' | 'Moderate' | 'Low';
    avgSecondsPerAttemptedQ: number;
    summary: string;
  };
  negativeMarkPenalty: number;
  targetComparison: {
    hasTarget: boolean;
    targetScore: number | null;
    currentScore: number;
    scoreGap: number | null;
    isScaleCompatible: boolean;
    scaleNote?: string;
    daysRemaining: number | null;
    targetMilestoneMessage: string;
  };
  historicalComparison?: {
    hasComparison: boolean;
    previousAttemptId?: string;
    scoreDelta: number;
    accuracyDelta: number;
    timeDeltaSeconds: number;
    improvedTopics: string[];
    declinedTopics: string[];
    isPreliminary: boolean;
  };
  isPreliminary: boolean;
}

export interface AiMockCoachCommentary {
  whatWentWell: string[];
  whereLostMarks: string[];
  prioritizedTopics: string[];
  speedAccuracyBalance: string;
  nextMockAdvice: string;
  nextTargetStep: string;
  modelUsed: string;
  isLiveAi: boolean;
  generatedAt: string;
}

export interface ImprovementPlanTask {
  id: string;
  title: string;
  subject: string;
  topicName: string;
  durationMinutes: number;
  priority: 'High' | 'Medium' | 'Low';
  questionTarget: number;
  taskType: 'practice' | 'revision' | 'sectional';
  notes: string;
  reason: string;
  included: boolean; // student can toggle before adding to planner
}

export interface PersonalizedImprovementPlan {
  id: string;
  attemptId: string;
  generatedAt: string;
  targetExam: string;
  topPriorities: Array<{
    priorityRank: number;
    title: string;
    subject: string;
    topicName: string;
    targetScoreLift: string;
    rationale: string;
  }>;
  recommendedTasks: ImprovementPlanTask[];
  nextMockRecommendation: {
    recommendedDateDaysFromNow: number;
    condition: string;
  };
  targetProgressImpact: string;
}
