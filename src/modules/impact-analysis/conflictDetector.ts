import { DependencyConflict, TaskItem } from '@/types';

/**
 * Analyses a plan's tasks and dependency graph to detect potentially invalid
 * task sequences (e.g., completing a dependent task before its prerequisite,
 * or scheduling a dependent task earlier than a prerequisite).
 */
export function detectConflicts(planId: string, tasks: TaskItem[]): DependencyConflict[] {
  const taskMap = new Map<string, TaskItem>();
  tasks.forEach((t) => taskMap.set(t.id, t));

  const conflicts: DependencyConflict[] = [];

  for (const task of tasks) {
    for (const depId of task.dependencies) {
      const prereq = taskMap.get(depId);
      if (!prereq) continue;

      // Conflict 1: Dependent task completed before prerequisite is completed/skipped
      if (
        task.status === 'completed' &&
        prereq.status !== 'completed' &&
        prereq.status !== 'skipped'
      ) {
        conflicts.push({
          id: `conflict-order-${task.id}-${prereq.id}`,
          planId,
          title: 'Out-of-order task completion',
          affectedTaskIds: [prereq.id, task.id],
          affectedTaskTitles: [prereq.title, task.title],
          explanation: `"${task.title}" is marked Completed, even though its prerequisite "${prereq.title}" is currently ${prereq.status.replace('_', ' ')}. Completing dependent steps early can lead to missed verifications or rework.`,
          recommendation: `Review and complete "${prereq.title}" immediately, or revert "${task.title}" to In Progress until the prerequisite is verified.`,
          severity: 'high',
        });
      }

      // Conflict 2: Dependent task is marked In Progress while prerequisite is Blocked
      if (task.status === 'in_progress' && prereq.status === 'blocked') {
        conflicts.push({
          id: `conflict-blocked-${task.id}-${prereq.id}`,
          planId,
          title: 'Active task depends on a blocked prerequisite',
          affectedTaskIds: [prereq.id, task.id],
          affectedTaskTitles: [prereq.title, task.title],
          explanation: `"${task.title}" is In Progress while "${prereq.title}" is Blocked. Work on this step may be halted or need to be redone.`,
          recommendation: `Resolve the blocker on "${prereq.title}" first or mark "${task.title}" as Blocked until ready.`,
          severity: 'high',
        });
      }

      // Conflict 3: Dependent task due date is scheduled before prerequisite due date
      if (
        task.status !== 'completed' &&
        task.status !== 'skipped' &&
        prereq.status !== 'completed' &&
        prereq.status !== 'skipped' &&
        task.dueDate < prereq.dueDate
      ) {
        conflicts.push({
          id: `conflict-date-${task.id}-${prereq.id}`,
          planId,
          title: 'Schedule sequence mismatch',
          affectedTaskIds: [prereq.id, task.id],
          affectedTaskTitles: [prereq.title, task.title],
          explanation: `"${task.title}" is due on ${task.dueDate}, which is earlier than its prerequisite "${prereq.title}" (due ${prereq.dueDate}).`,
          recommendation: `Reschedule "${task.title}" to a date on or after ${prereq.dueDate}, or pull "${prereq.title}" forward.`,
          severity: 'medium',
        });
      }

      // Conflict 4: Prerequisite skipped while dependent task is active/pending
      if (
        prereq.status === 'skipped' &&
        (task.status === 'pending' || task.status === 'in_progress') &&
        task.priority === 'high'
      ) {
        conflicts.push({
          id: `conflict-skipped-${task.id}-${prereq.id}`,
          planId,
          title: 'High-priority task missing skipped prerequisite',
          affectedTaskIds: [prereq.id, task.id],
          affectedTaskTitles: [prereq.title, task.title],
          explanation: `"${prereq.title}" was skipped, yet high-priority dependent task "${task.title}" still relies on it.`,
          recommendation: `Confirm that skipping "${prereq.title}" does not prevent completing "${task.title}".`,
          severity: 'low',
        });
      }
    }
  }

  return conflicts;
}

export function getPlanProgress(tasks: TaskItem[]): {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  blocked: number;
  skipped: number;
  percentage: number;
} {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const blocked = tasks.filter((t) => t.status === 'blocked').length;
  const skipped = tasks.filter((t) => t.status === 'skipped').length;
  const activeDenominator = total - skipped;
  const percentage =
    activeDenominator <= 0 ? (total > 0 ? 100 : 0) : Math.round((completed / activeDenominator) * 100);

  return { total, completed, inProgress, pending, blocked, skipped, percentage };
}
