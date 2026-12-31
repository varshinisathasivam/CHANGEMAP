import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Columns3,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PriorityBadge, TaskStatusBadge } from '@/components/common/StatusBadge';
import { TaskDetailModal } from '@/components/tasks/TaskDetailModal';
import { formatDate, isOverdue } from '@/utils/cn';
import { TaskItem, TaskPriority, TaskStatus } from '@/types';

const STATUS_TABS: Array<{ id: 'all' | TaskStatus; label: string }> = [
  { id: 'all', label: 'All Tasks' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'blocked', label: 'Blocked' },
];

export const TasksPage: React.FC = () => {
  const { plans, getAllTasks, updateTask } = useApp();
  const [tab, setTab] = useState<'all' | TaskStatus>('all');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');
  const [viewMode, setViewMode] = useState<'list' | 'card' | 'kanban'>('list');
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);

  const allTasks = useMemo(() => getAllTasks(), [getAllTasks]);

  const categories = useMemo(
    () => Array.from(new Set(allTasks.map((t) => t.category))).sort(),
    [allTasks]
  );

  const filtered = useMemo(() => {
    const rank: Record<TaskPriority, number> = { high: 1, medium: 2, low: 3 };
    return allTasks
      .filter((t) => {
        if (tab !== 'all' && t.status !== tab) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.planTitle.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) =>
        sortBy === 'priority' ? rank[a.priority] - rank[b.priority] : a.dueDate.localeCompare(b.dueDate)
      );
  }, [allTasks, tab, priorityFilter, categoryFilter, search, sortBy]);

  const selectedPlanTasks = useMemo(() => {
    if (!selectedTask) return [];
    return plans.find((p) => p.id === selectedTask.planId)?.tasks ?? [];
  }, [plans, selectedTask]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Search, filter, update, and add notes to tasks across every life-change plan."
        actions={
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                viewMode === 'list'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                viewMode === 'card'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
              }`}
              aria-label="Card view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                viewMode === 'kanban'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-[#A2A1B8] dark:hover:text-[#F4F3FF]'
              }`}
              aria-label="Kanban board view"
            >
              <Columns3 className="h-3.5 w-3.5" />
              Board
            </button>
          </div>
        }
      />

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STATUS_TABS.map((t) => {
          const count =
            t.id === 'all'
              ? allTasks.length
              : allTasks.filter((item) => item.status === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-primary-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  tab === t.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, plans, or categories..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#171A2B] dark:text-[#F4F3FF]"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-white/15 dark:bg-[#171A2B] dark:text-[#F4F3FF]"
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'dueDate' | 'priority')}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No tasks found"
          description="Try adjusting your search query or status filters."
        />
      ) : viewMode === 'list' ? (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
              <tr>
                <th className="px-5 py-3.5">Task</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <tr
                    key={task.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedTask(task)}
                        className="font-medium text-slate-900 hover:text-primary-700 text-left dark:text-white dark:hover:text-primary-400"
                      >
                        {task.title}
                      </button>
                      <p className="text-xs text-slate-500">{task.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400 max-w-[180px] truncate">
                      {task.planTitle}
                    </td>
                    <td className="px-4 py-3.5">
                      <TaskStatusBadge status={task.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className={`px-4 py-3.5 text-xs whitespace-nowrap ${overdue ? 'text-red-600 font-semibold' : 'text-slate-600 dark:text-slate-400'}`}>
                      {overdue ? 'Overdue · ' : ''}
                      {formatDate(task.dueDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {task.status !== 'completed' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateTask(task.planId, task.id, { status: 'completed' })}
                            title="Mark complete"
                            aria-label={`Mark ${task.title} complete`}
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => setSelectedTask(task)}>
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      ) : viewMode === 'kanban' ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {(
            [
              {
                id: 'todo',
                title: 'To Do',
                statuses: ['pending', 'blocked', 'skipped'] as TaskStatus[],
                targetStatus: 'pending' as TaskStatus,
                accent: 'bg-slate-400',
              },
              {
                id: 'in_progress',
                title: 'In Progress',
                statuses: ['in_progress'] as TaskStatus[],
                targetStatus: 'in_progress' as TaskStatus,
                accent: 'bg-[#635BDB] dark:bg-[#9B8CFF]',
              },
              {
                id: 'completed',
                title: 'Completed',
                statuses: ['completed'] as TaskStatus[],
                targetStatus: 'completed' as TaskStatus,
                accent: 'bg-[#16A34A] dark:bg-[#4ADE80]',
              },
            ] as const
          ).map((col) => {
            const colTasks = filtered.filter((t) => col.statuses.includes(t.status));
            return (
              <div
                key={col.id}
                className="flex flex-col rounded-3xl border border-slate-200/70 bg-white/60 p-4 backdrop-blur-md dark:border-white/10 dark:bg-[#171A2B]/60"
              >
                <div className="mb-3.5 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.accent}`} />
                    <h2 className="text-sm font-bold text-[#17172B] dark:text-[#F4F3FF]">
                      {col.title}
                    </h2>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#77778E] dark:bg-[#20243A] dark:text-[#A2A1B8]">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {colTasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-[#77778E] dark:border-white/10 dark:text-[#A2A1B8]">
                      No tasks in {col.title}
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const overdue = isOverdue(task.dueDate, task.status);
                      return (
                        <div
                          key={task.id}
                          className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card dark:border-white/10 dark:bg-[#20243A]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <PriorityBadge priority={task.priority} />
                            <span className="text-[11px] text-[#77778E] dark:text-[#A2A1B8] truncate">
                              {task.category}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedTask(task)}
                            className="mt-2.5 block text-left text-sm font-semibold text-[#17172B] hover:text-primary-600 dark:text-[#F4F3FF] dark:hover:text-[#9B8CFF]"
                          >
                            {task.title}
                          </button>
                          <p className="mt-1 text-xs text-[#77778E] dark:text-[#A2A1B8] truncate">
                            {task.planTitle}
                          </p>
                          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-white/10">
                            <span className={`text-[11px] font-medium ${overdue ? 'text-[#EF4444] dark:text-[#FB7185]' : 'text-[#77778E] dark:text-[#A2A1B8]'}`}>
                              {overdue ? 'Overdue · ' : ''}
                              {formatDate(task.dueDate)}
                            </span>
                            <div className="flex items-center gap-1">
                              {col.id === 'todo' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateTask(task.planId, task.id, { status: 'in_progress' })}
                                >
                                  Start
                                </Button>
                              )}
                              {col.id !== 'completed' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateTask(task.planId, task.id, { status: 'completed' })}
                                  aria-label={`Mark ${task.title} complete`}
                                >
                                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-[#4ADE80]" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <Card key={task.id} className="glass-card-hover flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <TaskStatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="mt-3 text-left text-sm font-semibold text-slate-900 hover:text-primary-700 dark:text-white dark:hover:text-primary-400 block"
                  >
                    {task.title}
                  </button>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {task.planTitle} · {task.category}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className={`inline-flex items-center gap-1 text-xs ${overdue ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(task.dueDate)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {task.status !== 'completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateTask(task.planId, task.id, { status: 'completed' })}
                        aria-label={`Mark ${task.title} complete`}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => setSelectedTask(task)}>
                      Details
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TaskDetailModal
        task={selectedTask}
        allPlanTasks={selectedPlanTasks}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};
