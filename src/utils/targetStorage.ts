/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StudentTarget, GeneratedStudyPlan } from '../types/targetCoach.ts';

const TARGETS_PREFIX = 'bankora_targets_';
const ACTIVE_TARGET_PREFIX = 'bankora_active_target_';
const PLANS_PREFIX = 'bankora_target_plan_';

/**
 * Returns all targets created by the student
 */
export function getStudentTargets(userId: string = 'guest_aspirant'): StudentTarget[] {
  try {
    const raw = localStorage.getItem(`${TARGETS_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Failed to load targets from storage:', err);
    return [];
  }
}

/**
 * Returns the currently active target for the student, or null
 */
export function getActiveTarget(userId: string = 'guest_aspirant'): StudentTarget | null {
  try {
    const all = getStudentTargets(userId);
    const activeId = localStorage.getItem(`${ACTIVE_TARGET_PREFIX}${userId}`);
    if (activeId) {
      const found = all.find((t) => t.id === activeId);
      if (found && found.status === 'active') return found;
    }
    // Fallback to first active target
    return all.find((t) => t.status === 'active') || null;
  } catch (err) {
    console.warn('Failed to get active target:', err);
    return null;
  }
}

/**
 * Saves or updates a student target and maintains active pointer
 */
export function saveStudentTarget(
  target: StudentTarget,
  userId: string = 'guest_aspirant'
): StudentTarget {
  try {
    const all = getStudentTargets(userId);
    const existingIndex = all.findIndex((t) => t.id === target.id);
    let updated: StudentTarget[];

    if (existingIndex >= 0) {
      updated = [...all];
      updated[existingIndex] = { ...target, updatedAt: new Date().toISOString() };
    } else {
      updated = [{ ...target, updatedAt: new Date().toISOString() }, ...all];
    }

    // If this target is active, set it as the active target ID
    if (target.status === 'active') {
      localStorage.setItem(`${ACTIVE_TARGET_PREFIX}${userId}`, target.id);
    }

    localStorage.setItem(`${TARGETS_PREFIX}${userId}`, JSON.stringify(updated));
    return target;
  } catch (err) {
    console.warn('Failed to save target to storage:', err);
    return target;
  }
}

/**
 * Sets an existing target as active
 */
export function setActiveTarget(targetId: string, userId: string = 'guest_aspirant'): void {
  try {
    const all = getStudentTargets(userId);
    const updated = all.map((t) => {
      if (t.id === targetId) {
        return { ...t, status: 'active' as const, updatedAt: new Date().toISOString() };
      }
      return t;
    });
    localStorage.setItem(`${TARGETS_PREFIX}${userId}`, JSON.stringify(updated));
    localStorage.setItem(`${ACTIVE_TARGET_PREFIX}${userId}`, targetId);
  } catch (err) {
    console.warn('Failed to set active target:', err);
  }
}

/**
 * Updates a target's status ('active' | 'completed' | 'paused')
 */
export function updateTargetStatus(
  targetId: string,
  status: 'active' | 'completed' | 'paused',
  userId: string = 'guest_aspirant'
): void {
  try {
    const all = getStudentTargets(userId);
    const updated = all.map((t) => {
      if (t.id === targetId) {
        return { ...t, status, updatedAt: new Date().toISOString() };
      }
      return t;
    });
    localStorage.setItem(`${TARGETS_PREFIX}${userId}`, JSON.stringify(updated));

    // If active pointer was this target and we're pausing/completing, clear pointer
    const activeId = localStorage.getItem(`${ACTIVE_TARGET_PREFIX}${userId}`);
    if (activeId === targetId && status !== 'active') {
      // Find another active target if available
      const another = updated.find((t) => t.status === 'active');
      if (another) {
        localStorage.setItem(`${ACTIVE_TARGET_PREFIX}${userId}`, another.id);
      } else {
        localStorage.removeItem(`${ACTIVE_TARGET_PREFIX}${userId}`);
      }
    } else if (status === 'active') {
      localStorage.setItem(`${ACTIVE_TARGET_PREFIX}${userId}`, targetId);
    }
  } catch (err) {
    console.warn('Failed to update target status:', err);
  }
}

/**
 * Deletes a target and its plan
 */
export function deleteTarget(targetId: string, userId: string = 'guest_aspirant'): void {
  try {
    const all = getStudentTargets(userId);
    const updated = all.filter((t) => t.id !== targetId);
    localStorage.setItem(`${TARGETS_PREFIX}${userId}`, JSON.stringify(updated));

    const activeId = localStorage.getItem(`${ACTIVE_TARGET_PREFIX}${userId}`);
    if (activeId === targetId) {
      const nextActive = updated.find((t) => t.status === 'active');
      if (nextActive) {
        localStorage.setItem(`${ACTIVE_TARGET_PREFIX}${userId}`, nextActive.id);
      } else {
        localStorage.removeItem(`${ACTIVE_TARGET_PREFIX}${userId}`);
      }
    }

    localStorage.removeItem(`${PLANS_PREFIX}${targetId}`);
  } catch (err) {
    console.warn('Failed to delete target:', err);
  }
}

/**
 * Retrieves the stored plan for a specific target
 */
export function getPlanForTarget(targetId: string): GeneratedStudyPlan | null {
  try {
    const raw = localStorage.getItem(`${PLANS_PREFIX}${targetId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to get plan for target:', err);
    return null;
  }
}

/**
 * Saves a generated study plan for a target
 */
export function savePlanForTarget(plan: GeneratedStudyPlan): void {
  try {
    localStorage.setItem(`${PLANS_PREFIX}${plan.targetId}`, JSON.stringify(plan));
  } catch (err) {
    console.warn('Failed to save study plan:', err);
  }
}
