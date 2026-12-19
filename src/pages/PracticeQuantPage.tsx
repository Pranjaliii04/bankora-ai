/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PracticeEngine } from '../components/practice/PracticeEngine.tsx';
import {
  QUANT_TOPICS_LIST,
  QUANT_QUESTIONS_POOL,
  getQuestionsForPractice
} from '../data/quantQuestions.ts';
import { Calculator } from 'lucide-react';

export const PracticeQuantPage: React.FC = () => {
  return (
    <PracticeEngine
      subject="quant"
      subjectTitle="Quantitative Aptitude Practice"
      subjectDescription="Curated arithmetic drills, section-wise question sets, verified solutions, and performance tracking."
      sectionBadgeText="Section: Numerical / Quantitative Ability"
      icon={Calculator}
      topics={QUANT_TOPICS_LIST}
      questionsPool={QUANT_QUESTIONS_POOL}
      getQuestions={getQuestionsForPractice}
      breadcrumbs={[
        { label: 'Practice', path: '/dashboard' },
        { label: 'Quantitative Aptitude' },
      ]}
    />
  );
};
