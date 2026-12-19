/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticeAttempt } from '../types/practice.ts';
import { getPracticeHistory, savePracticeAttempt } from './practiceStorage.ts';

export type QuantPracticeAttempt = PracticeAttempt;

export function getQuantPracticeHistory(userId: string = 'guest'): QuantPracticeAttempt[] {
  return getPracticeHistory('quant', userId);
}

export function saveQuantPracticeAttempt(
  data: Omit<QuantPracticeAttempt, 'id' | 'completedAt' | 'subject'>
): QuantPracticeAttempt {
  return savePracticeAttempt({
    ...data,
    subject: 'quant',
  });
}
