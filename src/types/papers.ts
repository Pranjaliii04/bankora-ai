/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExamCategory =
  | 'SBI PO'
  | 'SBI Clerk'
  | 'SBI CBO'
  | 'IBPS PO'
  | 'IBPS Clerk'
  | 'IBPS SO'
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

export type ExamStage = 'Prelims' | 'Mains';

export type PaperResourceType =
  | 'Question Paper'
  | 'Answer Key & Solutions'
  | 'Memory-Based Paper'
  | 'Syllabus & Pattern Blueprint';

export type PaperAvailabilityStatus =
  | 'Available'
  | 'Archival Blueprint'
  | 'In Digitization';

export interface PaperSectionDetail {
  name: string;
  questionCount: number;
  marks: number;
  durationMinutes?: number;
  keyTopics: string[];
}

export interface PaperSampleQuestion {
  questionNumber: number;
  section: string;
  topic: string;
  difficulty?: 'Easy' | 'Moderate' | 'Difficult';
  questionText: string;
  passageContext?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface PreviousPaperRecord {
  id: string;
  examName: ExamCategory;
  examCode: string;
  year: string;
  stage: ExamStage;
  shiftInfo: string;
  subject: string;
  resourceType: PaperResourceType;
  title: string;
  subtitle: string;
  language: string;
  totalQuestions: number;
  durationMinutes: number;
  totalMarks: number;
  negativeMarking: string;
  sourceName: string;
  sourceUrl?: string; // Valid official or verified portal
  isOfficialPortal: boolean;
  availabilityStatus: PaperAvailabilityStatus;
  sections: PaperSectionDetail[];
  sampleQuestions?: PaperSampleQuestion[];
  description: string;
  officialSourceNote?: string;
}

export interface PaperFilterState {
  searchQuery: string;
  selectedExam: string;
  selectedStage: string;
  selectedYear: string;
  selectedSubject: string;
  selectedResourceType: string;
}
