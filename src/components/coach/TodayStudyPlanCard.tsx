/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigation } from '../../context/NavigationContext.tsx';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Circle,
  RotateCw,
  Pause,
  Play,
  ArrowRight,
  TrendingUp,
  Target,
  Plus,
  Trash2,
  CalendarDays,
  Calendar,
  AlertCircle,
  HelpCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Brain,
  Calculator,
  Timer,
  Send,
  Loader2,
  Check,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useStudyTasks, TaskSubject, TaskPriority } from '../../context/TaskContext.tsx';
import { StudentTarget } from '../../types/targetCoach.ts';
import { DailyCoachTask, TodayStudyPlan, TodayPracticeMetrics } from '../../types/dailyCoach.ts';
import {
  generateDailyStudyPlan,
  getSavedTodayPlan,
  saveTodayPlan,
  moveTaskToAnotherDate,
  getTodayDateString,
  getTomorrowDateString,
  getTodayPracticeMetrics,
  getDaysRemaining,
} from '../../utils/dailyCoachStorage.ts';
import { calculateStudentAnalytics, AnalyticsSummary } from '../../utils/analyticsCalculations.ts';

interface TodayStudyPlanCardProps {
  activeTarget: StudentTarget | null;
  onOpenTargetModal?: () => void;
  className?: string;
}

const PRESET_HOURS = [
  { label: '1 Hour', hours: 1 },
  { label: '1.5 Hours', hours: 1.5 },
  { label: '2 Hours', hours: 2 },
  { label: '3 Hours', hours: 3 },
  { label: '4 Hours', hours: 4 },
];

