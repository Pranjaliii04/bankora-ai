/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PracticeDifficulty = 'Easy' | 'Moderate' | 'Difficult';

export type PracticeSubject = 'quant' | 'reasoning' | 'english';

export type ExamStage = 'prelims' | 'mains';

export interface PracticeQuestion {
  id: string;
  topicId: string;
  topicName: string;
  sectionName?: string;
  difficulty: PracticeDifficulty;
  questionText: string;
  passageContext?: string; // Optional context or conditions (e.g. for Puzzles/DI/RC)
  options: string[]; // exactly 4 options
  correctOptionIndex: number; // 0, 1, 2, 3
  explanation: string;
}

export interface PracticeTopicInfo {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  weightage: string;
}

export interface PracticeAttempt {
  id: string;
  userId: string;
  subject: PracticeSubject;
  topicId: string;
  topicName: string;
  difficulty: PracticeDifficulty;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  durationSeconds: number;
  completedAt: string; // ISO 8601
  testType?: 'practice' | 'sectional';
  stage?: ExamStage;
  score?: number;
  maxScore?: number;
}

export interface SectionalTestConfig {
  id: string;
  title: string;
  subject: PracticeSubject;
  stage: ExamStage;
  defaultQuestionCount: number;
  availableQuestionCounts: number[];
  defaultDurationMinutes: number;
  availableDurationsMinutes: number[];
  markingScheme: {
    correctMark: number;
    negativeMark: number;
  };
  description: string;
  instructions: string[];
}

export interface QuestionReviewItem {
  questionId: string;
  questionText: string;
  passageContext?: string;
  topicName: string;
  difficulty: PracticeDifficulty;
  options: string[];
  selectedOptionIndex: number | null;
  selectedOptionText?: string | null;
  correctOptionIndex: number;
  correctOptionText?: string;
  isCorrect: boolean;
  isVerified?: boolean;
  verificationMessage?: string;
  markingStatus?: 'correct' | 'incorrect' | 'skipped' | 'unverified';
  explanation: string;
}

export interface SectionalTestAttempt {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  subject: PracticeSubject | 'composite';
  stage: ExamStage;
  examCode?: string;
  sourcePaperId?: string;
  sourcePaperTitle?: string;
  difficultyLevel?: 'Easy' | 'Moderate' | 'Difficult' | 'Mixed' | 'Progressive';
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  unverifiedCount?: number;
  accuracyPercentage: number;
  score: number;
  maxScore: number;
  markingScheme: {
    correctMark: number;
    negativeMark: number;
  };
  durationSeconds: number;
  timeTakenSeconds: number;
  completedAt: string; // ISO 8601
  submittedDueToTimeout?: boolean;
  questionReviews: QuestionReviewItem[];
}

export interface ActiveTestSession {
  testId: string;
  testTitle: string;
  subject: PracticeSubject | 'composite';
  stage: ExamStage;
  examCode?: string;
  sourcePaperId?: string;
  sourcePaperTitle?: string;
  sections?: string[];
  difficultyLevel?: 'Easy' | 'Moderate' | 'Difficult' | 'Mixed' | 'Progressive';
  totalDurationSeconds: number;
  startedAtTimestamp: number;
  expiresAtTimestamp: number;
  questions: PracticeQuestion[];
  userAnswers: Record<string, number>; // questionId -> selectedOptionIndex
  markedForReview: Record<string, boolean>; // questionId -> boolean
  currentQuestionIndex: number;
  markingScheme: {
    correctMark: number;
    negativeMark: number;
  };
  submitted: boolean;
  isPaused?: boolean;
  pausedRemainingSeconds?: number;
  pausedAtTimestamp?: number;
}
