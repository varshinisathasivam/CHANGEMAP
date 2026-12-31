import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GitBranch,
  MinusCircle,
  Play,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { getVisibleQuestions } from '@/modules/life-events/questionnaires';
import { runWhatIfSimulation } from '@/modules/simulation/simulatorEngine';
import { QuestionnaireAnswers, SimulationDiff } from '@/types';

export const SimulatorPage: React.FC = () => {
  const { plans, resolvedTheme } = useApp();
  const isDark = resolvedTheme === 'dark';
  const [searchParams] = useSearchParams();

  const queryPlanId = searchParams.get('plan');
  const defaultPlanId = queryPlanId || plans.find((p) => p.status === 'active')?.id || plans[0]?.id || '';
  const [selectedPlanId, setSelectedPlanId] = useState(defaultPlanId);
  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];

  // Simulation state is intentionally isolated from saved plans
  const [simAnswers, setSimAnswers] = useState<QuestionnaireAnswers>(() =>
    selectedPlan ? JSON.parse(JSON.stringify(selectedPlan.answers)) : {}
  );
  const [diff, setDiff] = useState<SimulationDiff | null>(null);

  useEffect(() => {
    if (queryPlanId && queryPlanId !== selectedPlanId) {
      const target = plans.find((p) => p.id === queryPlanId);
      if (target) {
        setSelectedPlanId(target.id);
        setSimAnswers(JSON.parse(JSON.stringify(target.answers)));
        setDiff(null);
      }
    }
  }, [queryPlanId, plans, selectedPlanId]);

  const handlePlanChange = (newPlanId: string) => {
    setSelectedPlanId(newPlanId);
    const nextPlan = plans.find((p) => p.id === newPlanId);
    setSimAnswers(nextPlan ? JSON.parse(JSON.stringify(nextPlan.answers)) : {});
    setDiff(null);
  };

  const visibleQuestions = useMemo(() => {
    if (!selectedPlan) return [];
    return getVisibleQuestions(selectedPlan.eventId, simAnswers);
  }, [selectedPlan, simAnswers]);

  const handleRunSimulation = () => {
    if (!selectedPlan) return;
    const result = runWhatIfSimulation(selectedPlan, simAnswers);
    setDiff(result);
  };

  const handleReset = () => {
    if (!selectedPlan) return;
    setSimAnswers(JSON.parse(JSON.stringify(selectedPlan.answers)));
    setDiff(null);
  };

  const comparisonChartData = useMemo(() => {
    if (!diff) return [];
    return [
      {
        metric: 'Total Tasks',
        Original: diff.originalTasks.length,
        Simulated: diff.simulatedTasks.length,
      },
      {
        metric: 'High Priority',
        Original: diff.originalTasks.filter((t) => t.priority === 'high').length,
        Simulated: diff.simulatedTasks.filter((t) => t.priority === 'high').length,
      },
      {
        metric: 'Dependency Links',
        Original: diff.originalTasks.reduce((s, t) => s + t.dependencies.length, 0),
        Simulated: diff.simulatedTasks.reduce((s, t) => s + t.dependencies.length, 0),
      },
    ];
  }, [diff]);

  if (!selectedPlan) {
    return (
      <EmptyState
        icon={<Sliders className="h-6 w-6" />}
        title="No plans available to simulate"
        description="Create a life-change plan first to preview hypothetical what-if scenarios."
        action={
          <Link to="/plans/new">
            <Button>Create New Plan</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="What-if Simulator"
        description="Test hypothetical changes to your questionnaire answers and compare the impact — your original saved plan is never modified."
        actions={
          <select
            value={selectedPlan.id}
            onChange={(e) => handlePlanChange(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            aria-label="Select plan to simulate"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        }
      />

      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Safe sandbox:</strong> All simulation changes stay isolated inside this preview and will never overwrite <strong>{selectedPlan.title}</strong>.
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Hypothetical Inputs */}
        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Hypothetical Answers
            </h2>
            <span className="text-[11px] font-medium text-slate-400">
              {visibleQuestions.length} questions
            </span>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
            {visibleQuestions.map((q) => (
              <div key={q.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  {q.prompt}
                </p>
                {q.type === 'checkbox' ? (
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const arr = Array.isArray(simAnswers[q.id]) ? (simAnswers[q.id] as string[]) : [];
                      const checked = arr.includes(opt.value);
                      return (
                        <label key={opt.value} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setSimAnswers((prev) => {
                                const current = Array.isArray(prev[q.id]) ? (prev[q.id] as string[]) : [];
                                return {
                                  ...prev,
                                  [q.id]: current.includes(opt.value)
                                    ? current.filter((v) => v !== opt.value)
                                    : [...current, opt.value],
                                };
                              });
                            }}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-primary-700"
                          />
                          {opt.label}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <select
                    value={typeof simAnswers[q.id] === 'string' ? (simAnswers[q.id] as string) : ''}
                    onChange={(e) =>
                      setSimAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">Not answered</option>
                    {q.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              onClick={handleRunSimulation}
              leftIcon={<Play className="h-4 w-4" />}
              className="flex-1"
            >
              Run Simulation
            </Button>
            <Button
              variant="outline"
              onClick={handleReset}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Reset Simulation
            </Button>
          </div>
        </Card>

        {/* Results & Comparison */}
        <div className="lg:col-span-7 space-y-5">
          {!diff ? (
            <EmptyState
              icon={<Sliders className="h-6 w-6" />}
              title="Ready to compare scenarios"
              description="Toggle any hypothetical answers on the left and click Run Simulation to preview added tasks, removed tasks, and changed dependencies."
            />
          ) : (
            <>
              <Card>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Compare Results
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{diff.summary}</p>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/80 p-3.5 text-center shadow-sm transition-transform hover:-translate-y-0.5 dark:from-emerald-950/50 dark:to-emerald-900/30 dark:border-emerald-800">
                    <p className="text-2xl font-extrabold text-[#16A34A] dark:text-emerald-300">
                      +{diff.addedTasks.length}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                      Added Tasks
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-red-50 to-red-100/50 border border-red-200/80 p-3.5 text-center shadow-sm transition-transform hover:-translate-y-0.5 dark:from-red-950/50 dark:to-red-900/30 dark:border-red-800">
                    <p className="text-2xl font-extrabold text-[#EF4444] dark:text-red-300">
                      -{diff.removedTasks.length}
                    </p>
                    <p className="text-[11px] font-semibold text-red-800 dark:text-red-200">
                      Removed Tasks
                    </p>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-primary-50 to-secondary-50 border border-primary-200/80 p-3.5 text-center shadow-sm transition-transform hover:-translate-y-0.5 dark:from-primary-950/50 dark:to-secondary-950/30 dark:border-primary-800">
                    <p className="text-2xl font-extrabold gradient-text">
                      {diff.changedDependencies.length}
                    </p>
                    <p className="text-[11px] font-semibold text-primary-800 dark:text-primary-200">
                      Dependency Shifts
                    </p>
                  </div>
                </div>

                {/* Visual Comparison Chart */}
                <div className="mt-5 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'} vertical={false} />
                      <XAxis dataKey="metric" tick={{ fontSize: 11, fill: isDark ? '#A2A1B8' : '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: isDark ? '#A2A1B8' : '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          fontSize: '12px',
                          backgroundColor: isDark ? '#171A2B' : '#FFFFFF',
                          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid #E5E3FD',
                          color: isDark ? '#F4F3FF' : '#17172B',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', color: isDark ? '#A2A1B8' : '#64748B' }} />
                      <Bar dataKey="Original" fill={isDark ? '#475569' : '#94A3B8'} radius={[8, 8, 0, 0]} maxBarSize={38} />
                      <Bar dataKey="Simulated" fill={isDark ? '#9B8CFF' : '#635BDB'} radius={[8, 8, 0, 0]} maxBarSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {diff.addedTasks.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-3">
                    <PlusCircle className="h-4 w-4" />
                    Newly Added Tasks ({diff.addedTasks.length})
                  </h3>
                  <ul className="space-y-2">
                    {diff.addedTasks.map((t) => (
                      <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50/70 border border-emerald-200 px-3 py-2 text-xs dark:bg-emerald-950/30 dark:border-emerald-800">
                        <span className="font-medium text-slate-900 dark:text-white">{t.title}</span>
                        <PriorityBadge priority={t.priority} />
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {diff.removedTasks.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1.5 mb-3">
                    <MinusCircle className="h-4 w-4" />
                    Removed Tasks ({diff.removedTasks.length})
                  </h3>
                  <ul className="space-y-2">
                    {diff.removedTasks.map((t) => (
                      <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-red-50/70 border border-red-200 px-3 py-2 text-xs dark:bg-red-950/30 dark:border-red-800">
                        <span className="font-medium text-slate-900 line-through dark:text-slate-200">
                          {t.title}
                        </span>
                        <span className="text-slate-500">{t.category}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {diff.changedDependencies.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5 mb-3">
                    <GitBranch className="h-4 w-4" />
                    Changed Dependencies ({diff.changedDependencies.length})
                  </h3>
                  <div className="space-y-2">
                    {diff.changedDependencies.map((cd) => (
                      <div key={cd.templateKey} className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 text-xs dark:border-indigo-800 dark:bg-indigo-950/30">
                        <p className="font-semibold text-slate-900 dark:text-white">{cd.taskTitle}</p>
                        {cd.addedDependencies.length > 0 && (
                          <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                            + Added dependency: {cd.addedDependencies.join(', ')}
                          </p>
                        )}
                        {cd.removedDependencies.length > 0 && (
                          <p className="mt-0.5 text-red-700 dark:text-red-300">
                            − Removed dependency: {cd.removedDependencies.join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
