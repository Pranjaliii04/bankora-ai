/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  StudyTask,
  TaskSubject,
  TaskPriority,
  TASK_SUBJECTS
} from '../../context/TaskContext.tsx';
import { X, Calendar, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Omit<StudyTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  initialTask?: StudyTask | null;
  defaultDate?: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTask,
  defaultDate,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<TaskSubject>('Quantitative Aptitude');
  const [customSubjectName, setCustomSubjectName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [notes, setNotes] = useState('');
  const [completed, setCompleted] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setSubject(initialTask.subject);
      setCustomSubjectName(initialTask.customSubjectName || '');
      setDate(initialTask.date);
      setStartTime(initialTask.startTime || '');
      setDurationMinutes(initialTask.durationMinutes || 45);
      setPriority(initialTask.priority);
      setNotes(initialTask.notes || '');
      setCompleted(initialTask.completed);
    } else {
      setTitle('');
      setSubject('Quantitative Aptitude');
      setCustomSubjectName('');
      setDate(defaultDate || new Date().toISOString().split('T')[0]);
      setStartTime('');
      setDurationMinutes(45);
      setPriority('Medium');
      setNotes('');
      setCompleted(false);
    }
    setErrorMessage(null);
  }, [initialTask, defaultDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Please enter a task title.');
      return;
    }

    if (subject === 'Custom Subject' && !customSubjectName.trim()) {
      setErrorMessage('Please specify your custom subject name.');
      return;
    }

    if (!date) {
      setErrorMessage('Please select a date.');
      return;
    }

    if (!durationMinutes || durationMinutes <= 0) {
      setErrorMessage('Planned duration must be greater than 0 minutes.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await onSave({
        title: title.trim(),
        subject,
        customSubjectName: subject === 'Custom Subject' ? customSubjectName.trim() : undefined,
        date,
        startTime: startTime.trim() || undefined,
        durationMinutes: Number(durationMinutes),
        priority,
        notes: notes.trim() || undefined,
        completed,
      });

      if (res.success) {
        onClose();
      } else {
        setErrorMessage(res.error || 'Failed to save study task.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#0c1a30]/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-5 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="pr-8">
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
            Study Planner
          </span>
          <h3 className="text-xl font-bold text-[#0c1a30] dark:text-white mt-0.5">
            {initialTask ? 'Edit Study Task' : 'Add New Study Task'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Schedule a targeted practice session, revision block, or mock test.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5 animate-in fade-in duration-150"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Task Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Title */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-200 block">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Simplification & Number Series 25 Qs"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
            />
          </div>

          {/* Subject & Custom Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                Subject Area <span className="text-rose-500">*</span>
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as TaskSubject)}
                className="w-full min-h-[42px] px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8]"
              >
                {TASK_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            {subject === 'Custom Subject' ? (
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                  Custom Subject Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Banking Law, Interview Prep"
                  value={customSubjectName}
                  onChange={(e) => setCustomSubjectName(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8]"
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                  Priority Level
                </label>
                <div className="flex rounded-xl border border-slate-300 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800 min-h-[42px]">
                  {(['Low', 'Medium', 'High'] as TaskPriority[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-1.5 rounded-lg text-center font-medium transition-all cursor-pointer ${
                        priority === p
                          ? p === 'High'
                            ? 'bg-rose-500 text-white font-bold shadow-xs'
                            : p === 'Medium'
                            ? 'bg-[#1D4ED8] text-white font-bold shadow-xs'
                            : 'bg-slate-700 dark:bg-slate-600 text-white font-bold shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Date, Start Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Date */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                Study Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:border-[#1D4ED8]"
                />
              </div>
            </div>

            {/* Start Time (Optional) */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                Start Time <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 09:30 AM"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8]"
              />
            </div>

            {/* Planned Duration (Minutes) */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-200 block">
                Duration (Mins) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="5"
                step="5"
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-mono focus:outline-hidden focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-200 block">
              Study Notes &amp; Objectives <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Review formulas first, solve 20 problems, analyze time per question..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-hidden focus:border-[#1D4ED8]"
            />
          </div>

          {/* Completed Checkbox if editing */}
          {initialTask && (
            <div className="pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200 select-none">
                <input
                  type="checkbox"
                  checked={completed}
                  onChange={(e) => setCompleted(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="font-semibold">Mark task as completed</span>
              </label>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] disabled:opacity-50 text-white font-semibold shadow-xs cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : initialTask ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
