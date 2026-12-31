import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, History, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PlanStatusBadge } from '@/components/common/StatusBadge';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { getPlanProgress } from '@/modules/impact-analysis/conflictDetector';
import { formatDate, formatRelativeTime } from '@/utils/cn';

export const HistoryPage: React.FC = () => {
  const { plans, activities } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'archived'>('all');

  const historicalPlans = useMemo(() => {
    return plans
      .filter((p) => p.status === 'completed' || p.status === 'archived')
      .filter((p) => (statusFilter === 'all' ? true : p.status === statusFilter))
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        const eventTitle = getLifeEventById(p.eventId)?.title.toLowerCase() ?? '';
        return p.title.toLowerCase().includes(q) || eventTitle.includes(q);
      });
  }, [plans, statusFilter, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="History"
        description="Review completed and archived life events along with historical task activity."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search historical plans..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {(['all', 'completed', 'archived'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                statusFilter === tab
                  ? 'bg-primary-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {historicalPlans.length === 0 ? (
            <EmptyState
              icon={<History className="h-6 w-6" />}
              title="No historical plans found"
              description="Completed and archived life-change plans will appear here for future reference."
            />
          ) : (
            historicalPlans.map((plan) => {
              const event = getLifeEventById(plan.eventId);
              const progress = getPlanProgress(plan.tasks);
              return (
                <Card key={plan.id} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${event?.accentColor ?? 'bg-slate-100'}`}>
                      <LifeEventIcon name={event?.iconName ?? 'Compass'} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                          {plan.title}
                        </h3>
                        <PlanStatusBadge status={plan.status} />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{event?.title}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Finished {formatDate(plan.completedAt ?? plan.updatedAt)}
                        </span>
                        <span>
                          {progress.completed}/{progress.total} tasks completed
                        </span>
                      </p>
                    </div>
                  </div>
                  <Link to={`/plans/${plan.id}`} className="shrink-0">
                    <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                      View Details
                    </Button>
                  </Link>
                </Card>
              );
            })
          )}
        </div>

        <Card className="lg:col-span-4 h-fit">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Task Update Log
          </h2>
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {activities.map((act) => (
              <div key={act.id} className="border-l-2 border-primary-200 pl-3 dark:border-primary-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {act.action}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {act.description}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {formatRelativeTime(act.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
