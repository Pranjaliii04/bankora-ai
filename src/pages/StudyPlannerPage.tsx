/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout.tsx';
import { useNavigation } from '../context/NavigationContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  useStudyTasks,
  StudyTask,
  TaskSubject,
  TASK_SUBJECTS,
  formatDateToYYYYMMDD,
  getTodayDateString
} from '../context/TaskContext.tsx';
import { TaskModal } from '../components/planner/TaskModal.tsx';
import { StudentTarget, GeneratedStudyPlan } from '../types/targetCoach.ts';
import {
  getActiveTarget,
  saveStudentTarget,
  updateTargetStatus,
  getPlanForTarget,
  savePlanForTarget,
} from '../utils/targetStorage.ts';
import { calculateStudentAnalytics } from '../utils/analyticsCalculations.ts';
import { SetTargetModal } from '../components/target/SetTargetModal.tsx';
import { TargetProgressCard } from '../components/target/TargetProgressCard.tsx';
import { GeneratedPlanView } from '../components/target/GeneratedPlanView.tsx';
import { AiCoachChatCard } from '../components/target/AiCoachChatCard.tsx';
import { TodayStudyPlanCard } from '../components/coach/TodayStudyPlanCard.tsx';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  AlertCircle,
  Layers,
  Sparkles,
  Info,
  Target,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  BarChart2,
} from 'lucide-react';

