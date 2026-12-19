/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'student';

export type QuestionSubject =
  | 'Quantitative Aptitude'
  | 'Reasoning Ability'
  | 'English Language'
  | 'General Awareness'
  | 'Banking Awareness'
  | 'Computer Knowledge';

export type QuestionDifficulty = 'Easy' | 'Moderate' | 'Difficult';

export type QuestionType =
  | 'Multiple Choice Single Answer'
  | 'Multiple Choice Multiple'
  | 'Data Interpretation'
  | 'Reading Comprehension'
  | 'Puzzle'
  | 'Fill in the Blanks';

export interface AdminQuestion {
  id: string;
  questionText: string;
  passageContext?: string;
  options: string[];
  correctOptionIndex: number;
  correctOptionText?: string;
  explanation: string;
  examCategory: string; // 'IBPS PO' | 'SBI PO' | 'IBPS Clerk' | 'SBI Clerk' | 'IBPS RRB PO' | 'IBPS RRB Clerk' | 'All Banking Exams'
  subject: QuestionSubject;
  topic: string;
  subtopic?: string;
  difficulty: QuestionDifficulty;
  questionType: QuestionType;
  sourceReference?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  isVerified: boolean;
  isAiGeneratedDraft?: boolean;
}

export interface QuestionValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export type ReviewStatus = 'Pending' | 'Approved' | 'Corrected' | 'Rejected' | 'Archived';

export interface AdminReviewItem {
  id: string;
  questionId: string;
  questionText: string;
  subject?: string;
  topic?: string;
  reason: string;
  reportedBy: string;
  reportedAt: string;
  studentComment?: string;
  status: ReviewStatus;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  auditTrail: Array<{
    adminEmail: string;
    action: string;
    timestamp: string;
    notes?: string;
  }>;
}

export type AuditEntityType =
  | 'question'
  | 'current_affairs'
  | 'exam'
  | 'user'
  | 'bulk_import'
  | 'review'
  | 'auth';

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  entityType: AuditEntityType;
  recordId: string;
  details: string;
  timestamp: string;
}

export interface AdminExamConfig {
  id: string;
  name: string;
  code: string;
  category: string;
  subjects: string[];
  topics: Record<string, string[]>;
  stages: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt?: string;
  updatedAt?: string;
  isProtected?: boolean; // Default admin root accounts cannot be deleted
}

export interface AdminOverviewStats {
  totalRegisteredUsers: number;
  totalAdmins: number;
  totalQuestions: number;
  questionsBySubject: Record<string, number>;
  questionsByDifficulty: Record<string, number>;
  totalMockTests: number;
  totalSectionalTests: number;
  currentAffairsEntries: number;
  questionsAwaitingReview: number;
  recentlyAddedOrUpdated: AdminQuestion[];
}

export interface ImportValidationSummary {
  totalProcessed: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
  records: Array<{
    rowNumber: number;
    status: 'Valid' | 'Duplicate' | 'Error';
    question?: Partial<AdminQuestion>;
    errors: string[];
  }>;
}
