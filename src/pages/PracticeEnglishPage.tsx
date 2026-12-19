/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PracticeEngine } from '../components/practice/PracticeEngine.tsx';
import {
  ENGLISH_TOPICS_LIST,
  ENGLISH_QUESTIONS_POOL,
  getEnglishQuestionsForPractice,
} from '../data/englishQuestions.ts';
import { BookOpen } from 'lucide-react';

export const PracticeEnglishPage: React.FC = () => {
  return (
    <PracticeEngine
      subject="english"
      subjectTitle="English Language Practice"
      subjectDescription="Reading comprehension passages, cloze tests, error detection rules, para jumbles, and vocabulary drills with verified step-by-step explanations."
      sectionBadgeText="Section: English Language Proficiency"
      icon={BookOpen}
      topics={ENGLISH_TOPICS_LIST}
      questionsPool={ENGLISH_QUESTIONS_POOL}
      getQuestions={getEnglishQuestionsForPractice}
      breadcrumbs={[
        { label: 'Practice', path: '/dashboard' },
        { label: 'English Language' },
      ]}
    />
  );
};