export const StudyPlannerPage: React.FC = () => {
  const { navigate } = useNavigation();
  const { user } = useAuth();
  const userId = user ? user.id : 'guest_aspirant';

  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  } = useStudyTasks();

  // Target Coach State
  const [activeTarget, setActiveTarget] = useState<StudentTarget | null>(() => getActiveTarget(userId));
  const [activePlan, setActivePlan] = useState<GeneratedStudyPlan | null>(null);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState<boolean>(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [showPlanView, setShowPlanView] = useState<boolean>(false);
  const [showCoachChat, setShowCoachChat] = useState<boolean>(false);

  // Load active target and its generated plan on mount and user switch
  useEffect(() => {
    const current = getActiveTarget(userId);
    setActiveTarget(current);
    if (current) {
      const plan = getPlanForTarget(current.id);
      setActivePlan(plan);
    } else {
      setActivePlan(null);
    }
  }, [userId]);

  // Week offset (0 = current week, -1 = last week, +1 = next week)
  const [weekOffset, setWeekOffset] = useState<number>(0);

  // Today string
  const todayStr = useMemo(() => getTodayDateString(), []);

  // Currently selected date (defaults to today)
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Filter state
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);

  // Task deletion confirmation state
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Calculate 7 days for the displayed week (Monday through Sunday)
  const weekDays = useMemo(() => {
    const baseDate = new Date();
    // Shift week by weekOffset
    baseDate.setDate(baseDate.getDate() + weekOffset * 7);

    // Find Monday of that week (assuming Monday is start of week)
    const dayOfWeek = baseDate.getDay(); // 0 is Sun, 1 is Mon...
    const distanceToMonday = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;
    const monday = new Date(baseDate);
    monday.setDate(baseDate.getDate() + distanceToMonday);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = formatDateToYYYYMMDD(d);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNumber = d.getDate();
      const monthShort = d.toLocaleDateString('en-US', { month: 'short' });

      days.push({
        date: d,
        dateStr,
        dayName,
        dayShort,
        dayNumber,
        monthShort,
        isToday: dateStr === todayStr,
      });
    }
    return days;
  }, [weekOffset, todayStr]);

  // Tasks for the selected day
  const rawDayTasks = useMemo(() => {
    return tasks.filter((t) => t.date === selectedDate);
  }, [tasks, selectedDate]);

  // Filtered tasks for the selected day
  const filteredDayTasks = useMemo(() => {
    return rawDayTasks.filter((t) => {
      const matchesSubject = subjectFilter === 'All' || t.subject === subjectFilter;
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
          ? !t.completed
          : t.completed;
      return matchesSubject && matchesStatus;
    });
  }, [rawDayTasks, subjectFilter, statusFilter]);

  // Progress metrics for selected day
  const totalTasks = rawDayTasks.length;
  const completedTasks = rawDayTasks.filter((t) => t.completed).length;
  const remainingTasks = totalTasks - completedTasks;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalDurationMinutes = rawDayTasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
  const completedDurationMinutes = rawDayTasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + (t.durationMinutes || 0), 0);

  // Handlers
  const handleOpenAdd = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: StudyTask) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (
    taskData: Omit<StudyTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    if (editingTask) {
      return await updateTask(editingTask.id, taskData);
    } else {
      return await addTask(taskData);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingTaskId) {
      await deleteTask(deletingTaskId);
      setDeletingTaskId(null);
    }
  };

  // Target Coach Handlers
  const generatePlanForTarget = async (tgt: StudentTarget) => {
    setIsGeneratingPlan(true);
    setShowPlanView(true);
    try {
      const studentAnalytics = calculateStudentAnalytics(userId, 'all');
      const res = await fetch('/api/target-coach/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: tgt,
          studentAnalytics: {
            overallAccuracy: studentAnalytics.overallAccuracy,
            totalAttempted: studentAnalytics.totalAttempted,
            needsImprovementTopics: studentAnalytics.needsImprovementTopics.map((t) => ({
              topicName: t.topicName,
              accuracyPercentage: t.accuracyPercentage,
            })),
          },
        }),
      });

      if (!res.ok) throw new Error('Failed to analyze target');
      const data = await res.json();
      if (data.plan) {
        savePlanForTarget(data.plan);
        setActivePlan(data.plan);
      }
    } catch (err) {
      console.warn('Target plan generation failed:', err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleSaveTarget = (newTarget: StudentTarget) => {
    saveStudentTarget(newTarget, userId);
    setActiveTarget(newTarget);
    setIsTargetModalOpen(false);
    generatePlanForTarget(newTarget);
  };

  const handleToggleTargetStatus = (status: 'active' | 'completed' | 'paused') => {
    if (!activeTarget) return;
    updateTargetStatus(activeTarget.id, status, userId);
    setActiveTarget((prev) => (prev ? { ...prev, status } : null));
  };

  const getSubjectBadge = (subject: TaskSubject, customName?: string) => {
    if (subject === 'Custom Subject') {
      return customName || 'Custom';
    }
    switch (subject) {
      case 'Quantitative Aptitude':
        return 'Quant';
      case 'Reasoning Ability':
        return 'Reasoning';
      case 'English Language':
        return 'English';
      case 'General Awareness and Current Affairs':
        return 'Current Affairs / GA';
      case 'Computer Knowledge':
        return 'Computer';
      case 'Mock Test':
        return 'Mock Test';
      case 'Revision':
        return 'Revision';
      default:
        return subject;
    }
  };

  const getSubjectColor = (subject: TaskSubject) => {
    switch (subject) {
      case 'Quantitative Aptitude':
        return 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Reasoning Ability':
        return 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800';
      case 'English Language':
        return 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
      case 'General Awareness and Current Affairs':
        return 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Computer Knowledge':
        return 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800';
      case 'Mock Test':
        return 'bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'Revision':
        return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700';
    }
  };

  const selectedDayInfo = useMemo(() => {
    const found = weekDays.find((d) => d.dateStr === selectedDate);
    if (found) return found;

    const parsed = new Date(selectedDate);
    const valid = !isNaN(parsed.getTime());
    const d = valid ? parsed : new Date();
    return {
      date: d,
      dateStr: selectedDate,
      dayName: valid ? d.toLocaleDateString('en-US', { weekday: 'long' }) : 'Selected Day',
      dayShort: valid ? d.toLocaleDateString('en-US', { weekday: 'short' }) : 'Day',
      monthShort: valid ? d.toLocaleDateString('en-US', { month: 'short' }) : '',
      dayNumber: valid ? d.getDate() : 0,
      isToday: selectedDate === todayStr,
    };
  }, [weekDays, selectedDate, todayStr]);

  return (
    <AppLayout
      pageTitle="Personalized Study Planner"
      pageDescription="Organize your banking exam preparation schedule by day, manage structured tasks, and track real completion progress."
      breadcrumbs={[{ label: 'Study Planner' }]}
    >
      <div className="space-y-6 max-w-6xl">
        {/* Active Target Coach Section or Onboarding CTA */}
        {activeTarget ? (
          <div className="space-y-4">
            <TargetProgressCard
              target={activeTarget}
              onEdit={() => setIsTargetModalOpen(true)}
              onToggleStatus={handleToggleTargetStatus}
              onOpenPlan={() => setShowPlanView((prev) => !prev)}
              onOpenCoach={() => setShowCoachChat((prev) => !prev)}
            />

            {/* Quick Toggle Tabs for AI Plan & AI Coach */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPlanView((prev) => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 min-h-[40px] ${
                  showPlanView
                    ? 'bg-[#1D4ED8] text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{showPlanView ? 'Hide Study Plan Blueprint' : 'View AI Study Plan Blueprint'}</span>
                {showPlanView ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setShowCoachChat((prev) => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 min-h-[40px] ${
                  showCoachChat
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{showCoachChat ? 'Hide AI Coach' : 'Ask My AI Coach'}</span>
                {showCoachChat ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Expanded Study Plan View */}
            {showPlanView && (
              <GeneratedPlanView
                target={activeTarget}
                plan={activePlan}
                isLoading={isGeneratingPlan}
                onGeneratePlan={() => generatePlanForTarget(activeTarget)}
                onClose={() => setShowPlanView(false)}
                selectedDate={selectedDate}
              />
            )}

            {/* Expanded AI Coach Chat Card */}
            {showCoachChat && (
              <AiCoachChatCard target={activeTarget} userId={userId} />
            )}
          </div>
        ) : (
          <div className="bg-gradient-to-r from-[#0c1a30] to-[#1D4ED8] rounded-3xl p-6 sm:p-7 text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 tracking-wide uppercase">
                  AI Target Setting & Achievement Coach
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Set Your Target Score & Unlock Tailored Pacing
              </h3>
              <p className="text-xs text-blue-100 leading-relaxed">
                Choose your exam (IBPS PO/Clerk, SBI PO/Clerk, RRB), set your target marks, and let Bankora AI analyze your score gaps, recommend daily study hours, and schedule actionable tasks.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsTargetModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-teal-400 hover:bg-teal-300 text-[#0c1a30] text-xs font-black shadow-md cursor-pointer transition-all inline-flex items-center gap-2 shrink-0 self-start md:self-center"
            >
              <Target className="w-4 h-4 text-[#0c1a30]" />
              <span>Set My Target</span>
            </button>
          </div>
        )}

        {/* TODAY'S AI STUDY PLAN CARD */}
        <TodayStudyPlanCard
          activeTarget={activeTarget}
          onOpenTargetModal={() => setIsTargetModalOpen(true)}
        />

        {/* Top Planner Controls & Week Navigation */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
              Weekly Routine
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0c1a30] dark:text-white">
              {weekDays[0].monthShort} {weekDays[0].dayNumber} – {weekDays[6].monthShort} {weekDays[6].dayNumber}, {weekDays[0].date.getFullYear()}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any day to inspect tasks or navigate between study weeks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Week navigation buttons */}
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => setWeekOffset((prev) => prev - 1)}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setWeekOffset(0);
                  setSelectedDate(todayStr);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer min-h-[36px] ${
                  weekOffset === 0 ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Current Week
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((prev) => prev + 1)}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* "Set My Target" Button */}
            <button
              onClick={() => setIsTargetModalOpen(true)}
              type="button"
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 text-[#0c1a30] dark:text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all min-h-[42px]"
            >
              <Target className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{activeTarget ? 'Set New Target' : 'Set My Target'}</span>
            </button>

            {/* "Add Study Task" Button */}
            <button
              onClick={handleOpenAdd}
              type="button"
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Study Task</span>
            </button>
          </div>
        </div>

        {/* 7 Days of the Week Selector Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {weekDays.map((day) => {
            const isSelected = selectedDate === day.dateStr;
            const dayTaskCount = tasks.filter((t) => t.date === day.dateStr).length;
            const dayCompletedCount = tasks.filter((t) => t.date === day.dateStr && t.completed).length;

            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => setSelectedDate(day.dateStr)}
                className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-between min-h-[92px] ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-blue-50/70 dark:bg-blue-950/50 shadow-sm ring-2 ring-[#1D4ED8]/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <span>{day.dayShort}</span>
                  {day.isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" title="Today" />
                  )}
                </div>

                <div className={`text-xl font-extrabold ${isSelected ? 'text-[#1D4ED8] dark:text-blue-400' : 'text-[#0c1a30] dark:text-white'}`}>
                  {day.dayNumber}
                </div>

                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  {dayTaskCount === 0 ? (
                    <span className="text-slate-400 dark:text-slate-500">0 tasks</span>
                  ) : (
                    <span className={dayCompletedCount === dayTaskCount ? 'text-emerald-700 dark:text-emerald-400 font-bold' : ''}>
                      {dayCompletedCount}/{dayTaskCount} done
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Daily Progress Indicator & Metrics Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#0c1a30] dark:text-white">
                  {selectedDayInfo.dayName}, {selectedDayInfo.monthShort} {selectedDayInfo.dayNumber}
                </h3>
                {selectedDayInfo.isToday && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    Today
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Real-time progress calculated from your scheduled tasks for this day.
              </p>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-[#1D4ED8] dark:text-blue-400 font-mono">
                {progressPercent}%
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Completed</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-teal-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* 4 Daily Summary Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Total Scheduled</span>
              <span className="text-lg font-bold text-[#0c1a30] dark:text-white font-mono">{totalTasks} Tasks</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Completed</span>
              <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400 font-mono">{completedTasks} Tasks</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Remaining</span>
              <span className="text-lg font-bold text-blue-700 dark:text-blue-400 font-mono">{remainingTasks} Tasks</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Planned Study Time</span>
              <span className="text-lg font-bold text-[#0c1a30] dark:text-white font-mono">
                {totalDurationMinutes > 0
                  ? `${Math.floor(totalDurationMinutes / 60)}h ${totalDurationMinutes % 60}m`
                  : '0m'}
              </span>
            </div>
          </div>
        </div>

        {/* Task List Section & Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
          {/* Controls Bar: Search & Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <h4 className="text-base font-bold text-[#0c1a30] dark:text-white">
                Scheduled Tasks
              </h4>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                ({filteredDayTasks.length} {filteredDayTasks.length === 1 ? 'task' : 'tasks'})
              </span>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Subject Filter */}
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden focus:border-[#1D4ED8] min-h-[38px]"
              >
                <option value="All">All Subjects</option>
                {TASK_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
                {(['all', 'active', 'completed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-md capitalize font-medium transition-colors cursor-pointer min-h-[34px] ${
                      statusFilter === st
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-2xs font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks List */}
          {filteredDayTasks.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-700">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                  No Tasks Found for this Day
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed">
                  {rawDayTasks.length > 0
                    ? 'No tasks match your selected subject or status filter.'
                    : 'You have not scheduled any study sessions for this date yet.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-xs cursor-pointer inline-flex items-center gap-1.5 min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Study Task for {selectedDayInfo.dayShort}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDayTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    task.completed
                      ? 'bg-emerald-50/30 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/70'
                      : 'bg-white dark:bg-slate-800/50 border-slate-200/90 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 shadow-2xs'
                  }`}
                >
                  {/* Left: Completion Toggle & Task Information */}
                  <div className="flex items-start gap-3.5">
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={() => toggleTaskCompletion(task.id)}
                      className="mt-0.5 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer shrink-0 p-1"
                      title={task.completed ? 'Reopen task' : 'Mark task completed'}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 fill-emerald-50 dark:fill-emerald-950" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-slate-400 dark:hover:text-slate-400" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Subject Badge */}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getSubjectColor(
                            task.subject
                          )}`}
                        >
                          {getSubjectBadge(task.subject, task.customSubjectName)}
                        </span>

                        {/* Priority Badge */}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            task.priority === 'High'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              : task.priority === 'Medium'
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {task.priority} Priority
                        </span>

                        {/* Timing info */}
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          {task.startTime ? `${task.startTime} · ` : ''}
                          {task.durationMinutes} mins
                        </span>
                      </div>

                      <h5
                        className={`text-sm font-bold ${
                          task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-[#0c1a30] dark:text-white'
                        }`}
                      >
                        {task.title}
                      </h5>

                      {task.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-0.5">
                          {task.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions (Edit, Delete) */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(task)}
                      className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                      title="Edit Task"
                      aria-label="Edit Task"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingTaskId(task.id)}
                      className="p-2 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                      title="Delete Task"
                      aria-label="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Persistence Notice */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-700 dark:text-slate-200">Device Storage:</strong> Study tasks and completion records are saved locally in this browser session. When database tables are configured, your schedule will automatically synchronize to your cloud profile.
          </p>
        </div>
      </div>

      {/* Task Creation / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        defaultDate={selectedDate}
      />

      {/* Target Setting / Edit Modal */}
      <SetTargetModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        onSave={handleSaveTarget}
        initialTarget={activeTarget}
        userId={userId}
      />

      {/* Delete Confirmation Dialog */}
      {deletingTaskId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0c1a30]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-800">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#0c1a30] dark:text-white">Delete Study Task?</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to remove this task from your study schedule? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingTaskId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs cursor-pointer min-h-[40px]"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};
