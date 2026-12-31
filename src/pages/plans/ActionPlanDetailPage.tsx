import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Calendar,
  CheckCircle2,
  GitBranch,
  Search,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import {
  PlanStatusBadge,
  PriorityBadge,
  SeverityBadge,
  TaskStatusBadge,
} from '@/components/common/StatusBadge';
import { TaskDetailModal } from '@/components/tasks/TaskDetailModal';
import { detectConflicts, getPlanProgress } from '@/modules/impact-analysis/conflictDetector';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { formatDate, isOverdue } from '@/utils/cn';
import { TaskItem, TaskPriority, TaskStatus } from '@/types';

export const ActionPlanDetailPage: React.FC = () => {
  const { planId } = useParams<{ planId: string }>();
  const { plans, updateTask, updatePlanStatus } = useApp();

  const plan = plans.find((p) => p.id === planId);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'status'>('dueDate');
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);

  const conflicts = useMemo(
    () => (plan ? detectConflicts(plan.id, plan.tasks) : []),
    [plan]
  );

  const progress = useMemo(
    () => (plan ? getPlanProgress(plan.tasks) : null),
    [plan]
  );

  const filteredTasks = useMemo(() => {
    if (!plan) return [];
    const priorityRank: Record<TaskPriority, number> = { high: 1, medium: 2, low: 3 };
    return plan.tasks
      .filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return priorityRank[a.priority] - priorityRank[b.priority];
        if (sortBy === 'status') return a.status.localeCompare(b.status);
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [plan, statusFilter, priorityFilter, search, sortBy]);

  if (!plan || !progress) {
    return (
      <Card className="text-center py-12">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Plan not found</h2>
        <p className="mt-1 text-sm text-slate-500">This plan may have been removed.</p>
        <Link to="/plans" className="mt-4 inline-block">
          <Button>Back to My Plans</Button>
        </Link>
      </Card>
    );
  }

  const event = getLifeEventById(plan.eventId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={plan.title}
        description={`${event?.title ?? 'Life Event'} · Target completion: ${formatDate(plan.targetDate)}`}
        badge={<PlanStatusBadge status={plan.status} />}
        actions={
          <>
            <Link to={`/impact-map?plan=${plan.id}`}>
              <Button variant="outline" size="sm" leftIcon={<GitBranch className="h-4 w-4" />}>
                Impact Map
              </Button>
            </Link>
            <Link to={`/simulator?plan=${plan.id}`}>
              <Button variant="outline" size="sm" leftIcon={<Sliders className="h-4 w-4" />}>
                What-if
              </Button>
            </Link>
            {plan.status === 'active' && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Archive className="h-4 w-4" />}
                onClick={() => updatePlanStatus(plan.id, 'archived')}
              >
                Archive
              </Button>
            )}
          </>
        }
      />

      {/* Progress Overview */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Action Plan Progress
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {progress.completed} completed · {progress.inProgress} in progress · {progress.pending} pending · {progress.blocked} blocked · {progress.skipped} skipped
            </p>
          </div>
          <span className="text-3xl font-extrabold gradient-text">
            {progress.percentage}%
          </span>
        </div>
        <div className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full progress-gradient animate-progress-bar"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </Card>

      {/* Conflict Detection Warnings */}
      {conflicts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            Conflict Detection ({conflicts.length} potential sequence issue{conflicts.length === 1 ? '' : 's'})
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {conflicts.map((conflict) => (
              <div
                key={conflict.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/80 dark:bg-amber-950/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {conflict.title}
                  </h3>
                  <SeverityBadge severity={conflict.severity} />
                </div>
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {conflict.explanation}
                </p>
                <p className="mt-2 text-xs font-medium text-amber-900 dark:text-amber-200">
                  Recommendation: {conflict.recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks in this plan..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="blocked">Blocked</option>
            <option value="skipped">Skipped</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'dueDate' | 'priority' | 'status')}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            aria-label="Sort tasks"
          >
            <option value="dueDate">Sort by Due Date</option>
            <option value="priority">Sort by Priority</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => {
          const overdue = isOverdue(task.dueDate, task.status);
          const depTitles = task.dependencies
            .map((id) => plan.tasks.find((t) => t.id === id)?.title)
            .filter(Boolean);
          return (
            <div
              key={task.id}
              className="rounded-2xl glass-card glass-card-hover p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTask(task)}
                      className="text-left text-base font-semibold text-slate-900 hover:text-primary-700 dark:text-white dark:hover:text-primary-400"
                    >
                      {task.title}
                    </button>
                    <TaskStatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {task.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {task.category}
                    </span>
                    <span className={`inline-flex items-center gap-1 ${overdue ? 'text-red-600 font-semibold' : ''}`}>
                      <Calendar className="h-3.5 w-3.5" />
                      {overdue ? 'Overdue · ' : 'Due '}
                      {formatDate(task.dueDate)}
                    </span>
                    {depTitles.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GitBranch className="h-3.5 w-3.5 text-primary-600" />
                        Depends on: {depTitles.join(', ')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {task.status !== 'completed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      onClick={() => updateTask(plan.id, task.id, { status: 'completed' })}
                    >
                      Complete
                    </Button>
                  )}
                  {task.status !== 'skipped' && task.status !== 'completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<SkipForward className="h-3.5 w-3.5" />}
                      onClick={() => updateTask(plan.id, task.id, { status: 'skipped' })}
                    >
                      Skip
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedTask(task)}
                  >
                    Details
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400 text-center pt-2">
        Note: Suggestions are general planning guidance and are not legal or financial advice.
      </p>

      <TaskDetailModal
        task={selectedTask}
        allPlanTasks={plan.tasks}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};
