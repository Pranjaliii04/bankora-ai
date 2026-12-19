/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CACategory =
  | 'Daily Current Affairs'
  | 'Weekly Revision'
  | 'Monthly Current Affairs'
  | 'Banking and Financial Awareness'
  | 'RBI and Monetary Policy'
  | 'Government Schemes'
  | 'Economy and Budget'
  | 'Appointments and Important Reports'
  | 'Awards and Honours'
  | 'National and International Events'
  | 'Important Days'
  | 'Static General Knowledge';

export const CA_CATEGORIES: CACategory[] = [
  'Daily Current Affairs',
  'Weekly Revision',
  'Monthly Current Affairs',
  'Banking and Financial Awareness',
  'RBI and Monetary Policy',
  'Government Schemes',
  'Economy and Budget',
  'Appointments and Important Reports',
  'Awards and Honours',
  'National and International Events',
  'Important Days',
  'Static General Knowledge',
];

export interface CurrentAffairsItem {
  id: string;
  category: CACategory;
  title: string;
  summary: string;
  keyFacts: string[];
  eventDate: string; // Event or announcement date
  publicationDate: string; // Official publication date
  whyItMatters: string; // Specific relevance for Indian banking examinations (Prelims/Mains/Interviews)
  sourceName: string; // Official agency/publisher (RBI, PIB, Ministry of Finance, SEBI, NPCI)
  sourceUrl: string; // Verified working official URL
  memoryAid: string; // Mnemonic or high-yield retention formula
  tags: string[];
  monthYear: string; // e.g. "October 2024", "November 2024"
  isBookmarked?: boolean;
}

export interface CAQuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  sourceName: string;
  sourceUrl: string;
  eventDate: string;
}

export interface CAQuiz {
  id: string;
  title: string;
  category: CACategory;
  description: string;
  questions: CAQuizQuestion[];
  timeLimitMinutes?: number;
}

export interface CAQuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  userId: string;
  completedAt: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
  score: number;
  maxScore: number;
  answers: Record<string, number>;
}
