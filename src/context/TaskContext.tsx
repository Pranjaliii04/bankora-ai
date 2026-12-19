/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext.tsx';

export type TaskSubject =
  | 'Quantitative Aptitude'
  | 'Reasoning Ability'
  | 'English Language'
  | 'General Awareness and Current Affairs'
  | 'Computer Knowledge'
  | 'Mock Test'
  | 'Revision'
  | 'Custom Subject';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface StudyTask {
  id: string;
  userId: string;
  title: string;
  subject: TaskSubject;
  customSubjectName?: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  durationMinutes: number;
  priority: TaskPriority;
  notes?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export const TASK_SUBJECTS: TaskSubject[] = [
  'Quantitative Aptitude',
  'Reasoning Ability',
  'English Language',
  'General Awareness and Current Affairs',
  'Computer Knowledge',
  'Mock Test',
  'Revision',
  'Custom Subject',
];

interface TaskContextType {
  tasks: StudyTask[];
  getTasksForDate: (dateStr: string) => StudyTask[];
  getTodayTasks: () => StudyTask[];
  addTask: (taskData: Omit<StudyTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<{ success: boolean; error?: string }>;
  updateTask: (id: string, updates: Partial<Omit<StudyTask, 'id' | 'userId' | 'createdAt'>>) => Promise<{ success: boolean; error?: string }>;
  deleteTask: (id: string) => Promise<{ success: boolean; error?: string }>;
  toggleTaskCompletion: (id: string) => void;
  isLoading: boolean;
  isSavedLocally: boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const STORAGE_PREFIX = 'bankora_study_tasks_v2_';

// Helper to format Date to YYYY-MM-DD
export function formatDateToYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateString(): string {
  return formatDateToYYYYMMDD(new Date());
}

// Generate realistic starter tasks for the current week if none exist
function generateDefaultTasks(userId: string): StudyTask[] {
  const today = new Date();
  const todayStr = formatDateToYYYYMMDD(today);

  // Tomorrow
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatDateToYYYYMMDD(tomorrow);

  // Yesterday
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDateToYYYYMMDD(yesterday);

  return [
    {
      id: 'task-seed-1',
      userId,
      title: 'Simplification & Approximation 25 Rapid Drill',
      subject: 'Quantitative Aptitude',
      date: todayStr,
      startTime: '08:30 AM',
      durationMinutes: 45,
      priority: 'High',
      notes: 'Focus on fraction-to-percentage conversion and squares up to 40.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-2',
      userId,
      title: 'Circular Seating Arrangements (In/Out Facing)',
      subject: 'Reasoning Ability',
      date: todayStr,
      startTime: '11:00 AM',
      durationMinutes: 60,
      priority: 'High',
      notes: 'Solve 3 sets with dual variables within 18 minutes.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-3',
      userId,
      title: 'Economic Times Editorial & Reading Comprehension',
      subject: 'English Language',
      date: todayStr,
      startTime: '05:00 PM',
      durationMinutes: 45,
      priority: 'Medium',
      notes: 'Extract 10 unfamiliar banking vocabulary terms and review context.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-4',
      userId,
      title: 'Daily Banking Awareness & Monetary Policy Updates',
      subject: 'General Awareness and Current Affairs',
      date: todayStr,
      startTime: '07:30 PM',
      durationMinutes: 30,
      priority: 'Medium',
      notes: 'Review recent RBI notifications and repo rate announcements.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-5',
      userId,
      title: 'Quadratic Equations Signs Method Practice',
      subject: 'Quantitative Aptitude',
      date: tomorrowStr,
      startTime: '09:00 AM',
      durationMinutes: 45,
      priority: 'High',
      notes: 'Speed comparison of roots (x > y, x < y, CND).',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-6',
      userId,
      title: 'Full Prelims Mock Test (100 Qs / 60 Mins)',
      subject: 'Mock Test',
      date: tomorrowStr,
      startTime: '02:00 PM',
      durationMinutes: 60,
      priority: 'High',
      notes: 'Sectional locking simulation; aim for >= 85% accuracy.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-seed-7',
      userId,
      title: 'Syllogism "Only a Few" Possibility Rules',
      subject: 'Reasoning Ability',
      date: yesterdayStr,
      startTime: '10:00 AM',
      durationMinutes: 45,
      priority: 'Medium',
      notes: 'Focus on Venn diagrams and statements with negative qualifiers.',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user ? user.id : 'guest_aspirant';
  const storageKey = `${STORAGE_PREFIX}${userId}`;

  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load tasks on mount or when user changes
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Sanitize any legacy seed tasks that had fabricated completion
          const cleaned = parsed.map((t: StudyTask) => {
            if ((t.id === 'task-seed-1' || t.id === 'task-seed-7') && t.notes?.includes('Completed 20 questions')) {
              return { ...t, completed: false, notes: 'Focus on Venn diagrams and statements with negative qualifiers.' };
            }
            return t;
          });
          setTasks(cleaned);
        } else {
          const seeds = generateDefaultTasks(userId);
          setTasks(seeds);
          localStorage.setItem(storageKey, JSON.stringify(seeds));
        }
      } else {
        const seeds = generateDefaultTasks(userId);
        setTasks(seeds);
        localStorage.setItem(storageKey, JSON.stringify(seeds));
      }
    } catch {
      const seeds = generateDefaultTasks(userId);
      setTasks(seeds);
    } finally {
      setIsLoading(false);
    }
  }, [storageKey, userId]);

  const saveTasksToStorage = (updatedTasks: StudyTask[]) => {
    setTasks(updatedTasks);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedTasks));
    } catch {
      // Storage quota or browser restriction safe guard
    }
  };

  const getTasksForDate = (dateStr: string): StudyTask[] => {
    return tasks.filter((t) => t.date === dateStr);
  };

  const getTodayTasks = (): StudyTask[] => {
    const today = getTodayDateString();
    return getTasksForDate(today);
  };

  const addTask = async (
    taskData: Omit<StudyTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<{ success: boolean; error?: string }> => {
    if (!taskData.title.trim()) {
      return { success: false, error: 'Task title is required.' };
    }
    if (!taskData.date) {
      return { success: false, error: 'Please choose a study date.' };
    }
    if (!taskData.durationMinutes || taskData.durationMinutes <= 0) {
      return { success: false, error: 'Planned duration must be a positive number of minutes (e.g. 30, 45).' };
    }

    const newTask: StudyTask = {
      ...taskData,
      id: 'task_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newTask, ...tasks];
    saveTasksToStorage(updated);
    return { success: true };
  };

  const updateTask = async (
    id: string,
    updates: Partial<Omit<StudyTask, 'id' | 'userId' | 'createdAt'>>
  ): Promise<{ success: boolean; error?: string }> => {
    if (updates.title !== undefined && !updates.title.trim()) {
      return { success: false, error: 'Task title cannot be empty.' };
    }
    if (updates.durationMinutes !== undefined && updates.durationMinutes <= 0) {
      return { success: false, error: 'Planned duration must be greater than 0 minutes.' };
    }

    const updated = tasks.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      }
      return t;
    });

    saveTasksToStorage(updated);
    return { success: true };
  };

  const deleteTask = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const updated = tasks.filter((t) => t.id !== id);
    saveTasksToStorage(updated);
    return { success: true };
  };

  const toggleTaskCompletion = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          completed: !t.completed,
          updatedAt: new Date().toISOString(),
        };
      }
      return t;
    });
    saveTasksToStorage(updated);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        getTasksForDate,
        getTodayTasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompletion,
        isLoading,
        isSavedLocally: true,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useStudyTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useStudyTasks must be used within a TaskProvider');
  }
  return context;
};
