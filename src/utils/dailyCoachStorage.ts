/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TaskSubject, TaskPriority } from '../context/TaskContext.tsx';
import { StudentTarget } from '../types/targetCoach.ts';
import { AnalyticsSummary } from './analyticsCalculations.ts';
import { getAllPracticeHistory } from './practiceStorage.ts';
import { DailyCoachTask, TodayStudyPlan, TodayPracticeMetrics } from '../types/dailyCoach.ts';

const DAILY_PLAN_PREFIX = 'bankora_daily_plan_v1_';

export function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Computes authentic questions attempted and accuracy strictly for today from practice storage.
 * Does not fabricate stats.
 */
export function getTodayPracticeMetrics(userId: string = 'guest'): TodayPracticeMetrics {
  const todayStr = getTodayDateString();
  const allAttempts = getAllPracticeHistory(userId);

  const todayAttempts = allAttempts.filter((a) => {
    if (!a.completedAt) return false;
    try {
      const d = new Date(a.completedAt);
      const attemptDateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return attemptDateStr === todayStr;
    } catch {
      return false;
    }
  });

  if (todayAttempts.length === 0) {
    return {
      questionsAttempted: 0,
      questionsCorrect: 0,
      questionsIncorrect: 0,
      accuracyPercentage: null,
      minutesPracticed: 0,
      sessionsCompleted: 0,
    };
  }

  let totalAttempted = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let totalDurationSec = 0;

  for (const att of todayAttempts) {
    const attempted = (att.correctCount || 0) + (att.incorrectCount || 0);
    totalAttempted += attempted;
    totalCorrect += (att.correctCount || 0);
    totalIncorrect += (att.incorrectCount || 0);
    totalDurationSec += (att.durationSeconds || 0);
  }

  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : null;

  return {
    questionsAttempted: totalAttempted,
    questionsCorrect: totalCorrect,
    questionsIncorrect: totalIncorrect,
    accuracyPercentage: accuracy,
    minutesPracticed: Math.round(totalDurationSec / 60),
    sessionsCompleted: todayAttempts.length,
  };
}

/**
 * Calculates days remaining to an exam date, or null
 */
