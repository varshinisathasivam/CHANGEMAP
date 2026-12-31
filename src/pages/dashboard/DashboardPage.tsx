import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  GitBranch,
  PlusCircle,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PriorityBadge, TaskStatusBadge } from '@/components/common/StatusBadge';
import { LifeEventIcon } from '@/components/common/LifeEventIcon';
import { getLifeEventById } from '@/modules/life-events/eventsData';
import { detectConflicts, getPlanProgress } from '@/modules/impact-analysis/conflictDetector';
import { formatDate, formatRelativeTime, isOverdue } from '@/utils/cn';

const PIE_COLORS = ['#635BDB', '#8B5CF6', '#A78BFA', '#16A34A', '#F59E0B', '#EC4899', '#0EA5E9', '#14B8A6'];

export const DashboardPage: React.FC = () => {
  const { user, plans, activities, updateTask, resolvedTheme } = useApp();
  const isDark = resolvedTheme === 'dark';

  const activePlans = useMemo(() => plans.filter((p) => p.status === 'active'), [plans]);

  const stats = useMemo(() => {
    const allActiveTasks = activePlans.flatMap((p) => p.tasks);
    const completed = allActiveTasks.filter((t) => t.status === 'completed').length;
    const pending = allActiveTasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length;
    const blocked = allActiveTasks.filter((t) => t.status === 'blocked').length;
    const skipped = allActiveTasks.filter((t) => t.status === 'skipped').length;
    const actionableTotal = Math.max(allActiveTasks.length - skipped, 0);
    const overallProgress = actionableTotal > 0 ? Math.round((completed / actionableTotal) * 100) : 0;
    const conflicts = activePlans.reduce((sum, p) => sum + detectConflicts(p.id, p.tasks).length, 0);
    return { activePlans: activePlans.length, completed, pending, blocked, conflicts, overallProgress };
  }, [activePlans]);

  const chartData = useMemo(() => {
    const allTasks = activePlans.flatMap((p) => p.tasks);
    return [
      { name: 'Completed', count: allTasks.filter((t) => t.status === 'completed').length, color: isDark ? '#4ADE80' : '#16A34A' },
      { name: 'In Progress', count: allTasks.filter((t) => t.status === 'in_progress').length, color: isDark ? '#9B8CFF' : '#635BDB' },
      { name: 'Pending', count: allTasks.filter((t) => t.status === 'pending').length, color: isDark ? '#C4B5FD' : '#A78BFA' },
      { name: 'Blocked', count: allTasks.filter((t) => t.status === 'blocked').length, color: isDark ? '#FB7185' : '#EF4444' },
      { name: 'Skipped', count: allTasks.filter((t) => t.status === 'skipped').length, color: isDark ? '#FBBF24' : '#F59E0B' },
    ];
  }, [activePlans, isDark]);

  const eventDistributionData = useMemo(() => {
    const counts = new Map<string, number>();
    plans.forEach((p) => {
      const label = getLifeEventById(p.eventId)?.shortTitle ?? p.eventId;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [plans]);

  const formattedToday = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return '';
    }
  }, []);

  const upcomingTasks = useMemo(() => {
    return activePlans
      .flatMap((p) => p.tasks.map((t) => ({ ...t, planTitle: p.title })))
      .filter((t) => t.status !== 'completed' && t.status !== 'skipped')
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [activePlans]);

  const priorityTasks = useMemo(() => {
    return activePlans
      .flatMap((p) => p.tasks.map((t) => ({ ...t, planTitle: p.title })))
      .filter((t) => t.priority === 'high' && t.status !== 'completed' && t.status !== 'skipped')
      .slice(0, 4);
  }, [activePlans]);

  const summaryCards = [
    {
      label: 'Active Plans',
      value: stats.activePlans,
      icon: FolderKanban,
      tone: 'bg-gradient-to-br from-primary-500/15 to-secondary-500/20 text-primary-600 dark:text-[#C4B5FD]',
      ring: 'hover:border-primary-300/80',
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      icon: CheckCircle2,
      tone: 'bg-emerald-500/15 text-[#16A34A] dark:text-[#4ADE80]',
      ring: 'hover:border-emerald-300/80',
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      icon: Clock,
      tone: 'bg-amber-500/15 text-[#F59E0B] dark:text-[#FBBF24]',
      ring: 'hover:border-amber-300/80',
    },
    {
      label: 'Blocked Tasks',
      value: stats.blocked,
      icon: AlertTriangle,
      tone: 'bg-red-500/15 text-[#EF4444] dark:text-[#FB7185]',
      ring: 'hover:border-red-300/80',
    },
    {
      label: 'Overall Progress',
      value: `${stats.overallProgress}%`,
      icon: Sparkles,
      tone: 'bg-gradient-to-br from-[#635BDB]/15 to-[#A78BFA]/20 text-[#635BDB] dark:text-[#9B8CFF]',
      ring: 'hover:border-primary-300/80',
    },
  ];

  const tooltipStyle = {
    borderRadius: '14px',
    border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #E5E3FD',
    backgroundColor: isDark ? '#171A2B' : '#FFFFFF',
    color: isDark ? '#F4F3FF' : '#17172B',
    boxShadow: '0 10px 25px -8px rgba(99,91,219,0.22)',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Premium Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl brand-btn-gradient p-6 sm:p-7 text-white shadow-float">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-accent/30 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-[11px] font-semibold text-white/95 mb-2.5">
              <Sparkles className="h-3 w-3" />
              Personal Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user.fullName.split(' ')[0]}!
            </h1>
            <p className="mt-1 text-sm text-white/85">
              {formattedToday ? `${formattedToday} · ` : ''}Here is your live progress across active life transitions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/simulator">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 backdrop-blur px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-white/25"
              >
                <Sliders className="h-4 w-4" />
                What-if Simulator
              </button>
            </Link>
            <Link to="/plans/new">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-primary-700 shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <PlusCircle className="h-4 w-4" />
                Create New Plan
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Conflict Notice Banner if any */}
      {stats.conflicts > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/90 backdrop-blur px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-amber-800/80 dark:bg-amber-950/40">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[#F59E0B] dark:bg-amber-900/60">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                {stats.conflicts} dependency sequence {stats.conflicts === 1 ? 'warning' : 'warnings'} detected
              </p>
              <p className="text-xs text-amber-800/90 dark:text-amber-300 mt-0.5">
                Review affected tasks on the Impact Map to prevent out-of-order updates.
              </p>
            </div>
          </div>
          <Link to="/impact-map" className="shrink-0">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Inspect Map
            </Button>
          </Link>
        </div>
      )}

      {/* Floating KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl glass-card glass-card-hover p-5 flex items-center justify-between ${card.ring}`}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#77778E] dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#17172B] dark:text-white">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {activePlans.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No active plans yet"
          description="Select a life event and answer a few quick questions to generate your first personalised action plan with dependency mapping."
          action={
            <Link to="/plans/new">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>Create Your First Plan</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Plans */}
          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-[#17172B] dark:text-white">
                Active Life Event Plans
              </h2>
              <Link
                to="/plans"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {activePlans.map((plan) => {
                const event = getLifeEventById(plan.eventId);
                const progress = getPlanProgress(plan.tasks);
                const conflicts = detectConflicts(plan.id, plan.tasks).length;
                return (
                  <div
                    key={plan.id}
                    className="group rounded-2xl border border-slate-200/70 bg-white/75 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-primary-700"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${event?.accentColor ?? 'bg-slate-100 text-slate-600'}`}>
                          <LifeEventIcon name={event?.iconName ?? 'Compass'} className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/plans/${plan.id}`}
                            className="text-sm font-bold text-[#17172B] hover:text-primary-600 dark:text-white dark:hover:text-primary-400 truncate block"
                          >
                            {plan.title}
                          </Link>
                          <p className="text-xs text-[#77778E] dark:text-slate-400 mt-0.5">
                            Target: {formatDate(plan.targetDate)} · {progress.completed}/{progress.total - progress.skipped} done
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {conflicts > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                            <AlertTriangle className="h-3 w-3" />
                            {conflicts}
                          </span>
                        )}
                        <span className="text-sm font-extrabold gradient-text">
                          {progress.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full progress-gradient animate-progress-bar"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                    <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs">
                      <Link
                        to={`/plans/${plan.id}`}
                        className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                      >
                        Open Action Plan →
                      </Link>
                      <Link
                        to={`/impact-map?plan=${plan.id}`}
                        className="inline-flex items-center gap-1 font-medium text-[#77778E] hover:text-primary-600 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        Impact Map
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Task Progress Chart (Recharts) */}
          <Card className="lg:col-span-5 flex flex-col">
            <div className="mb-4">
              <h2 className="text-base font-bold text-[#17172B] dark:text-white">
                Task Progress Overview
              </h2>
              <p className="text-xs text-[#77778E] dark:text-slate-400 mt-0.5">
                Distribution of tasks across active plans
              </p>
            </div>
            <div className="h-64 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? '#A2A1B8' : '#77778E' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: isDark ? '#A2A1B8' : '#77778E' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={42}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Life Event Distribution Chart */}
          <Card className="lg:col-span-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="md:w-1/3">
                <h2 className="text-base font-bold text-[#17172B] dark:text-[#F4F3FF]">
                  Life Event Distribution
                </h2>
                <p className="mt-1 text-xs text-[#77778E] dark:text-[#A2A1B8]">
                  Breakdown of all saved plans across life-event categories.
                </p>
                <div className="mt-4 space-y-2">
                  {eventDistributionData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 text-[#17172B] dark:text-[#F4F3FF]">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {entry.name}
                      </span>
                      <span className="font-semibold text-[#77778E] dark:text-[#A2A1B8]">
                        {entry.value} {entry.value === 1 ? 'plan' : 'plans'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-52 w-full md:flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={eventDistributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {eventDistributionData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          {/* Priority Tasks */}
          <Card className="lg:col-span-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#17172B] dark:text-white">
                Priority Tasks
              </h2>
              <Link
                to="/tasks"
                className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                All tasks
              </Link>
            </div>
            {priorityTasks.length === 0 ? (
              <p className="text-sm text-[#77778E]">All high-priority tasks are completed.</p>
            ) : (
              <div className="space-y-2.5">
                {priorityTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/75 px-4 py-3 transition-all hover:border-primary-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#17172B] dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-[#77778E] dark:text-slate-400 truncate mt-0.5">
                        {task.planTitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <TaskStatusBadge status={task.status} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateTask(task.planId, task.id, { status: 'completed' })}
                        aria-label={`Mark ${task.title} complete`}
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming Deadlines */}
          <Card className="lg:col-span-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#17172B] dark:text-white">
                Upcoming Deadlines
              </h2>
              <Calendar className="h-4 w-4 text-primary-500" />
            </div>
            <div className="space-y-2.5">
              {upcomingTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/75 px-4 py-3 transition-all hover:border-primary-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#17172B] dark:text-white truncate">
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            overdue ? 'text-[#EF4444]' : 'text-[#77778E] dark:text-slate-400'
                          }`}
                        >
                          {overdue ? 'Overdue · ' : ''}
                          {formatDate(task.dueDate)}
                        </span>
                        <PriorityBadge priority={task.priority} />
                      </div>
                    </div>
                    <Link
                      to={`/plans/${task.planId}`}
                      className="text-xs font-semibold text-primary-600 hover:underline shrink-0 dark:text-primary-400"
                    >
                      View
                    </Link>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Recent Activities Timeline */}
          <Card className="lg:col-span-8">
            <h2 className="text-base font-bold text-[#17172B] dark:text-white mb-4">
              Recent Activities
            </h2>
            <div className="space-y-3.5 border-l-2 border-primary-100 pl-4 ml-1.5 dark:border-primary-900/60">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="relative text-sm">
                  <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full brand-btn-gradient ring-4 ring-white dark:ring-slate-900" />
                  <p className="text-[#17172B] dark:text-slate-200 font-medium">{act.description}</p>
                  <p className="text-xs text-[#77778E] mt-0.5">
                    {act.planTitle ? `${act.planTitle} · ` : ''}
                    {formatRelativeTime(act.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="lg:col-span-4">
            <h2 className="text-base font-bold text-[#17172B] dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="grid gap-3">
              <Link
                to="/plans/new"
                className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-[#17172B] transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
              >
                <span className="inline-flex items-center gap-2.5">
                  <PlusCircle className="h-4 w-4 text-primary-600" />
                  Start a new life event plan
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/impact-map"
                className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-[#17172B] transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
              >
                <span className="inline-flex items-center gap-2.5">
                  <GitBranch className="h-4 w-4 text-secondary-500" />
                  Open Change Impact Map
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/simulator"
                className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-semibold text-[#17172B] transition-all hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Sliders className="h-4 w-4 text-accent" />
                  Run What-if Simulation
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
