import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  FolderKanban,
  GitBranch,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PlanStatusBadge } from '@/components/common/StatusBadge';
import { ConfirmDialog } from '@/components/common/Modal';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { detectConflicts, getPlanProgress } from '@/modules/impact-analysis/conflictDetector';
import { formatDate } from '@/utils/cn';
import { PlanStatus } from '@/types';

export const MyPlansPage: React.FC = () => {
  const { plans, updatePlanStatus, deletePlan } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PlanStatus>('active');
  const [planToDelete, setPlanToDelete] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return plans.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const eventTitle = getLifeEventById(p.eventId)?.title.toLowerCase() ?? '';
        return p.title.toLowerCase().includes(q) || eventTitle.includes(q);
      }
      return true;
    });
  }, [plans, search, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Plans"
        description="Manage all your active, completed, and archived life-change action plans."
        actions={
          <Link to="/plans/new">
            <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Create New Plan</Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plans by title or life event..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['active', 'completed', 'archived', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                statusFilter === tab
                  ? 'bg-primary-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No plans match your filter"
          description="Create a new life-change plan or switch status filters to view other plans."
          action={
            <Link to="/plans/new">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Create New Plan</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((plan) => {
            const event = getLifeEventById(plan.eventId);
            const progress = getPlanProgress(plan.tasks);
            const conflictCount = detectConflicts(plan.id, plan.tasks).length;
            return (
              <Card key={plan.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${event?.accentColor ?? 'bg-slate-100 text-slate-600'}`}>
                        <LifeEventIcon name={event?.iconName ?? 'Compass'} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                          {plan.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {event?.title} · Target {formatDate(plan.targetDate)}
                        </p>
                      </div>
                    </div>
                    <PlanStatusBadge status={plan.status} />
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {plan.summary}
                  </p>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 dark:text-slate-400">
                        {progress.completed} of {progress.total - progress.skipped} tasks completed
                      </span>
                      <span className="font-semibold text-primary-700 dark:text-primary-400">
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-primary-700 transition-all"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                  </div>

                  {conflictCount > 0 && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {conflictCount} sequence warning{conflictCount === 1 ? '' : 's'}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Link to={`/plans/${plan.id}`}>
                      <Button size="sm">Open Plan</Button>
                    </Link>
                    <Link to={`/impact-map?plan=${plan.id}`}>
                      <Button variant="outline" size="sm" leftIcon={<GitBranch className="h-3.5 w-3.5" />}>
                        Map
                      </Button>
                    </Link>
                  </div>
                  <div className="flex items-center gap-1">
                    {plan.status === 'active' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updatePlanStatus(plan.id, 'archived')}
                        title="Archive plan"
                        aria-label={`Archive ${plan.title}`}
                      >
                        <Archive className="h-4 w-4 text-slate-500" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPlanToDelete(plan.id)}
                      title="Delete plan"
                      aria-label={`Delete ${plan.title}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(planToDelete)}
        onClose={() => setPlanToDelete(null)}
        onConfirm={() => {
          if (planToDelete) deletePlan(planToDelete);
        }}
        title="Delete action plan?"
        message="This will permanently remove the selected plan and all of its tasks from your local workspace."
        confirmLabel="Delete Plan"
      />
    </div>
  );
};
