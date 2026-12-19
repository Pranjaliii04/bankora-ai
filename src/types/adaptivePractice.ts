/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeDifficulty, PracticeSubject, ExamStage, QuestionReviewItem } from './practice.ts';
import { TargetExam, TargetStage } from './targetCoach.ts';

export type AdaptivePracticeMode = 'study' | 'test';

export interface AdaptiveConfig {
  exam: TargetExam;
  stage: TargetStage;
  subject: PracticeSubject;
  topicId: string; // 'all' or specific topic ID
  baselineDifficulty: PracticeDifficulty;
  questionCount: number;
  timeLimitMinutes: number; // 0 for untimed, or e.g. 5, 10, 15, 20
  practiceMode: AdaptivePracticeMode;
}

export interface AdaptivePerformanceDiagnosis {
  historicalAttemptsCount: number;
  historicalAccuracy: number | null;
  averagePaceSeconds: number | null;
  diagnosisLabel: string;
  diagnosisReason: string;
  recommendedDifficulty: PracticeDifficulty;
  recommendedTimeMinutes: number;
  dataSufficiency: 'sufficient' | 'limited' | 'none';
  recentPaceStatus?: 'fast' | 'optimal' | 'slow';
}

export interface InSessionAdaptationEvent {
  questionNumber: number;
  previousDifficulty: PracticeDifficulty;
  newDifficulty: PracticeDifficulty;
  reason: string;
  timestamp: string;
}

export interface AdaptiveSessionSummary {
  attemptId: string;
  userId: string;
  exam: TargetExam;
  stage: TargetStage;
  subject: PracticeSubject;
  subjectTitle: string;
  topicId: string;
  topicName: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  durationSeconds: number;
  averageTimePerAttemptSeconds: number;
  startingDifficulty: PracticeDifficulty;
  endingDifficulty: PracticeDifficulty;
  difficultyBreakdown: {
    Easy: { presented: number; attempted: number; correct: number };
    Moderate: { presented: number; attempted: number; correct: number };
    Difficult: { presented: number; attempted: number; correct: number };
  };
  topicBreakdown: Record<
    string,
    { topicName: string; presented: number; attempted: number; correct: number }
  >;
  nextRecommendedDifficulty: PracticeDifficulty;
  recommendedNextStep: string;
  suggestedRevisionTopics: string[];
  adaptationEvents: InSessionAdaptationEvent[];
  questionReviews: QuestionReviewItem[];
  completedAt: string;
}

export interface AdaptiveCoachMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isLiveAi?: boolean;
  model?: string;
}
