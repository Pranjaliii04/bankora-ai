/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

export type FeedbackCategory =
  | '6-Month Free Experiment'
  | 'Exam Content'
  | 'Mock Tests'
  | 'Language / Translation'
  | 'AI Assistant'
  | 'Feature Request'
  | 'Bug Report';

export type FeedbackStatus = 'new' | 'reviewed' | 'resolved';

export interface StudentFeedbackRecord {
  id: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  category: FeedbackCategory;
  targetExam?: string;
  rating: number;
  comment: string;
  language: string;
  status: FeedbackStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface PublicFeedbackItem {
  id: string;
  userName: string;
  category: FeedbackCategory;
  targetExam?: string;
  rating: number;
  comment: string;
  language: string;
  createdAt: string;
}

export const ALLOWED_FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  '6-Month Free Experiment',
  'Exam Content',
  'Mock Tests',
  'Language / Translation',
  'AI Assistant',
  'Feature Request',
  'Bug Report',
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLED_DATA_DIR = path.join(__dirname, '..', '..', 'data', 'admin_store');
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'bankora_admin_store')
  : BUNDLED_DATA_DIR;

const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');

function ensureDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Failed to ensure feedback directory:', err);
  }
}

function readFeedbackFile(): StudentFeedbackRecord[] {
  try {
    if (fs.existsSync(FEEDBACK_FILE)) {
      const raw = fs.readFileSync(FEEDBACK_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (err) {
    console.error('Error reading feedback store:', err);
  }
  return [];
}

function writeFeedbackFile(records: StudentFeedbackRecord[]): void {
  ensureDir();
  try {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(records, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing feedback store:', err);
  }
}

export function addStudentFeedback(input: {
  userId?: string;
  userName: string;
  userEmail?: string;
  category: FeedbackCategory;
  targetExam?: string;
  rating: number;
  comment: string;
  language?: string;
}): StudentFeedbackRecord {
  const all = readFeedbackFile();
  const record: StudentFeedbackRecord = {
    id: `fb_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
    userId: input.userId?.trim().slice(0, 80),
    userName: input.userName.trim().slice(0, 80),
    userEmail: input.userEmail ? input.userEmail.trim().toLowerCase().slice(0, 120) : undefined,
    category: input.category,
    targetExam: input.targetExam?.trim().slice(0, 60) || undefined,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    comment: input.comment.trim().slice(0, 1500),
    language: (input.language || 'en').trim().slice(0, 12),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  writeFeedbackFile([record, ...all]);
  return record;
}

export function getPublicFeedbackSummary(): {
  totalCount: number;
  averageRating: number | null;
  recentReviews: PublicFeedbackItem[];
} {
  const all = readFeedbackFile();
  const totalCount = all.length;
  const averageRating =
    totalCount > 0
      ? Number((all.reduce((sum, item) => sum + item.rating, 0) / totalCount).toFixed(1))
      : null;

  const recentReviews: PublicFeedbackItem[] = all.slice(0, 12).map((item) => ({
    id: item.id,
    userName: item.userName,
    category: item.category,
    targetExam: item.targetExam,
    rating: item.rating,
    comment: item.comment,
    language: item.language,
    createdAt: item.createdAt,
  }));

  return {
    totalCount,
    averageRating,
    recentReviews,
  };
}

export function getAllFeedbackForAdmin(): StudentFeedbackRecord[] {
  return readFeedbackFile();
}

export function updateFeedbackStatus(id: string, status: FeedbackStatus): StudentFeedbackRecord | null {
  const all = readFeedbackFile();
  const idx = all.findIndex((f) => f.id === id);
  if (idx === -1) return null;

  const updated: StudentFeedbackRecord = {
    ...all[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updated;
  writeFeedbackFile(all);
  return updated;
}
