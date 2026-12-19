/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TaskSubject, TaskPriority } from '../context/TaskContext.tsx';
import { TargetExam, TargetStage } from './targetCoach.ts';

export interface DailyCoachTask {
  id: string;
  title: string;
  subject: TaskSubject;
  topicName: string;
  durationMinutes: number;
  priority: TaskPriority;
  questionTarget: number; // e.g. 20 Qs
  revisionOrMockRecommendation?: string; // e.g. "Sectional Speed Drill", "Formula Flashcards", "Prelims Mini Mock"
  notes?: string;
  completed: boolean;
  completedAt?: string;
  taskContextId?: string; // synced ID in TaskContext
  isCustom?: boolean;
}

export interface TodayStudyPlan {
  id: string;
  userId: string;
  dateStr: string; // YYYY-MM-DD
  targetId?: string;
  targetExam?: TargetExam | string;
  targetStage?: TargetStage | string;
  availableHours: number; // e.g. 1, 1.5, 2, 3, 4
  totalPlannedMinutes: number;
  isPaused: boolean;
  tasks: DailyCoachTask[];
  generatedAt: string;
  recommendationReason: string;
  nextActionTaskId?: string;
  source: 'ai' | 'engine' | 'custom';
}

export interface TodayPracticeMetrics {
  questionsAttempted: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  accuracyPercentage: number | null; // null if 0 attempted
  minutesPracticed: number;
  sessionsCompleted: number;
}
