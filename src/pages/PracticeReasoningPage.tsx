/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PracticeEngine } from '../components/practice/PracticeEngine.tsx';
import {
  REASONING_TOPICS_LIST,
  REASONING_QUESTIONS_POOL,
  getReasoningQuestionsForPractice
} from '../data/reasoningQuestions.ts';
import { Brain } from 'lucide-react';

export const PracticeReasoningPage: React.FC = () => {
  return (
    <PracticeEngine
      subject="reasoning"
      subjectTitle="Reasoning Ability Practice"
      subjectDescription="Puzzles, seating arrangements, syllogisms, inequalities, and analytical reasoning drills with verified step-by-step solutions."
      sectionBadgeText="Section: Reasoning & Logical Ability"
      icon={Brain}
      topics={REASONING_TOPICS_LIST}
      questionsPool={REASONING_QUESTIONS_POOL}
      getQuestions={getReasoningQuestionsForPractice}
      breadcrumbs={[
        { label: 'Practice', path: '/dashboard' },
        { label: 'Reasoning Ability' },
      ]}
    />
  );
};
