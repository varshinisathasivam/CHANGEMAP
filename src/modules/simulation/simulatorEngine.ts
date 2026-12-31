import { ActionPlan, QuestionnaireAnswers, SimulationDiff, TaskItem } from '@/types';
import { generateTasksFromAnswers } from '@/modules/action-plans/planGenerator';
import { detectConflicts } from '@/modules/impact-analysis/conflictDetector';

function resolveDependencyKeys(tasks: TaskItem[]): Map<string, string[]> {
  const idToKey = new Map<string, string>();
  tasks.forEach((t) => idToKey.set(t.id, t.templateKey ?? t.title));

  const map = new Map<string, string[]>();
  tasks.forEach((t) => {
    const key = t.templateKey ?? t.title;
    const depKeys = t.dependencies
      .map((id) => idToKey.get(id))
      .filter((k): k is string => Boolean(k))
      .sort();
    map.set(key, depKeys);
  });
  return map;
}

/**
 * Pure simulation engine: generates hypothetical tasks for modified answers
 * and computes a diff against the original plan WITHOUT mutating the original.
 */
export function runWhatIfSimulation(
  originalPlan: ActionPlan,
  hypotheticalAnswers: QuestionnaireAnswers
): SimulationDiff {
  const originalTasks = originalPlan.tasks.map((t) => ({ ...t, dependencies: [...t.dependencies] }));
  const simulatedTasks = generateTasksFromAnswers(
    `sim-${originalPlan.id}`,
    originalPlan.eventId,
    hypotheticalAnswers
  );

  const originalByKey = new Map<string, TaskItem>();
  originalTasks.forEach((t) => originalByKey.set(t.templateKey ?? t.title, t));

  const simulatedByKey = new Map<string, TaskItem>();
  simulatedTasks.forEach((t) => simulatedByKey.set(t.templateKey ?? t.title, t));

  const addedTasks = simulatedTasks.filter((t) => !originalByKey.has(t.templateKey ?? t.title));
  const removedTasks = originalTasks.filter((t) => !simulatedByKey.has(t.templateKey ?? t.title));

  const origDeps = resolveDependencyKeys(originalTasks);
  const simDeps = resolveDependencyKeys(simulatedTasks);

  const keyToTitle = new Map<string, string>();
  [...originalTasks, ...simulatedTasks].forEach((t) => {
    keyToTitle.set(t.templateKey ?? t.title, t.title);
  });

  const changedDependencies: SimulationDiff['changedDependencies'] = [];

  simulatedTasks.forEach((simTask) => {
    const key = simTask.templateKey ?? simTask.title;
    if (!originalByKey.has(key)) return;
    const before = origDeps.get(key) ?? [];
    const after = simDeps.get(key) ?? [];
    const added = after.filter((d) => !before.includes(d)).map((d) => keyToTitle.get(d) ?? d);
    const removed = before.filter((d) => !after.includes(d)).map((d) => keyToTitle.get(d) ?? d);
    if (added.length > 0 || removed.length > 0) {
      changedDependencies.push({
        taskTitle: simTask.title,
        templateKey: key,
        addedDependencies: added,
        removedDependencies: removed,
      });
    }
  });

  const originalConflicts = detectConflicts(originalPlan.id, originalTasks);
  const simulatedConflicts = detectConflicts(`sim-${originalPlan.id}`, simulatedTasks);

  const parts: string[] = [];
  if (addedTasks.length > 0) parts.push(`${addedTasks.length} added`);
  if (removedTasks.length > 0) parts.push(`${removedTasks.length} removed`);
  if (changedDependencies.length > 0) parts.push(`${changedDependencies.length} dependency change${changedDependencies.length === 1 ? '' : 's'}`);

  const summary =
    parts.length > 0
      ? `Simulation preview: ${parts.join(', ')}. Your saved plan has not been modified.`
      : 'No structural changes detected between your original answers and the simulated scenario.';

  return {
    addedTasks,
    removedTasks,
    changedDependencies,
    originalTasks,
    simulatedTasks,
    originalConflicts,
    simulatedConflicts,
    summary,
  };
}
