import React, { useEffect, useState } from 'react';
import { Calendar, Clock, GitBranch, MessageSquarePlus, ShieldAlert } from 'lucide-react';
import { TaskItem, TaskPriority, TaskStatus } from '@/types';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { PriorityBadge, TaskStatusBadge } from '@/components/common/StatusBadge';
import { useApp } from '@/context/AppContext';
import { formatDate, formatRelativeTime } from '@/utils/cn';

interface TaskDetailModalProps {
  task: TaskItem | null;
  allPlanTasks: TaskItem[];
  onClose: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  allPlanTasks,
  onClose,
}) => {
  const { updateTask, addTaskNote } = useApp();
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    if (!task) return;
    setStatus(task.status);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setNoteInput('');
  }, [task]);

  if (!task) return null;

  const prerequisites = allPlanTasks.filter((t) => task.dependencies.includes(t.id));
  const dependents = allPlanTasks.filter((t) => t.dependencies.includes(task.id));

  const hasChanges =
    status !== task.status || priority !== task.priority || dueDate !== task.dueDate;

  const handleSave = () => {
    updateTask(task.planId, task.id, { status, priority, dueDate });
    onClose();
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addTaskNote(task.planId, task.id, noteInput);
    setNoteInput('');
  };

  // Get live task notes from plan list in case a note was just added
  const liveTask = allPlanTasks.find((t) => t.id === task.id) ?? task;

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title={liveTask.title}
      description={`${liveTask.category} · Estimated ${liveTask.estimatedMinutes} min`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <TaskStatusBadge status={liveTask.status} />
          <PriorityBadge priority={liveTask.priority} />
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5" />
            Due {formatDate(liveTask.dueDate)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5" />
            {liveTask.estimatedMinutes} min
          </span>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Description
          </h4>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {liveTask.description}
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3.5 dark:border-indigo-900 dark:bg-indigo-950/40">
          <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4" />
            Why this is recommended
          </p>
          <p className="mt-1 text-xs text-indigo-700 dark:text-indigo-200 leading-relaxed">
            {liveTask.reason}
          </p>
        </div>

        {/* Editable Fields */}
        <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="blocked">Blocked</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Dependencies */}
        {(prerequisites.length > 0 || dependents.length > 0) && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                <GitBranch className="h-3.5 w-3.5 text-primary-700" />
                Prerequisites ({prerequisites.length})
              </p>
              {prerequisites.length === 0 ? (
                <p className="text-xs text-slate-400">No prerequisites required.</p>
              ) : (
                <ul className="space-y-1.5">
                  {prerequisites.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 dark:text-slate-300 truncate">{p.title}</span>
                      <TaskStatusBadge status={p.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                <GitBranch className="h-3.5 w-3.5 text-violet-600" />
                Unlocks ({dependents.length})
              </p>
              {dependents.length === 0 ? (
                <p className="text-xs text-slate-400">No downstream tasks.</p>
              ) : (
                <ul className="space-y-1.5">
                  {dependents.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-700 dark:text-slate-300 truncate">{d.title}</span>
                      <TaskStatusBadge status={d.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Notes & Updates ({liveTask.notes.length})
          </h4>
          <form onSubmit={handleAddNote} className="flex gap-2 mb-3">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Add a reminder or update note (do not enter passwords/OTPs)..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <Button type="submit" variant="outline" size="sm" leftIcon={<MessageSquarePlus className="h-4 w-4" />}>
              Add
            </Button>
          </form>
          {liveTask.notes.length > 0 ? (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {liveTask.notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <p className="text-slate-800 dark:text-slate-200">{n.content}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {n.author} · {formatRelativeTime(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No notes yet.</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};
