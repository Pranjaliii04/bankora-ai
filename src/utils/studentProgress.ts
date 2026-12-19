/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getPracticeHistory, getSectionalTestHistory } from './practiceStorage.ts';
import { StudyTask } from '../context/TaskContext.tsx';
import { getValidSyllabusCatalog, SyllabusTopicDefinition } from './syllabusCatalog.ts';

export interface SubjectSyllabusProgress {
  subjectName: string;
  completedTopicsCount: number;
  totalTopicsCount: number;
  percentage: number;
  attemptedTopicNames: string[];
  totalQuestionsAttempted: number;
  latestAccuracy: number | null;
  statusLabel: string;
}

export interface StudentSyllabusOverview {
  isAvailable: boolean;
  unavailableMessage?: string;
  overallPercentage: number;
  totalCompletedTopics: number;
  totalSyllabusTopics: number;
  hasAnyActivity: boolean;
  summaryText: string;
  modulesSummary: {
    completedModules: number;
    totalModules: number;
    statusText: string;
  };
  subjects: {
    quant: SubjectSyllabusProgress;
    reasoning: SubjectSyllabusProgress;
    english: SubjectSyllabusProgress;
    generalAwareness: SubjectSyllabusProgress;
  };
}

export interface StudentStreakInfo {
  currentStreak: number;
  hasStreak: boolean;
  activeDatesCount: number;
  lastActiveDate: string | null;
  displayLabel: string;
  subText: string;
}

/**
 * Calculates genuine syllabus coverage strictly from authentic student practice records and study tasks.
 * Formula: Completed syllabus topics / Total valid syllabus topics * 100.
 * If 0 topics practiced, returns 0% with clear empty state indicators.
 * If no valid syllabus catalog exists, reports "Syllabus progress unavailable."
 */
