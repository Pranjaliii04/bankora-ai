/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  StudentTarget,
  GeneratedStudyPlan,
  PlannedTaskItem,
} from '../../types/targetCoach.ts';
import { useStudyTasks, TaskSubject } from '../../context/TaskContext.tsx';
import {
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  BarChart3,
  Layers,
  ChevronDown,
  ChevronUp,
  Info,
  Check,
  ShieldCheck,
  Award,
} from 'lucide-react';

interface GeneratedPlanViewProps {
  target: StudentTarget;
  plan: GeneratedStudyPlan | null;
  isLoading: boolean;
  onGeneratePlan: () => void;
  onClose?: () => void;
  selectedDate: string;
}

export const GeneratedPlanView: React.FC<GeneratedPlanViewProps> = ({
  target,
  plan,
  isLoading,
  onGeneratePlan,
  onClose,
  selectedDate,
}) => {
  const { addTask } = useStudyTasks();
  const [addedTasksMap, setAddedTasksMap] = useState<Record<string, boolean>>({});
  const [isBulkAdding, setIsBulkAdding] = useState(false);
  const [bulkAddMessage, setBulkAddMessage] = useState<string | null>(null);

  // Add individual task to study planner
  const handleAddTaskToPlanner = async (item: PlannedTaskItem) => {
    try {
      const res = await addTask({
        title: item.title,
        subject: item.subject,
        date: selectedDate,
        durationMinutes: item.durationMinutes,
        priority: item.priority,
        notes: item.notes,
        completed: false,
      });

      if (res.success) {
        setAddedTasksMap((prev) => ({ ...prev, [item.id]: true }));
      }
    } catch (err) {
      console.warn('Failed to add task to planner:', err);
    }
  };

  // Bulk add all plan tasks to the selected day in Study Planner
  const handleAddAllToPlanner = async () => {
    if (!plan || !plan.dailyTaskBlueprint) return;
    setIsBulkAdding(true);
    setBulkAddMessage(null);

    let addedCount = 0;
    for (const item of plan.dailyTaskBlueprint) {
      if (!addedTasksMap[item.id]) {
        const res = await addTask({
          title: item.title,
          subject: item.subject,
          date: selectedDate,
          durationMinutes: item.durationMinutes,
          priority: item.priority,
          notes: item.notes,
          completed: false,
        });
        if (res.success) {
          addedCount++;
          setAddedTasksMap((prev) => ({ ...prev, [item.id]: true }));
        }
      }
    }

    setIsBulkAdding(false);
    setBulkAddMessage(`Added ${addedCount} actionable task(s) to your Study Planner for ${selectedDate}!`);
    setTimeout(() => setBulkAddMessage(null), 5000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
              AI Achievement Coach
            </span>
            {plan?.feasibilityRating && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  plan.feasibilityRating === 'Realistic'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : plan.feasibilityRating === 'Aggressive'
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    : plan.feasibilityRating === 'Requires Urgent Pacing'
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                }`}
              >
                {plan.feasibilityRating}
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#0c1a30] dark:text-white mt-1">
            Personalized Study Blueprint for {target.examName} {target.stage}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Targeting {target.targetScore}/{target.maxMarks} marks with {target.dailyHours} hours/day study commitment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGeneratePlan}
            disabled={isLoading}
            className="min-h-[40px] px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-60 text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{plan ? 'Regenerate Study Plan' : 'Generate My Study Plan'}</span>
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="py-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center mx-auto border border-blue-200 dark:border-blue-800 animate-pulse">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
              Synthesizing Your Banking Exam Strategy...
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
              Analyzing score gaps, sectional weightages, and weak topics using Bankora AI's Gemini engine.
            </p>
          </div>
        </div>
      )}

      {!isLoading && !plan && (
        <div className="py-10 text-center space-y-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto border border-slate-200 dark:border-slate-700 shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#0c1a30] dark:text-white">
              No Study Plan Generated Yet
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
              Click below to generate a tailored timetable and daily task schedule calibrated to your {target.targetScore} marks target.
            </p>
          </div>
          <button
            type="button"
            onClick={onGeneratePlan}
            className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-teal-300" />
            <span>Generate My Study Plan</span>
          </button>
        </div>
      )}

      {!isLoading && plan && (
        <div className="space-y-6">
          {/* Strategic Summary Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 text-xs text-[#0c1a30] dark:text-slate-200 leading-relaxed space-y-2">
            <div className="flex items-center gap-2 font-bold text-blue-900 dark:text-blue-200">
              <Sparkles className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />
              <span>Target Analysis & Strategy</span>
            </div>
            <p>{plan.strategicSummary}</p>
          </div>

          {/* Subject Allocation Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Recommended Daily Time Allocation ({target.dailyHours} Hours / Day)
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-900 dark:text-blue-300">Quant</span>
                  <span className="font-mono font-bold text-[#1D4ED8] dark:text-blue-400">
                    {plan.subjectAllocation.quantPercent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 dark:bg-blue-500 rounded-full"
                    style={{ width: `${plan.subjectAllocation.quantPercent}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block">
                  ~{Math.round((target.dailyHours * 60 * plan.subjectAllocation.quantPercent) / 100)} mins/day
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-teal-900 dark:text-teal-300">Reasoning</span>
                  <span className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {plan.subjectAllocation.reasoningPercent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 dark:bg-teal-500 rounded-full"
                    style={{ width: `${plan.subjectAllocation.reasoningPercent}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block">
                  ~{Math.round((target.dailyHours * 60 * plan.subjectAllocation.reasoningPercent) / 100)} mins/day
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-900 dark:text-indigo-300">English</span>
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">
                    {plan.subjectAllocation.englishPercent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full"
                    style={{ width: `${plan.subjectAllocation.englishPercent}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono block">
                  ~{Math.round((target.dailyHours * 60 * plan.subjectAllocation.englishPercent) / 100)} mins/day
                </span>
              </div>
            </div>
          </div>

          {/* Actionable Daily Tasks Blueprint */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <div>
                <h4 className="text-sm font-bold text-[#0c1a30] dark:text-white">
                  Daily Actionable Task Blueprint
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add these recommended tasks directly into your Study Planner for {selectedDate}.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddAllToPlanner}
                disabled={isBulkAdding}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add All to Selected Day ({selectedDate})</span>
              </button>
            </div>

            {bulkAddMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{bulkAddMessage}</span>
              </div>
            )}

            <div className="space-y-2.5">
              {plan.dailyTaskBlueprint.map((item) => {
                const isAdded = !!addedTasksMap[item.id];
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600">
                          {item.subject}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            item.priority === 'High'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              : item.priority === 'Medium'
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.priority} Priority
                        </span>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500" />
                          {item.durationMinutes} mins
                        </span>
                      </div>

                      <h5 className="text-xs font-bold text-[#0c1a30] dark:text-white">{item.title}</h5>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{item.notes}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddTaskToPlanner(item)}
                      disabled={isAdded}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer shrink-0 transition-all inline-flex items-center gap-1 self-start sm:self-auto ${
                        isAdded
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-600 dark:hover:border-blue-400 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 shadow-2xs'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Added to Schedule</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Planner</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly Milestones */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              4-Week Target Progression Milestones
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {plan.weeklyMilestones.map((m) => (
                <div
                  key={m.weekNumber}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300">
                      Week {m.weekNumber}
                    </span>
                    <h5 className="text-xs font-bold text-[#0c1a30] dark:text-white pt-0.5">{m.title}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {m.targetDescription}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-teal-800 dark:text-teal-400 font-mono">
                    {m.benchmark}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Revision & Mock Schedule */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Revision & Mock Simulation Cadence
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {plan.revisionAndMockSchedule.map((rev, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider block">
                    {rev.phase}
                  </span>
                  <div className="text-xs font-bold text-[#0c1a30] dark:text-white">{rev.frequency}</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-0.5">{rev.focus}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Rationale */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
            <span className="font-bold text-[#0c1a30] dark:text-white block">Priority Rationale:</span>
            <p>{plan.priorityRationale}</p>
          </div>

          {/* Required Disclaimer */}
          <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Notice & Disclaimer:</strong> {plan.disclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