export function getDaysRemaining(examDateStr?: string): number | null {
  if (!examDateStr) return null;
  const exam = new Date(examDateStr);
  if (isNaN(exam.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffTime = exam.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

/**
 * Generates an actionable daily schedule strictly matching total available hours.
 * Uses real student target, weak subjects, days to exam, and actual practice accuracy.
 */
export function generateDailyStudyPlan(
  target: StudentTarget | null,
  availableHours: number = 2,
  analytics?: AnalyticsSummary,
  userId: string = 'guest'
): TodayStudyPlan {
  const dateStr = getTodayDateString();
  const targetExam = target?.examName || 'IBPS PO / SBI PO';
  const targetStage = target?.stage || 'Prelims';
  const targetScore = target?.targetScore || 70;
  const weakSubjects = target?.weakSubjects || [];
  const daysRemaining = target?.targetExamDate ? getDaysRemaining(target.targetExamDate) : null;

  const quantAccuracy = analytics?.subjects?.quant?.accuracyPercentage ?? null;
  const reasoningAccuracy = analytics?.subjects?.reasoning?.accuracyPercentage ?? null;
  const englishAccuracy = analytics?.subjects?.english?.accuracyPercentage ?? null;

  const isQuantWeak = (quantAccuracy !== null && quantAccuracy < 65) || weakSubjects.includes('Quantitative Aptitude');
  const isReasoningStrong = reasoningAccuracy !== null && reasoningAccuracy >= 75 && !weakSubjects.includes('Reasoning Ability');
  const isExamApproaching = daysRemaining !== null && daysRemaining <= 21;

  const totalTargetMinutes = Math.max(30, Math.round(availableHours * 60));
  const rawTasks: Array<Omit<DailyCoachTask, 'id' | 'completed'>> = [];

  // Generate tasks based on available hours
  if (totalTargetMinutes <= 60) {
    // 1 HOUR SCHEDULE (Fast, high-impact)
    if (isQuantWeak) {
      rawTasks.push({
        title: 'High-Yield Speed Math (Simplification & Quadratic Signs)',
        subject: 'Quantitative Aptitude',
        topicName: 'Simplification & Approximation',
        durationMinutes: 35,
        priority: 'High',
        questionTarget: 25,
        revisionOrMockRecommendation: 'Rapid Speed Drill',
        notes: 'Priority focus on Quant: Lock down guaranteed Prelims marks with zero calculation errors.',
      });
      rawTasks.push({
        title: isReasoningStrong ? 'Reasoning Maintenance: 2 Puzzles' : 'Reasoning Core Drill: Syllogisms & Inequalities',
        subject: 'Reasoning Ability',
        topicName: isReasoningStrong ? 'Puzzles & Seating Arrangement' : 'Syllogism',
        durationMinutes: 25,
        priority: 'Medium',
        questionTarget: isReasoningStrong ? 10 : 15,
        revisionOrMockRecommendation: isReasoningStrong ? 'Lean Maintenance Drill' : 'Topic Practice',
        notes: isReasoningStrong ? 'Strong reasoning history: maintain pace with 2 timed puzzles without excess revision.' : 'Focus on standard cases and quick eliminations.',
      });
    } else {
      rawTasks.push({
        title: 'Quantitative Aptitude: Speed Math & 1 DI Set',
        subject: 'Quantitative Aptitude',
        topicName: 'Simplification & Approximation',
        durationMinutes: 30,
        priority: 'High',
        questionTarget: 20,
        revisionOrMockRecommendation: 'Daily Speed Drill',
        notes: 'Fast drills on roots, squares, and table-based DI set.',
      });
      rawTasks.push({
        title: 'Reasoning: Floor/Box Puzzle & Syllogism Drill',
        subject: 'Reasoning Ability',
        topicName: 'Puzzles & Seating Arrangement',
        durationMinutes: 30,
        priority: 'High',
        questionTarget: 15,
        revisionOrMockRecommendation: 'Timed Practice',
        notes: 'Solve 2 puzzle arrangements within 4 minutes each.',
      });
    }
  } else if (totalTargetMinutes <= 120) {
    // 1.5 to 2 HOUR SCHEDULE (Balanced 3-4 blocks)
    let quantMins = isQuantWeak ? 45 : 35;
    let reasoningMins = isReasoningStrong ? 25 : 35;
    let englishMins = 25;
    let mockOrRevMins = totalTargetMinutes - (quantMins + reasoningMins + englishMins);

    if (mockOrRevMins < 15) {
      // Rebalance to keep 3-4 tasks
      quantMins = Math.round(totalTargetMinutes * (isQuantWeak ? 0.40 : 0.35));
      reasoningMins = Math.round(totalTargetMinutes * (isReasoningStrong ? 0.25 : 0.35));
      englishMins = Math.round(totalTargetMinutes * 0.20);
      mockOrRevMins = totalTargetMinutes - (quantMins + reasoningMins + englishMins);
    }

    rawTasks.push({
      title: isQuantWeak
        ? 'Quant Remediation: Simplification, Quadratic Signs & Arithmetic'
        : 'Quant Foundations: Speed Drills & Data Interpretation',
      subject: 'Quantitative Aptitude',
      topicName: isQuantWeak ? 'Simplification & Approximation' : 'Data Interpretation',
      durationMinutes: quantMins,
      priority: 'High',
      questionTarget: isQuantWeak ? 25 : 20,
      revisionOrMockRecommendation: isQuantWeak ? 'Focused Remediation Drill' : 'Daily Practice Drill',
      notes: isQuantWeak ? 'Targeting weak Quant accuracy: double-check signs and avoid low-confidence guesses.' : 'Balance speed arithmetic with 1 graph DI.',
    });

    rawTasks.push({
      title: isReasoningStrong
        ? 'Reasoning Maintenance: 2 Timed Puzzles & Syllogism Check'
        : 'Reasoning Ability: Seating Arrangement & Conditional Puzzles',
      subject: 'Reasoning Ability',
      topicName: 'Puzzles & Seating Arrangement',
      durationMinutes: reasoningMins,
      priority: isReasoningStrong ? 'Medium' : 'High',
      questionTarget: isReasoningStrong ? 12 : 18,
      revisionOrMockRecommendation: isReasoningStrong ? 'Maintenance Simulation' : 'Core Topic Drill',
      notes: isReasoningStrong ? 'Reasoning accuracy is strong (≥75%): conserving study time for weaker areas.' : 'Practice 3 distinct puzzle patterns with 4-min ceiling.',
    });

    rawTasks.push({
      title: 'English Language: Editorial Reading Comprehension & Cloze Test',
      subject: 'English Language',
      topicName: 'Reading Comprehension',
      durationMinutes: englishMins,
      priority: 'Medium',
      questionTarget: 15,
      revisionOrMockRecommendation: 'Contextual Reading Drill',
      notes: 'Read 1 editorial passage, solve inference questions, and note 5 high-frequency banking idioms.',
    });

    if (mockOrRevMins >= 15) {
      rawTasks.push({
        title: isExamApproaching
          ? 'Timed Sectional Mock Test Simulation'
          : 'Formula & Error Log Review Session',
        subject: isExamApproaching ? 'Mock Test' : 'Revision',
        topicName: isExamApproaching ? 'Sectional Mock Test' : 'Daily Revision',
        durationMinutes: mockOrRevMins,
        priority: isExamApproaching ? 'High' : 'Low',
        questionTarget: isExamApproaching ? 20 : 0,
        revisionOrMockRecommendation: isExamApproaching ? '20-min Sectional Countdown Test' : 'Formula Flashcards & Mistake Audit',
        notes: isExamApproaching ? `Exam in ${daysRemaining} days: execute strict 20-minute sectional mock under countdown pressure.` : 'Review missed questions from earlier sessions to eliminate recurring mistakes.',
      });
    }
  } else {
    // 3 TO 4+ HOURS SCHEDULE (Full comprehensive routine)
    const quantMins = Math.round(totalTargetMinutes * (isQuantWeak ? 0.35 : 0.30));
    const reasoningMins = Math.round(totalTargetMinutes * (isReasoningStrong ? 0.22 : 0.30));
    const englishMins = Math.round(totalTargetMinutes * 0.20);
    const mockMins = isExamApproaching ? Math.round(totalTargetMinutes * 0.15) : Math.round(totalTargetMinutes * 0.10);
    const revMins = totalTargetMinutes - (quantMins + reasoningMins + englishMins + mockMins);

    rawTasks.push({
      title: isQuantWeak
        ? 'Quant Intensive: Speed Math, Missing Series & Percentage/Ratio'
        : 'Quant Mastery: Advanced Data Interpretation & Arithmetic Word Problems',
      subject: 'Quantitative Aptitude',
      topicName: isQuantWeak ? 'Simplification & Approximation' : 'Data Interpretation',
      durationMinutes: quantMins,
      priority: 'High',
      questionTarget: 30,
      revisionOrMockRecommendation: 'High-Volume Accuracy Drill',
      notes: 'Execute untimed accuracy drill first, followed by a 10-minute rapid-fire timer.',
    });

    rawTasks.push({
      title: isReasoningStrong
        ? 'Reasoning High-Speed Maintenance: 3 Timed Puzzles'
        : 'Reasoning Comprehensive: Floor, Circular, Dual Variable Puzzles & Syllogism',
      subject: 'Reasoning Ability',
      topicName: 'Puzzles & Seating Arrangement',
      durationMinutes: reasoningMins,
      priority: isReasoningStrong ? 'Medium' : 'High',
      questionTarget: 20,
      revisionOrMockRecommendation: isReasoningStrong ? 'Timed Maintenance Drill' : 'In-Depth Case Mapping',
      notes: isReasoningStrong ? 'Strong historical reasoning performance. Strict 3.5 min/puzzle target to preserve time for Quant.' : 'Draw possibility trees quickly to avoid getting stuck on ambiguous clues.',
    });

    rawTasks.push({
      title: 'English Language: 2 Editorial Passages & Error Spotting 15-Set',
      subject: 'English Language',
      topicName: 'Reading Comprehension',
      durationMinutes: englishMins,
      priority: 'Medium',
      questionTarget: 20,
      revisionOrMockRecommendation: 'Grammar Rules & Vocabulary Audit',
      notes: 'Review subject-verb agreement and conditional clauses before attempting error spotting.',
    });

    rawTasks.push({
      title: isExamApproaching ? 'Timed Sectional Exam Simulation (20 Mins)' : 'Sectional Speed Benchmark',
      subject: 'Mock Test',
      topicName: 'Sectional Mock Test',
      durationMinutes: mockMins,
      priority: 'High',
      questionTarget: 25,
      revisionOrMockRecommendation: 'Simulated 20-min Prelims Countdown',
      notes: 'Adhere to 3-round attempt method: scan, easy questions first, skip lengthy puzzles on pass 1.',
    });

    if (revMins > 0) {
      rawTasks.push({
        title: 'Daily Evening Error Log & Formula Flashcards',
        subject: 'Revision',
        topicName: 'Daily Revision',
        durationMinutes: revMins,
        priority: 'Low',
        questionTarget: 0,
        revisionOrMockRecommendation: 'Formula Flashcards & Weakness Log',
        notes: 'Document every incorrect question in today’s sessions. Review square/cube tables.',
      });
    }
  }

  // Exact duration normalization: ensure sum of durationMinutes === totalTargetMinutes
  const currentTotal = rawTasks.reduce((acc, t) => acc + t.durationMinutes, 0);
  const diff = totalTargetMinutes - currentTotal;
  if (diff !== 0 && rawTasks.length > 0) {
    rawTasks[0].durationMinutes += diff;
  }

  // Convert raw tasks into full DailyCoachTask objects
  const tasks: DailyCoachTask[] = rawTasks.map((rt, idx) => ({
    ...rt,
    id: `daily_task_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
    completed: false,
  }));

  let recommendationReason = `Tailored for ${targetExam} (${targetStage}) targeting ${targetScore} marks across ${availableHours} hour${availableHours > 1 ? 's' : ''}.`;
  if (isQuantWeak) {
    recommendationReason += ' Quant accuracy is highlighted for dedicated speed drills.';
  } else if (isReasoningStrong) {
    recommendationReason += ' Reasoning accuracy is strong (≥75%), so practice is streamlined to maintain peak speed.';
  }
  if (isExamApproaching) {
    recommendationReason += ` Exam in ${daysRemaining} days: timed sectional mocks included.`;
  }

  return {
    id: `plan_${userId}_${dateStr}_${Date.now()}`,
    userId,
    dateStr,
    targetId: target?.id,
    targetExam,
    targetStage,
    availableHours,
    totalPlannedMinutes: totalTargetMinutes,
    isPaused: false,
    tasks,
    generatedAt: new Date().toISOString(),
    recommendationReason,
    nextActionTaskId: tasks[0]?.id,
    source: 'engine',
  };
}

/**
 * Loads today's study plan from storage
 */
export function getSavedTodayPlan(userId: string = 'guest', dateStr: string = getTodayDateString()): TodayStudyPlan | null {
  try {
    const raw = localStorage.getItem(`${DAILY_PLAN_PREFIX}${userId}_${dateStr}`);
    if (!raw) return null;
    return JSON.parse(raw) as TodayStudyPlan;
  } catch (err) {
    console.warn('Failed to load today study plan:', err);
    return null;
  }
}

/**
 * Saves today's study plan to storage
 */
export function saveTodayPlan(plan: TodayStudyPlan): TodayStudyPlan {
  try {
    localStorage.setItem(`${DAILY_PLAN_PREFIX}${plan.userId}_${plan.dateStr}`, JSON.stringify(plan));
  } catch (err) {
    console.warn('Failed to save today study plan:', err);
  }
  return plan;
}

/**
 * Moves an unfinished task to another date (e.g. tomorrow)
 */
export function moveTaskToAnotherDate(
  userId: string,
  taskId: string,
  targetDateStr: string = getTomorrowDateString()
): { movedTask: DailyCoachTask | null; updatedTodayPlan: TodayStudyPlan | null } {
  const todayStr = getTodayDateString();
  const currentPlan = getSavedTodayPlan(userId, todayStr);
  if (!currentPlan) return { movedTask: null, updatedTodayPlan: null };

  const taskToMove = currentPlan.tasks.find((t) => t.id === taskId);
  if (!taskToMove) return { movedTask: null, updatedTodayPlan: currentPlan };

  // Remove from today's plan
  const updatedTasks = currentPlan.tasks.filter((t) => t.id !== taskId);
  const updatedPlan: TodayStudyPlan = {
    ...currentPlan,
    tasks: updatedTasks,
    totalPlannedMinutes: updatedTasks.reduce((acc, t) => acc + t.durationMinutes, 0),
  };
  saveTodayPlan(updatedPlan);

  // Add to target date plan
  let targetPlan = getSavedTodayPlan(userId, targetDateStr);
  if (!targetPlan) {
    targetPlan = {
      id: `plan_${userId}_${targetDateStr}_${Date.now()}`,
      userId,
      dateStr: targetDateStr,
      targetId: currentPlan.targetId,
      targetExam: currentPlan.targetExam,
      targetStage: currentPlan.targetStage,
      availableHours: Math.max(1, Math.round(taskToMove.durationMinutes / 60 * 10) / 10),
      totalPlannedMinutes: taskToMove.durationMinutes,
      isPaused: false,
      tasks: [{ ...taskToMove, id: `moved_${taskToMove.id}`, completed: false, completedAt: undefined }],
      generatedAt: new Date().toISOString(),
      recommendationReason: `Rescheduled from ${todayStr}.`,
      source: 'custom',
    };
  } else {
    targetPlan.tasks.push({ ...taskToMove, id: `moved_${taskToMove.id}`, completed: false, completedAt: undefined });
    targetPlan.totalPlannedMinutes = targetPlan.tasks.reduce((acc, t) => acc + t.durationMinutes, 0);
  }
  saveTodayPlan(targetPlan);

  return { movedTask: taskToMove, updatedTodayPlan: updatedPlan };
}