export function getAuthenticSyllabusProgress(
  userId: string = 'guest',
  tasks: StudyTask[] = [],
  examName: string = 'sbi-po',
  stage: 'prelims' | 'mains' | 'both' = 'prelims'
): StudentSyllabusOverview {
  const catalog = getValidSyllabusCatalog(examName, stage);

  // If no valid syllabus catalog exists for this exam
  if (!catalog || catalog.length === 0) {
    return {
      isAvailable: false,
      unavailableMessage: 'Syllabus progress unavailable.',
      overallPercentage: 0,
      totalCompletedTopics: 0,
      totalSyllabusTopics: 0,
      hasAnyActivity: false,
      summaryText: 'Syllabus progress unavailable.',
      modulesSummary: {
        completedModules: 0,
        totalModules: 0,
        statusText: 'Practice modules unavailable.',
      },
      subjects: {
        quant: {
          subjectName: 'Quantitative Aptitude',
          completedTopicsCount: 0,
          totalTopicsCount: 0,
          percentage: 0,
          attemptedTopicNames: [],
          totalQuestionsAttempted: 0,
          latestAccuracy: null,
          statusLabel: 'Syllabus progress unavailable.',
        },
        reasoning: {
          subjectName: 'Reasoning Ability',
          completedTopicsCount: 0,
          totalTopicsCount: 0,
          percentage: 0,
          attemptedTopicNames: [],
          totalQuestionsAttempted: 0,
          latestAccuracy: null,
          statusLabel: 'Syllabus progress unavailable.',
        },
        english: {
          subjectName: 'English Language',
          completedTopicsCount: 0,
          totalTopicsCount: 0,
          percentage: 0,
          attemptedTopicNames: [],
          totalQuestionsAttempted: 0,
          latestAccuracy: null,
          statusLabel: 'Syllabus progress unavailable.',
        },
        generalAwareness: {
          subjectName: 'General & Banking Awareness',
          completedTopicsCount: 0,
          totalTopicsCount: 0,
          percentage: 0,
          attemptedTopicNames: [],
          totalQuestionsAttempted: 0,
          latestAccuracy: null,
          statusLabel: 'Syllabus progress unavailable.',
        },
      },
    };
  }

  const quantAttempts = getPracticeHistory('quant', userId);
  const reasoningAttempts = getPracticeHistory('reasoning', userId);
  const englishAttempts = getPracticeHistory('english', userId);

  // Filter topics by subject from the authentic catalog
  const quantCatalog = catalog.filter((t) => t.subject === 'quant');
  const reasoningCatalog = catalog.filter((t) => t.subject === 'reasoning');
  const englishCatalog = catalog.filter((t) => t.subject === 'english');
  const gaCatalog = catalog.filter((t) => t.subject === 'generalAwareness');

  // Defined completion criterion:
  // A topic is completed IF AND ONLY IF:
  // 1. The student has actually attempted a practice session for that topic (with at least 5 questions attempted)
  // OR 2. For General Awareness, a study task matching that topic has been completed.
  const isTopicCompleted = (topic: SyllabusTopicDefinition): boolean => {
    if (topic.subject === 'quant') {
      return quantAttempts.some(
        (a) =>
          (a.topicName.toLowerCase().includes(topic.name.toLowerCase()) ||
            topic.name.toLowerCase().includes(a.topicName.toLowerCase())) &&
          (a.totalQuestions >= 5 || a.correctCount + a.incorrectCount >= 5)
      );
    }
    if (topic.subject === 'reasoning') {
      return reasoningAttempts.some(
        (a) =>
          (a.topicName.toLowerCase().includes(topic.name.toLowerCase()) ||
            topic.name.toLowerCase().includes(a.topicName.toLowerCase())) &&
          (a.totalQuestions >= 5 || a.correctCount + a.incorrectCount >= 5)
      );
    }
    if (topic.subject === 'english') {
      return englishAttempts.some(
        (a) =>
          (a.topicName.toLowerCase().includes(topic.name.toLowerCase()) ||
            topic.name.toLowerCase().includes(a.topicName.toLowerCase())) &&
          (a.totalQuestions >= 5 || a.correctCount + a.incorrectCount >= 5)
      );
    }
    if (topic.subject === 'generalAwareness') {
      return tasks.some(
        (t) =>
          t.completed &&
          (t.title.toLowerCase().includes(topic.name.toLowerCase()) ||
            topic.name.toLowerCase().includes(t.title.toLowerCase()))
      );
    }
    return false;
  };

  const completedQuantTopics = quantCatalog.filter(isTopicCompleted);
  const completedReasoningTopics = reasoningCatalog.filter(isTopicCompleted);
  const completedEnglishTopics = englishCatalog.filter(isTopicCompleted);
  const completedGaTopics = gaCatalog.filter(isTopicCompleted);

  const quantTotal = quantCatalog.length;
  const reasoningTotal = reasoningCatalog.length;
  const englishTotal = englishCatalog.length;
  const gaTotal = gaCatalog.length;

  const quantCount = completedQuantTopics.length;
  const reasoningCount = completedReasoningTopics.length;
  const englishCount = completedEnglishTopics.length;
  const gaCount = completedGaTopics.length;

  const totalCompletedTopics = quantCount + reasoningCount + englishCount + gaCount;
  const totalSyllabusTopics = catalog.length;

  // Formula: Completed syllabus topics / Total valid syllabus topics * 100
  const overallPercentage =
    totalSyllabusTopics > 0 ? Math.round((totalCompletedTopics / totalSyllabusTopics) * 100) : 0;

  const quantQuestionsCount = quantAttempts.reduce((acc, a) => acc + (a.totalQuestions || 0), 0);
  const quantLatestAcc = quantAttempts.length > 0 ? quantAttempts[0].accuracyPercentage : null;

  const reasoningQuestionsCount = reasoningAttempts.reduce((acc, a) => acc + (a.totalQuestions || 0), 0);
  const reasoningLatestAcc = reasoningAttempts.length > 0 ? reasoningAttempts[0].accuracyPercentage : null;

  const englishQuestionsCount = englishAttempts.reduce((acc, a) => acc + (a.totalQuestions || 0), 0);
  const englishLatestAcc = englishAttempts.length > 0 ? englishAttempts[0].accuracyPercentage : null;

  const hasAnyActivity =
    quantAttempts.length > 0 ||
    reasoningAttempts.length > 0 ||
    englishAttempts.length > 0 ||
    tasks.some((t) => t.completed);

  const summaryText =
    totalCompletedTopics > 0
      ? `${totalCompletedTopics} of ${totalSyllabusTopics} topics completed (${overallPercentage}%)`
      : `0 of ${totalSyllabusTopics} topics completed (0%)`;

  // Real module count: Each valid topic is an available practice module
  const totalPracticeModules = totalSyllabusTopics;
  const completedPracticeModules = totalCompletedTopics;

  const modulesStatusText =
    completedPracticeModules > 0
      ? `${completedPracticeModules} of ${totalPracticeModules} practice modules completed`
      : `0 of ${totalPracticeModules} practice modules completed`;

  return {
    isAvailable: true,
    overallPercentage,
    totalCompletedTopics,
    totalSyllabusTopics,
    hasAnyActivity,
    summaryText,
    modulesSummary: {
      completedModules: completedPracticeModules,
      totalModules: totalPracticeModules,
      statusText: modulesStatusText,
    },
    subjects: {
      quant: {
        subjectName: 'Quantitative Aptitude',
        completedTopicsCount: quantCount,
        totalTopicsCount: quantTotal,
        percentage: quantTotal > 0 ? Math.round((quantCount / quantTotal) * 100) : 0,
        attemptedTopicNames: completedQuantTopics.map((t) => t.name),
        totalQuestionsAttempted: quantQuestionsCount,
        latestAccuracy: quantLatestAcc,
        statusLabel:
          quantCount > 0
            ? `${quantCount} / ${quantTotal} Topics Practiced (${Math.round((quantCount / quantTotal) * 100)}%)`
            : `0 / ${quantTotal} Topics Practiced (0%)`,
      },
      reasoning: {
        subjectName: 'Reasoning Ability',
        completedTopicsCount: reasoningCount,
        totalTopicsCount: reasoningTotal,
        percentage: reasoningTotal > 0 ? Math.round((reasoningCount / reasoningTotal) * 100) : 0,
        attemptedTopicNames: completedReasoningTopics.map((t) => t.name),
        totalQuestionsAttempted: reasoningQuestionsCount,
        latestAccuracy: reasoningLatestAcc,
        statusLabel:
          reasoningCount > 0
            ? `${reasoningCount} / ${reasoningTotal} Topics Practiced (${Math.round((reasoningCount / reasoningTotal) * 100)}%)`
            : `0 / ${reasoningTotal} Topics Practiced (0%)`,
      },
      english: {
        subjectName: 'English Language',
        completedTopicsCount: englishCount,
        totalTopicsCount: englishTotal,
        percentage: englishTotal > 0 ? Math.round((englishCount / englishTotal) * 100) : 0,
        attemptedTopicNames: completedEnglishTopics.map((t) => t.name),
        totalQuestionsAttempted: englishQuestionsCount,
        latestAccuracy: englishLatestAcc,
        statusLabel:
          englishTotal > 0
            ? englishCount > 0
              ? `${englishCount} / ${englishTotal} Topics Practiced (${Math.round((englishCount / englishTotal) * 100)}%)`
              : `0 / ${englishTotal} Topics Practiced (0%)`
            : 'Not in RRB Prelims Pattern',
      },
      generalAwareness: {
        subjectName: 'General & Banking Awareness (Mains)',
        completedTopicsCount: gaCount,
        totalTopicsCount: gaTotal,
        percentage: gaTotal > 0 ? Math.round((gaCount / gaTotal) * 100) : 0,
        attemptedTopicNames: completedGaTopics.map((t) => t.name),
        totalQuestionsAttempted: tasks.filter((t) => t.completed && t.subject === 'General Awareness and Current Affairs').length,
        latestAccuracy: null,
        statusLabel:
          gaTotal > 0
            ? gaCount > 0
              ? `${gaCount} / ${gaTotal} Topics Covered in Planner (${Math.round((gaCount / gaTotal) * 100)}%)`
              : `0 / ${gaTotal} Topics Covered in Planner (0%)`
            : 'Mains Only Curriculum',
      },
    },
  };
}

