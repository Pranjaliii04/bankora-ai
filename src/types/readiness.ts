/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TargetExam, TargetStage } from './targetCoach.ts';

export type ReadinessCategory =
  | 'Insufficient Data'
  | 'Building Foundations'
  | 'Progressing'
  | 'Approaching Target'
  | 'Target Performance Demonstrated in Practice';

export interface SectionReadinessItem {
  subjectKey: 'quant' | 'reasoning' | 'english';
  subjectName: string;
  accuracyPercentage: number | null;
  questionsAttempted: number;
  averagePaceSeconds: number | null;
  status: 'Strong' | 'Average' | 'Needs Improvement' | 'Insufficient Data';
  scoreContribution?: number;
  maxMarks: number;
  recommendation: string;
}

export interface ScoreTrendPoint {
  testId: string;
  testTitle: string;
  score: number;
  maxScore: number;
  percentageScore: number;
  accuracyPercentage: number;
  date: string;
  timeTakenSeconds: number;
}

export interface ReadinessNextStepItem {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  subject: string;
  title: string;
  durationMinutes: number;
  reason: string;
  suggestedAction: string;
  selected?: boolean;
}

export interface ExamReadinessReport {
  examName: TargetExam;
  stage: TargetStage;
  readinessScore: number; // 0 to 100
  readinessCategory: ReadinessCategory;
  isPreliminary: boolean; // True if only 1 test completed
  hasSufficientData: boolean; // False if 0 completed mock tests
  mockTestsCompletedCount: number;
  totalQuestionsAttempted: number;
  overallAccuracy: number | null;
  averagePaceSeconds: number | null;
  latestScore: number | null;
  latestMaxMarks: number | null;
  latestCompletedDate: string | null;
  syllabusCoverage: {
    percentage: number;
    completedTopics: number;
    totalTopics: number;
    isAvailable: boolean;
    statusLabel: string;
  };
  targetScore: number | null;
  targetMaxMarks: number | null;
  scoreGap: number | null; // targetScore - latestScore
  cutoffBenchmark: number; // Estimated cutoff
  scoreTrend: 'improving' | 'declining' | 'stable' | 'insufficient_history';
  trendDelta: number; // Difference between recent tests
  scoreHistory: ScoreTrendPoint[];
  sections: {
    quant: SectionReadinessItem;
    reasoning: SectionReadinessItem;
    english: SectionReadinessItem;
  };
  strengths: string[];
  priorityGaps: string[];
  nextStepsPlan: ReadinessNextStepItem[];
  coachSummary: string;
}

export interface CoachChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isGenerating?: boolean;
  isLiveAi?: boolean;
  model?: string;
}
