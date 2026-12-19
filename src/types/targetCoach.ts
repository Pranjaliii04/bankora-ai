/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TaskSubject } from '../context/TaskContext.tsx';

export type TargetExam =
  | 'IBPS PO'
  | 'IBPS Clerk'
  | 'IBPS SO'
  | 'SBI PO'
  | 'SBI Clerk'
  | 'SBI CBO'
  | 'IBPS RRB PO'
  | 'IBPS RRB Clerk'
  | 'IDBI JAM'
  | 'RBI Grade B'
  | 'RBI Grade A'
  | 'RBI Assistant'
  | 'NABARD Grade A'
  | 'SEBI Grade A'
  | 'SIDBI Grade A'
  | 'NICL AO'
  | 'NICL Assistant'
  | 'NIACL AO'
  | 'NIACL Assistant'
  | 'LIC AAO'
  | 'LIC ADO'
  | 'OICL AO'
  | 'UIIC AO'
  | 'GIC Scale I';

export type TargetStage = 'Prelims' | 'Mains' | 'Both';

export type PreparationLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type WeakSubject =
  | 'Quantitative Aptitude'
  | 'Reasoning Ability'
  | 'English Language'
  | 'General Awareness'
  | 'Computer Knowledge';

export type TargetOutcome =
  | 'Improve speed'
  | 'Improve accuracy'
  | 'Clear the exam'
  | 'Improve overall performance';

export interface StudentTarget {
  id: string;
  userId: string;
  examName: TargetExam;
  stage: TargetStage;
  targetScore: number;
  maxMarks: number;
  targetExamDate?: string; // YYYY-MM-DD
  currentMockScore?: number | null;
  dailyHours: number;
  preparationLevel: PreparationLevel;
  weakSubjects: WeakSubject[];
  targetOutcome: TargetOutcome;
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface PlannedTaskItem {
  id: string;
  title: string;
  subject: TaskSubject;
  durationMinutes: number;
  priority: 'High' | 'Medium' | 'Low';
  notes: string;
  topicName?: string;
}

export interface WeeklyMilestone {
  weekNumber: number;
  title: string;
  targetDescription: string;
  benchmark: string;
}

export interface RevisionScheduleItem {
  phase: string;
  frequency: string;
  focus: string;
}

export interface GeneratedStudyPlan {
  id: string;
  targetId: string;
  generatedAt: string;
  scoreGap: number | null;
  daysRemaining: number | null;
  feasibilityRating: 'Realistic' | 'Aggressive' | 'Requires Urgent Pacing' | 'Diagnostic Baseline Needed';
  strategicSummary: string;
  subjectAllocation: {
    quantPercent: number;
    reasoningPercent: number;
    englishPercent: number;
    otherPercent?: number;
  };
  dailyTaskBlueprint: PlannedTaskItem[];
  weeklyMilestones: WeeklyMilestone[];
  revisionAndMockSchedule: RevisionScheduleItem[];
  priorityRationale: string;
  disclaimer: string;
  modelUsed?: string;
}