/**
 * Calculates genuine consecutive streak from actual activity timestamps.
 * No fabricated streaks ("14 Days") when the student has not completed consecutive activity.
 */
export function getAuthenticStreak(
  userId: string = 'guest',
  tasks: StudyTask[] = []
): StudentStreakInfo {
  const dates = new Set<string>();

  const quant = getPracticeHistory('quant', userId);
  const reasoning = getPracticeHistory('reasoning', userId);
  const english = getPracticeHistory('english', userId);
  const sectionals = getSectionalTestHistory(userId);

  [...quant, ...reasoning, ...english].forEach((p) => {
    if (p.completedAt) {
      dates.add(p.completedAt.split('T')[0]);
    }
  });

  sectionals.forEach((s) => {
    if (s.completedAt) {
      dates.add(s.completedAt.split('T')[0]);
    }
  });

  tasks
    .filter((t) => t.completed)
    .forEach((t) => {
      if (t.updatedAt) {
        dates.add(t.updatedAt.split('T')[0]);
      } else if (t.date) {
        dates.add(t.date);
      }
    });

  if (dates.size === 0) {
    return {
      currentStreak: 0,
      hasStreak: false,
      activeDatesCount: 0,
      lastActiveDate: null,
      displayLabel: '0 Days',
      subText: 'No streak yet — complete your first session today',
    };
  }

  // Check backwards from today
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let streak = 0;
  let checkDate = new Date(today);

  // If user was active today, count backwards from today.
  // If not active today, but active yesterday, start streak from yesterday.
  if (dates.has(todayStr)) {
    streak = 1;
    checkDate.setDate(checkDate.getDate() - 1);
  } else if (dates.has(yesterdayStr)) {
    streak = 1;
    checkDate = new Date(yesterday);
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    // Neither today nor yesterday had activity => current streak is 0
    return {
      currentStreak: 0,
      hasStreak: false,
      activeDatesCount: dates.size,
      lastActiveDate: Array.from(dates).sort().reverse()[0] || null,
      displayLabel: '0 Days',
      subText: 'No streak yet — complete your first session today',
    };
  }

  // Count backwards day by day
  while (true) {
    const dStr = checkDate.toISOString().split('T')[0];
    if (dates.has(dStr)) {
      streak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    currentStreak: streak,
    hasStreak: streak > 0,
    activeDatesCount: dates.size,
    lastActiveDate: Array.from(dates).sort().reverse()[0] || null,
    displayLabel: `${streak} Day${streak > 1 ? 's' : ''}`,
    subText: streak > 1 ? 'Consistent Routine' : 'Streak started today',
  };
}