export const TodayStudyPlanCard: React.FC<TodayStudyPlanCardProps> = ({
  activeTarget,
  onOpenTargetModal,
  className = '',
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const { navigate } = useNavigation();
  const todayStr = useMemo(() => getTodayDateString(), []);
  const tomorrowStr = useMemo(() => getTomorrowDateString(), []);

  // Sync with Study Planner TaskContext
  const { addTask, updateTask, deleteTask, tasks: contextTasks } = useStudyTasks();

  // Student analytics from real attempts
  const studentAnalytics: AnalyticsSummary = useMemo(() => {
    return calculateStudentAnalytics(userId, 'all');
  }, [userId]);

  // Real today's practice metrics (no fake data)
  const [todayMetrics, setTodayMetrics] = useState<TodayPracticeMetrics>(() =>
    getTodayPracticeMetrics(userId)
  );

  // Today study plan state
  const [studyPlan, setStudyPlan] = useState<TodayStudyPlan | null>(null);
  const [selectedHours, setSelectedHours] = useState<number>(activeTarget?.dailyHours || 2);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isCustomHourModalOpen, setIsCustomHourModalOpen] = useState<boolean>(false);
  const [customHourInput, setCustomHourInput] = useState<string>('2.5');

  // Inline custom task form state
  const [isAddingTask, setIsAddingTask] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskSubject, setNewTaskSubject] = useState<TaskSubject>('Quantitative Aptitude');
  const [newTaskDuration, setNewTaskDuration] = useState<number>(30);
  const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('Medium');
  const [newTaskQuestionTarget, setNewTaskQuestionTarget] = useState<number>(15);
  const [newTaskRec, setNewTaskRec] = useState<string>('Speed Practice Drill');

  // Coach Chat drawer state
  const [isCoachChatOpen, setIsCoachChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<
    Array<{ sender: 'user' | 'coach'; text: string; actionSuggestion?: { label: string; hours: number } }>
  >([
    {
      sender: 'coach',
      text: `Hello! I am your Bankora Daily Study Coach. I continuously analyze your ${
        activeTarget ? activeTarget.examName : 'Banking Exam'
      } target, study pace, and practice accuracy to build optimal daily schedules. How can I help you today?`,
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Status message / toast
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice(null);
    }, 3500);
  }, []);

  // Load or generate initial plan on mount or when user changes
  useEffect(() => {
    const saved = getSavedTodayPlan(userId, todayStr);
    if (saved) {
      setStudyPlan(saved);
      setSelectedHours(saved.availableHours);
    } else {
      // Generate clean initial plan based on active target and real analytics
      const initialHours = activeTarget?.dailyHours || 2;
      const initialPlan = generateDailyStudyPlan(activeTarget, initialHours, studentAnalytics, userId);
      saveTodayPlan(initialPlan);
      setStudyPlan(initialPlan);
      setSelectedHours(initialHours);
    }
    setTodayMetrics(getTodayPracticeMetrics(userId));
  }, [userId, todayStr, activeTarget]);

  // Synchronize generated tasks to TaskContext if not already present
  const syncWithTaskContext = useCallback(
    async (plan: TodayStudyPlan) => {
      // Find today's tasks in TaskContext
      const existingTodayContextTasks = contextTasks.filter((t) => t.date === todayStr);

      for (const t of plan.tasks) {
        // If not already synced
        if (!t.taskContextId) {
          const match = existingTodayContextTasks.find((ct) => ct.title === t.title);
          if (match) {
            t.taskContextId = match.id;
          } else {
            try {
              const res = await addTask({
                title: t.title,
                subject: t.subject,
                date: todayStr,
                durationMinutes: t.durationMinutes,
                priority: t.priority,
                notes: `${t.notes || ''} [Target: ${t.questionTarget} Qs | ${t.revisionOrMockRecommendation || ''}]`,
                completed: t.completed,
              });
              if (res.success) {
                // Task added to Context
              }
            } catch (err) {
              console.warn('Failed to sync coach task with TaskContext:', err);
            }
          }
        }
      }
    },
    [addTask, contextTasks, todayStr]
  );

  // Regenerate plan with specified hours (calls AI backend, with verified fallback)
  const handleRegeneratePlan = async (hours: number) => {
    setIsGenerating(true);
    try {
      // Call server endpoint
      const response = await fetch('/api/target-coach/daily-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: activeTarget,
          availableHours: hours,
          studentAnalytics,
        }),
      });

      let updatedPlan: TodayStudyPlan;

      if (response.ok) {
        const data = await response.json();
        if (data.isLiveAi && Array.isArray(data.tasks) && data.tasks.length > 0) {
          const aiTasks: DailyCoachTask[] = data.tasks.map((t: any, idx: number) => ({
            id: `ai_task_${Date.now()}_${idx}`,
            title: t.title || 'Study Task',
            subject: t.subject || 'Quantitative Aptitude',
            topicName: t.topicName || 'Practice Drill',
            durationMinutes: Number(t.durationMinutes) || 30,
            priority: t.priority || 'Medium',
            questionTarget: Number(t.questionTarget) || 20,
            revisionOrMockRecommendation: t.revisionOrMockRecommendation || 'Topic Drill',
            notes: t.notes || '',
            completed: false,
          }));

          const totalMins = aiTasks.reduce((acc, t) => acc + t.durationMinutes, 0);

          updatedPlan = {
            id: `plan_${userId}_${todayStr}_${Date.now()}`,
            userId,
            dateStr: todayStr,
            targetId: activeTarget?.id,
            targetExam: activeTarget?.examName || 'IBPS PO / SBI PO',
            targetStage: activeTarget?.stage || 'Prelims',
            availableHours: hours,
            totalPlannedMinutes: totalMins,
            isPaused: false,
            tasks: aiTasks,
            generatedAt: new Date().toISOString(),
            recommendationReason: data.recommendationReason || `AI-calibrated ${hours}-hour banking exam schedule.`,
            nextActionTaskId: aiTasks[0]?.id,
            source: 'ai',
          };
        } else {
          updatedPlan = generateDailyStudyPlan(activeTarget, hours, studentAnalytics, userId);
        }
      } else {
        updatedPlan = generateDailyStudyPlan(activeTarget, hours, studentAnalytics, userId);
      }

      saveTodayPlan(updatedPlan);
      setStudyPlan(updatedPlan);
      setSelectedHours(hours);
      syncWithTaskContext(updatedPlan);
      showToast(`Regenerated plan for ${hours} hour${hours > 1 ? 's' : ''} (${updatedPlan.totalPlannedMinutes} mins).`);
    } catch (err) {
      console.warn('Failed to regenerate daily plan via API, using verified engine:', err);
      const fallbackPlan = generateDailyStudyPlan(activeTarget, hours, studentAnalytics, userId);
      saveTodayPlan(fallbackPlan);
      setStudyPlan(fallbackPlan);
      setSelectedHours(hours);
      showToast(`Plan updated to ${hours} hour${hours > 1 ? 's' : ''}.`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Toggle task completion
  const handleToggleTask = (taskId: string) => {
    if (!studyPlan) return;
    const task = studyPlan.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const nextCompleted = !task.completed;
    const updatedTasks = studyPlan.tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
        };
      }
      return t;
    });

    // Update next action pointer
    const nextIncomplete = updatedTasks.find((t) => !t.completed);

    const updatedPlan: TodayStudyPlan = {
      ...studyPlan,
      tasks: updatedTasks,
      nextActionTaskId: nextIncomplete ? nextIncomplete.id : undefined,
    };

    saveTodayPlan(updatedPlan);
    setStudyPlan(updatedPlan);

    // Sync with TaskContext if mapped
    if (task.taskContextId) {
      updateTask(task.taskContextId, { completed: nextCompleted });
    }

    if (nextCompleted) {
      showToast(`Completed "${task.title}"! (+${task.durationMinutes} mins logged)`);
    }
  };

  // Adjust duration of a task (+ or - 5/10 mins)
  const handleAdjustDuration = (taskId: string, deltaMinutes: number) => {
    if (!studyPlan) return;
    const updatedTasks = studyPlan.tasks.map((t) => {
      if (t.id === taskId) {
        const nextDur = Math.max(10, t.durationMinutes + deltaMinutes);
        return { ...t, durationMinutes: nextDur };
      }
      return t;
    });

    const newTotalMinutes = updatedTasks.reduce((acc, t) => acc + t.durationMinutes, 0);
    const updatedPlan: TodayStudyPlan = {
      ...studyPlan,
      tasks: updatedTasks,
      totalPlannedMinutes: newTotalMinutes,
      availableHours: Math.round((newTotalMinutes / 60) * 10) / 10,
    };

    saveTodayPlan(updatedPlan);
    setStudyPlan(updatedPlan);
  };

  // Remove a task
  const handleRemoveTask = (taskId: string) => {
    if (!studyPlan) return;
    const taskToRemove = studyPlan.tasks.find((t) => t.id === taskId);
    const updatedTasks = studyPlan.tasks.filter((t) => t.id !== taskId);
    const newTotalMinutes = updatedTasks.reduce((acc, t) => acc + t.durationMinutes, 0);

    const updatedPlan: TodayStudyPlan = {
      ...studyPlan,
      tasks: updatedTasks,
      totalPlannedMinutes: newTotalMinutes,
      availableHours: Math.round((newTotalMinutes / 60) * 10) / 10,
      nextActionTaskId: updatedTasks.find((t) => !t.completed)?.id,
    };

    saveTodayPlan(updatedPlan);
    setStudyPlan(updatedPlan);

    if (taskToRemove?.taskContextId) {
      deleteTask(taskToRemove.taskContextId);
    }
    showToast('Task removed from today’s schedule.');
  };

  // Move task to tomorrow
  const handleMoveToTomorrow = (taskId: string) => {
    if (!studyPlan) return;
    const res = moveTaskToAnotherDate(userId, taskId, tomorrowStr);
    if (res.updatedTodayPlan) {
      setStudyPlan(res.updatedTodayPlan);
      showToast(`Task moved to tomorrow (${tomorrowStr}).`);
    }
  };

  // Toggle Pause / Resume
  const handleTogglePause = () => {
    if (!studyPlan) return;
    const nextPaused = !studyPlan.isPaused;
    const updatedPlan: TodayStudyPlan = {
      ...studyPlan,
      isPaused: nextPaused,
    };
    saveTodayPlan(updatedPlan);
    setStudyPlan(updatedPlan);
    showToast(nextPaused ? 'Today’s study plan paused.' : 'Study plan resumed. Let’s make progress!');
  };

  // Add custom task
  const handleAddCustomTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studyPlan || !newTaskTitle.trim()) return;

    const task: DailyCoachTask = {
      id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: newTaskTitle.trim(),
      subject: newTaskSubject,
      topicName: newTaskSubject === 'Quantitative Aptitude' ? 'Arithmetic' : newTaskSubject === 'Reasoning Ability' ? 'Puzzles' : 'Verbal',
      durationMinutes: Number(newTaskDuration) || 30,
      priority: newTaskPriority,
      questionTarget: Number(newTaskQuestionTarget) || 15,
      revisionOrMockRecommendation: newTaskRec.trim() || 'Focused Practice',
      completed: false,
      isCustom: true,
    };

    const updatedTasks = [...studyPlan.tasks, task];
    const newTotalMinutes = updatedTasks.reduce((acc, t) => acc + t.durationMinutes, 0);

    const updatedPlan: TodayStudyPlan = {
      ...studyPlan,
      tasks: updatedTasks,
      totalPlannedMinutes: newTotalMinutes,
      availableHours: Math.round((newTotalMinutes / 60) * 10) / 10,
      nextActionTaskId: updatedTasks.find((t) => !t.completed)?.id,
    };

    saveTodayPlan(updatedPlan);
    setStudyPlan(updatedPlan);

    // Sync with TaskContext
    try {
      const res = await addTask({
        title: task.title,
        subject: task.subject,
        date: todayStr,
        durationMinutes: task.durationMinutes,
        priority: task.priority,
        notes: `[Target: ${task.questionTarget} Qs | ${task.revisionOrMockRecommendation}]`,
        completed: false,
      });
      if (res.success) {
        // Linked
      }
    } catch {
      // Non-blocking
    }

    setNewTaskTitle('');
    setIsAddingTask(false);
    showToast(`Added "${task.title}" to today’s plan.`);
  };

  // Handle Coach Chat Submission
  const handleSendCoachQuery = async (queryText?: string) => {
    const textToSend = queryText || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const userMessage = textToSend.trim();
    setChatInput('');
    setChatMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/target-coach/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userMessage,
          target: activeTarget,
          studentAnalytics,
          history: chatMessages.slice(-4),
        }),
      });

      if (!res.ok) throw new Error('Coach service unreachable');
      const data = await res.json();

      let actionSuggestion: { label: string; hours: number } | undefined;
      const lower = userMessage.toLowerCase();
      if (lower.includes('2 hours') || lower.includes('two hours')) {
        actionSuggestion = { label: 'Set Schedule to 2 Hours', hours: 2 };
      } else if (lower.includes('1 hour') || lower.includes('one hour')) {
        actionSuggestion = { label: 'Set Schedule to 1 Hour', hours: 1 };
      } else if (lower.includes('3 hours') || lower.includes('three hours')) {
        actionSuggestion = { label: 'Set Schedule to 3 Hours', hours: 3 };
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'coach',
          text: data.reply || 'Stay disciplined on your sectional speed and cut out negative penalties.',
          actionSuggestion,
        },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'coach',
          text: 'Maintain strict negative marking control (-0.25). Focus on your weakest section first before taking un-timed drills.',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Metrics calculations
  const totalTasksCount = studyPlan?.tasks.length || 0;
  const completedTasksCount = studyPlan?.tasks.filter((t) => t.completed).length || 0;
  const progressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
  const totalPlannedMinutes = studyPlan?.totalPlannedMinutes || 0;
  const completedMinutes = useMemo(() => {
    if (!studyPlan) return 0;
    return studyPlan.tasks.filter((t) => t.completed).reduce((acc, t) => acc + t.durationMinutes, 0);
  }, [studyPlan]);

  // First incomplete task (Next Action)
  const nextActionTask = useMemo(() => {
    if (!studyPlan || studyPlan.isPaused) return null;
    return studyPlan.tasks.find((t) => !t.completed) || null;
  }, [studyPlan]);

  // Days remaining to exam
  const daysToExam = activeTarget?.targetExamDate ? getDaysRemaining(activeTarget.targetExamDate) : null;

  // Grounded motivational message (authentic, no fake streaks)
  const motivationalMessage = useMemo(() => {
    if (!studyPlan) return 'Loading your personalized plan...';
    if (studyPlan.isPaused) {
      return 'Plan is currently paused. Take a quick break and resume when you are ready to study.';
    }
    if (totalTasksCount === 0) {
      return 'No tasks currently scheduled for today. Pick a study duration or add your first task.';
    }
    if (completedTasksCount === totalTasksCount) {
      return `Outstanding discipline! All ${totalTasksCount} tasks finished (${completedMinutes} mins logged). Pacing for ${
        activeTarget ? activeTarget.examName : 'Banking Exams'
      } is well on target!`;
    }
    if (completedTasksCount > 0) {
      const remainingMins = Math.max(0, totalPlannedMinutes - completedMinutes);
      return `Good momentum: ${completedTasksCount} of ${totalTasksCount} tasks completed (${completedMinutes} mins logged). ${remainingMins} minutes left to finish today's quota.`;
    }
    return `You have ${totalTasksCount} tasks scheduled for today (${totalPlannedMinutes} mins). Focus on the first task below to build today's scoring margin.`;
  }, [studyPlan, totalTasksCount, completedTasksCount, completedMinutes, totalPlannedMinutes, activeTarget]);

  // Subject badge helper
  const getSubjectColor = (subject: TaskSubject) => {
    switch (subject) {
      case 'Quantitative Aptitude':
        return {
          bg: 'bg-blue-50 dark:bg-blue-950/60',
          text: 'text-blue-800 dark:text-blue-300',
          border: 'border-blue-200 dark:border-blue-800',
          icon: Calculator,
        };
      case 'Reasoning Ability':
        return {
          bg: 'bg-teal-50 dark:bg-teal-950/60',
          text: 'text-teal-800 dark:text-teal-300',
          border: 'border-teal-200 dark:border-teal-800',
          icon: Brain,
        };
      case 'English Language':
        return {
          bg: 'bg-indigo-50 dark:bg-indigo-950/60',
          text: 'text-indigo-800 dark:text-indigo-300',
          border: 'border-indigo-200 dark:border-indigo-800',
          icon: BookOpen,
        };
      case 'Mock Test':
        return {
          bg: 'bg-purple-50 dark:bg-purple-950/60',
          text: 'text-purple-800 dark:text-purple-300',
          border: 'border-purple-200 dark:border-purple-800',
          icon: Timer,
        };
      case 'Revision':
      default:
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/60',
          text: 'text-amber-800 dark:text-amber-300',
          border: 'border-amber-200 dark:border-amber-800',
          icon: Clock,
        };
    }
  };

  // Priority color helper
  const getPriorityBadge = (priority: TaskPriority) => {
    switch (priority) {
      case 'High':
        return 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'Medium':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Low':
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  // Shortcut navigation based on subject
  const getPracticeRoute = (subject: TaskSubject) => {
    switch (subject) {
      case 'Quantitative Aptitude':
        return '/practice/quant';
      case 'Reasoning Ability':
        return '/practice/reasoning';
      case 'English Language':
        return '/practice/english';
      case 'Mock Test':
        return '/mock-tests';
      default:
        return '/practice/quant';
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden ${className}`}>
      {/* Toast Notice */}
      {statusNotice && (
        <div className="bg-blue-700 text-white text-xs px-4 py-2 flex items-center justify-between animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
            <span className="font-medium">{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-white/80 hover:text-white cursor-pointer text-xs"
          >
            ×
          </button>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="p-5 sm:p-7 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-br from-slate-50/70 via-white to-blue-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/70">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-2.5 py-0.5 rounded-md">
                <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Today's AI Study Plan</span>
              </span>

              {studyPlan?.isPaused && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded">
                  <Pause className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Paused</span>
                </span>
              )}

              {studyPlan?.source === 'ai' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2 py-0.5 rounded">
                  <Zap className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  <span>Live Gemini Calibrated</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-[#0c1a30] dark:text-white tracking-tight">
                Daily Study Routine &amp; Execution
              </h2>
              {activeTarget && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Target: <strong className="text-blue-700 dark:text-blue-400">{activeTarget.examName} ({activeTarget.stage})</strong> · Goal: {activeTarget.targetScore}/{activeTarget.maxMarks} marks
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              {studyPlan?.recommendationReason ||
                'Personalized schedule calibrated to your target score, exam timeline, and verified practice history.'}
            </p>
          </div>

          {/* Top Actions: Pause/Resume & Coach Chat */}
          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePause}
              className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                studyPlan?.isPaused
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title={studyPlan?.isPaused ? 'Resume Plan' : 'Pause Plan for Today'}
            >
              {studyPlan?.isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Resume Plan</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause for Today</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCoachChatOpen((prev) => !prev)}
              className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                isCoachChatOpen
                  ? 'bg-[#1D4ED8] text-white shadow-xs'
                  : 'bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isCoachChatOpen ? 'Close Coach' : 'Ask My Study Coach'}</span>
              {isCoachChatOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* STUDY TIME SELECTOR & REGENERATE BAR */}
        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 mr-1">
              <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Available Study Time:</span>
            </span>

            {PRESET_HOURS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleRegeneratePlan(preset.hours)}
                disabled={isGenerating}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedHours === preset.hours && !isCustomHourModalOpen
                    ? 'bg-[#1D4ED8] text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setIsCustomHourModalOpen((prev) => !prev)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isCustomHourModalOpen
                  ? 'bg-[#1D4ED8] text-white shadow-2xs'
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Custom
            </button>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Total Plan: <strong className="text-[#0c1a30] dark:text-white font-mono">{totalPlannedMinutes} mins</strong> ({selectedHours} hrs)
            </span>

            <button
              type="button"
              onClick={() => handleRegeneratePlan(selectedHours)}
              disabled={isGenerating}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              title="Regenerate Plan with Current Settings"
            >
              <RotateCw className={`w-3.5 h-3.5 text-blue-700 dark:text-blue-400 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Regenerating...' : 'Regenerate'}</span>
            </button>
          </div>
        </div>

        {/* Custom Hour Input Drawer */}
        {isCustomHourModalOpen && (
          <div className="mt-3 p-3.5 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-xl flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-blue-900 dark:text-blue-200">
              Enter Custom Available Study Hours:
            </span>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="8"
              value={customHourInput}
              onChange={(e) => setCustomHourInput(e.target.value)}
              className="w-20 px-2 py-1.5 text-xs font-semibold border border-blue-300 dark:border-blue-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-xs text-blue-700 dark:text-blue-300">hours</span>
            <button
              type="button"
              onClick={() => {
                const val = parseFloat(customHourInput);
                if (!isNaN(val) && val > 0) {
                  handleRegeneratePlan(val);
                  setIsCustomHourModalOpen(false);
                }
              }}
              className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded text-xs font-bold cursor-pointer"
            >
              Apply Custom Plan
            </button>
          </div>
        )}
      </div>

      {/* PAUSED BANNER IF PLAN IS ON HOLD */}
      {studyPlan?.isPaused && (
        <div className="p-4 bg-amber-50/90 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3 text-amber-900 dark:text-amber-200 text-xs">
          <div className="flex items-center gap-2">
            <Pause className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <div>
              <strong className="font-bold">Study Plan Paused:</strong> Your daily tasks and progress are frozen. Take your break and click Resume whenever you're ready to pick back up!
            </div>
          </div>
          <button
            type="button"
            onClick={handleTogglePause}
            className="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg cursor-pointer shrink-0"
          >
            Resume Study Session
          </button>
        </div>
      )}

      {/* DAILY PROGRESS & ACCOUNTABILITY METRICS BAR */}
      <div className="p-5 sm:p-7 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Tasks Completed */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              <span>Daily Tasks</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono">
              {completedTasksCount} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ {totalTasksCount} done</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex justify-between">
              <span>{progressPercent}% Complete</span>
              <span>{totalTasksCount - completedTasksCount} remaining</span>
            </div>
          </div>

          {/* 2. Study Minutes Logged */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              <span>Study Time</span>
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono">
              {completedMinutes} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ {totalPlannedMinutes} mins</span>
            </div>
            {/* Time progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#1D4ED8] dark:bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${totalPlannedMinutes > 0 ? Math.min(100, Math.round((completedMinutes / totalPlannedMinutes) * 100)) : 0}%`,
                }}
              />
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 flex justify-between">
              <span>Target: {selectedHours} hrs</span>
              <span>{Math.max(0, totalPlannedMinutes - completedMinutes)}m to go</span>
            </div>
          </div>

          {/* 3. Questions Attempted Today (Authentic) */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              <span>Practice Today</span>
              <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono">
              {todayMetrics.questionsAttempted} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Qs attempted</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {todayMetrics.questionsAttempted > 0 ? (
                <span className="text-purple-700 dark:text-purple-300 font-semibold">
                  {todayMetrics.questionsCorrect} correct · {todayMetrics.questionsIncorrect} incorrect
                </span>
              ) : (
                '0 practice questions logged today'
              )}
            </p>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">
              {todayMetrics.sessionsCompleted} practice session{todayMetrics.sessionsCompleted === 1 ? '' : 's'} today
            </div>
          </div>

          {/* 4. Real Accuracy Today */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              <span>Today's Accuracy</span>
              <Target className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="text-2xl font-black text-[#0c1a30] dark:text-white font-mono">
              {todayMetrics.accuracyPercentage !== null ? (
                <>
                  <span className={todayMetrics.accuracyPercentage >= 75 ? 'text-teal-700 dark:text-teal-400' : 'text-amber-700 dark:text-amber-400'}>
                    {todayMetrics.accuracyPercentage}%
                  </span>
                  <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">accuracy</span>
                </>
              ) : (
                <span className="text-slate-400 dark:text-slate-500 text-lg font-normal">No logs yet</span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {todayMetrics.accuracyPercentage !== null ? (
                todayMetrics.accuracyPercentage >= 75 ? (
                  <span className="text-teal-700 dark:text-teal-400 font-medium">Safe from negative marks (-0.25)</span>
                ) : (
                  <span className="text-amber-700 dark:text-amber-400 font-medium">Careful: eliminate guesses</span>
                )
              ) : (
                'Calculated on completed practice'
              )}
            </p>
            <div className="text-[10px] text-slate-400 dark:text-slate-500">
              Exam Benchmark: ≥ 75%
            </div>
          </div>
        </div>

        {/* GROUNDED MOTIVATIONAL BANNER */}
        <div className="mt-4 p-3.5 bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-800/70 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            </div>
            <p className="text-xs text-[#0c1a30] dark:text-slate-200 font-medium leading-relaxed">
              {motivationalMessage}
            </p>
          </div>

          {daysToExam !== null && (
            <div className="shrink-0 inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-900 dark:text-blue-200 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 px-3 py-1 rounded-xl shadow-2xs self-start sm:self-auto">
              <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>{daysToExam} days until exam</span>
            </div>
          )}
        </div>

        {/* NEXT ACTION CALLOUT BANNER */}
        {nextActionTask && !studyPlan?.isPaused && (
          <div className="mt-3 p-4 bg-gradient-to-r from-[#0c1a30] to-blue-950 text-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-blue-900 shadow-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-teal-400 text-[#0c1a30] uppercase tracking-wider">
                  Next Action Right Now
                </span>
                <span className="text-xs font-semibold text-blue-200">
                  {nextActionTask.subject} · {nextActionTask.durationMinutes} mins
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-bold text-white">
                {nextActionTask.title}
              </h4>
              <p className="text-xs text-blue-200 line-clamp-1">
                Target: {nextActionTask.questionTarget} Questions · {nextActionTask.revisionOrMockRecommendation || 'Core Practice'}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleTask(nextActionTask.id)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-teal-300" />
                <span>Mark Done</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(getPracticeRoute(nextActionTask.subject))}
                className="px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Start Practice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TODAY'S TASK LIST */}
      <div className="p-5 sm:p-7 space-y-4 bg-slate-50/50 dark:bg-slate-950/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white uppercase tracking-wider">
              Scheduled Tasks for Today
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
              ({studyPlan?.tasks.length || 0} tasks)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAddingTask((prev) => !prev)}
            className="min-h-[36px] text-xs font-semibold text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 flex items-center gap-1 cursor-pointer bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddingTask ? 'Cancel' : 'Add Custom Task'}</span>
          </button>
        </div>

        {/* INLINE ADD TASK FORM */}
        {isAddingTask && (
          <form
            onSubmit={handleAddCustomTask}
            className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-800 shadow-xs space-y-4 animate-in fade-in duration-200"
          >
            <div className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Add Custom Task to Today's Plan</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Circular Arrangement Puzzles Drill"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full min-h-[38px] px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Subject</label>
                <select
                  value={newTaskSubject}
                  onChange={(e) => setNewTaskSubject(e.target.value as TaskSubject)}
                  className="w-full min-h-[38px] px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                  <option value="Reasoning Ability">Reasoning Ability</option>
                  <option value="English Language">English Language</option>
                  <option value="Mock Test">Mock Test</option>
                  <option value="Revision">Revision</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Duration (Minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  step="5"
                  value={newTaskDuration}
                  onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                  className="w-full min-h-[38px] px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Priority</label>
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as TaskPriority)}
                  className="w-full min-h-[38px] px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Question Target (Count)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newTaskQuestionTarget}
                  onChange={(e) => setNewTaskQuestionTarget(Number(e.target.value))}
                  className="w-full min-h-[38px] px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddingTask(false)}
                className="min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#1D4ED8] hover:bg-[#1e40af] text-white cursor-pointer shadow-xs"
              >
                Add to Schedule
              </button>
            </div>
          </form>
        )}

        {/* TASK CARDS */}
        {studyPlan?.tasks.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No Tasks Scheduled for Today</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pick a study time above or click Regenerate to load today's recommended banking syllabus tasks.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {studyPlan?.tasks.map((task) => {
              const subStyle = getSubjectColor(task.subject);
              const SubIcon = subStyle.icon;

              return (
                <div
                  key={task.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    task.completed
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/70'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Completion Checkbox */}
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task.id)}
                      className="mt-0.5 shrink-0 cursor-pointer text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      title={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-slate-400" />
                      )}
                    </button>

                    {/* Task Details */}
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Subject Badge */}
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border ${subStyle.bg} ${subStyle.text} ${subStyle.border}`}
                        >
                          <SubIcon className="w-3 h-3" />
                          <span>{task.subject}</span>
                        </span>

                        {/* Priority Badge */}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getPriorityBadge(
                            task.priority
                          )}`}
                        >
                          {task.priority} Priority
                        </span>

                        {/* Question Target */}
                        {task.questionTarget > 0 && (
                          <span className="text-[10px] font-medium text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 px-2 py-0.5 rounded inline-flex items-center gap-1">
                            <Target className="w-2.5 h-2.5" />
                            <span>Target: {task.questionTarget} Qs</span>
                          </span>
                        )}

                        {/* Recommendation Type */}
                        {task.revisionOrMockRecommendation && (
                          <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                            {task.revisionOrMockRecommendation}
                          </span>
                        )}
                      </div>

                      <h4
                        className={`text-sm sm:text-base font-bold text-[#0c1a30] dark:text-white ${
                          task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
                        }`}
                      >
                        {task.title}
                      </h4>

                      {task.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {task.notes}
                        </p>
                      )}
                    </div>

                    {/* Duration & Actions */}
                    <div className="shrink-0 flex flex-col items-end gap-2">
                      {/* Inline Duration Controls */}
                      <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleAdjustDuration(task.id, -5)}
                          disabled={task.durationMinutes <= 10}
                          className="w-6 h-6 flex items-center justify-center rounded text-slate-500 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 cursor-pointer text-xs font-bold"
                          title="Reduce 5 mins"
                        >
                          -
                        </button>
                        <span className="text-xs font-extrabold text-[#0c1a30] dark:text-white font-mono px-1">
                          {task.durationMinutes}m
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustDuration(task.id, +5)}
                          className="w-6 h-6 flex items-center justify-center rounded text-slate-500 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white cursor-pointer text-xs font-bold"
                          title="Add 5 mins"
                        >
                          +
                        </button>
                      </div>

                      {/* Dropdown / Quick Actions */}
                      <div className="flex items-center gap-1">
                        {!task.completed && (
                          <button
                            type="button"
                            onClick={() => navigate(getPracticeRoute(task.subject))}
                            className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors cursor-pointer"
                            title="Start Practice Now"
                          >
                            Practice
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleMoveToTomorrow(task.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Move to Tomorrow"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveTask(task.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          title="Remove Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COMPACT "ASK MY STUDY COACH" CHAT ASSISTANT */}
      {isCoachChatOpen && (
        <div className="p-5 sm:p-7 border-t border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/30 to-white dark:from-slate-900 dark:to-slate-950 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h3 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                Ask My Study Coach
              </h3>
              <span className="text-[10px] font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2 py-0.5 rounded">
                Grounded Banking Guidance
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCoachChatOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              Hide Coach
            </button>
          </div>

          {/* Quick Suggestions Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Quick Prompts:</span>
            {[
              'What should I study next?',
              'Help me improve my accuracy.',
              'Plan two hours of study today.',
              'Should I take a mock test today?',
            ].map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => handleSendCoachQuery(promptText)}
                disabled={isChatLoading}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Chat Messages */}
          <div className="space-y-3 max-h-80 overflow-y-auto p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-xl p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#1D4ED8] text-white rounded-br-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-xs'
                  }`}
                >
                  <div className="font-semibold text-[10px] mb-1 opacity-75">
                    {msg.sender === 'user' ? 'You' : 'Bankora Study Coach'}
                  </div>
                  <div className="whitespace-pre-line space-y-1">{msg.text}</div>

                  {msg.actionSuggestion && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => handleRegeneratePlan(msg.actionSuggestion!.hours)}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-xs"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{msg.actionSuggestion.label}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl w-fit text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                <span>Coach is analyzing your active target and schedule...</span>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendCoachQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask anything about today's schedule, question selection, or topic pacing..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isChatLoading}
              className="flex-1 min-h-[42px] px-4 py-2.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={isChatLoading || !chatInput.trim()}
              className="min-h-[42px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-xs shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
