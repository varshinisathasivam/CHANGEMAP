import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  GitBranch,
  Info,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, PageHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import {
  PriorityBadge,
  SeverityBadge,
  TaskStatusBadge,
} from '@/components/common/StatusBadge';
import { detectConflicts } from '@/modules/impact-analysis/conflictDetector';
import { TaskItem, TaskStatus } from '@/types';
import { formatDate } from '@/utils/cn';

interface TaskNodeData extends Record<string, unknown> {
  task: TaskItem;
  isSelected: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  hasConflict: boolean;
}

const STATUS_NODE_STYLE: Record<TaskStatus, string> = {
  completed:
    'border-emerald-400/90 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/70 dark:border-emerald-500/70 dark:from-[#122B24] dark:via-[#171A2B] dark:to-[#10241F]',
  in_progress:
    'border-primary-500 bg-gradient-to-br from-primary-50 via-white to-secondary-50/80 dark:border-[#9B8CFF] dark:from-[#26224D] dark:via-[#1A1D33] dark:to-[#221F45]',
  pending:
    'border-slate-200/90 bg-gradient-to-br from-white to-slate-50/90 dark:border-white/15 dark:from-[#20243A] dark:to-[#171A2B]',
  blocked:
    'border-red-400/90 bg-gradient-to-br from-red-50 via-white to-red-50/60 dark:border-[#FB7185]/80 dark:from-[#361A26] dark:via-[#171A2B] dark:to-[#2A1621]',
  skipped:
    'border-amber-400/90 bg-gradient-to-br from-amber-50 via-white to-amber-50/60 dark:border-amber-500/70 dark:from-[#312516] dark:via-[#171A2B] dark:to-[#271F14]',
};

const TaskFlowNode: React.FC<NodeProps<Node<TaskNodeData>>> = ({ data }) => {
  const { task, isSelected, isHighlighted, isDimmed, hasConflict } = data;
  return (
    <div
      className={`w-[240px] rounded-2xl border-2 px-4 py-3 shadow-card backdrop-blur-md transition-all duration-200 hover:shadow-float ${
        STATUS_NODE_STYLE[task.status]
      } ${isSelected ? 'ring-2 ring-primary-600 ring-offset-2 scale-[1.03]' : ''} ${
        isHighlighted && !isSelected ? 'ring-2 ring-accent' : ''
      } ${isDimmed ? 'opacity-30' : 'opacity-100'}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !bg-primary-700 !border-2 !border-white"
      />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
          {task.category}
        </span>
        {hasConflict && (
          <AlertTriangle
            className="h-3.5 w-3.5 text-amber-600 shrink-0"
            aria-label="Conflict detected"
          />
        )}
      </div>
      <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
        {task.title}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <TaskStatusBadge status={task.status} />
        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          {formatDate(task.dueDate)}
        </span>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !bg-primary-700 !border-2 !border-white"
      />
    </div>
  );
};

const NODE_TYPES = { taskNode: TaskFlowNode };

function computeLayeredLayout(tasks: TaskItem[]): Map<string, { x: number; y: number }> {
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const depthMemo = new Map<string, number>();

  const getDepth = (id: string, visiting = new Set<string>()): number => {
    if (depthMemo.has(id)) return depthMemo.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const task = taskMap.get(id);
    if (!task || task.dependencies.length === 0) {
      depthMemo.set(id, 0);
      return 0;
    }
    const maxParent = Math.max(
      ...task.dependencies
        .filter((depId) => taskMap.has(depId))
        .map((depId) => getDepth(depId, visiting) + 1),
      0
    );
    depthMemo.set(id, maxParent);
    return maxParent;
  };

  tasks.forEach((t) => getDepth(t.id));

  const layers = new Map<number, TaskItem[]>();
  tasks.forEach((t) => {
    const d = depthMemo.get(t.id) ?? 0;
    const arr = layers.get(d) ?? [];
    arr.push(t);
    layers.set(d, arr);
  });

  const positions = new Map<string, { x: number; y: number }>();
  const X_GAP = 290;
  const Y_GAP = 140;

  Array.from(layers.entries()).forEach(([depth, layerTasks]) => {
    const totalHeight = (layerTasks.length - 1) * Y_GAP;
    layerTasks.forEach((task, idx) => {
      positions.set(task.id, {
        x: depth * X_GAP + 20,
        y: idx * Y_GAP - totalHeight / 2 + 220,
      });
    });
  });

  return positions;
}

export const ImpactMapPage: React.FC = () => {
  const { plans, updateTask, resolvedTheme } = useApp();
  const isDark = resolvedTheme === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();

  const queryPlanId = searchParams.get('plan');
  const initialPlanId = queryPlanId || plans.find((p) => p.status === 'active')?.id || plans[0]?.id || '';
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (queryPlanId && plans.some((p) => p.id === queryPlanId) && queryPlanId !== selectedPlanId) {
      setSelectedPlanId(queryPlanId);
      setSelectedTaskId(null);
    }
  }, [queryPlanId, plans, selectedPlanId]);

  const plan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];

  const conflicts = useMemo(
    () => (plan ? detectConflicts(plan.id, plan.tasks) : []),
    [plan]
  );

  const conflictTaskIds = useMemo(() => {
    const set = new Set<string>();
    conflicts.forEach((c) => c.affectedTaskIds.forEach((id) => set.add(id)));
    return set;
  }, [conflicts]);

  const relatedIds = useMemo(() => {
    if (!plan || !selectedTaskId) return new Set<string>();
    const set = new Set<string>([selectedTaskId]);
    const task = plan.tasks.find((t) => t.id === selectedTaskId);
    task?.dependencies.forEach((id) => set.add(id));
    plan.tasks.forEach((t) => {
      if (t.dependencies.includes(selectedTaskId)) set.add(t.id);
    });
    return set;
  }, [plan, selectedTaskId]);

  const { nodes, edges } = useMemo(() => {
    if (!plan) return { nodes: [] as Node<TaskNodeData>[], edges: [] as Edge[] };
    const positions = computeLayeredLayout(plan.tasks);

    const rfNodes: Node<TaskNodeData>[] = plan.tasks.map((task) => {
      const pos = positions.get(task.id) ?? { x: 0, y: 0 };
      const hasSelection = Boolean(selectedTaskId);
      const isSelected = task.id === selectedTaskId;
      const isHighlighted = hasSelection && relatedIds.has(task.id);
      return {
        id: task.id,
        type: 'taskNode',
        position: pos,
        data: {
          task,
          isSelected,
          isHighlighted,
          isDimmed: hasSelection && !relatedIds.has(task.id),
          hasConflict: conflictTaskIds.has(task.id),
        },
      };
    });

    const rfEdges: Edge[] = [];
    plan.tasks.forEach((task) => {
      task.dependencies.forEach((depId) => {
        if (!plan.tasks.some((t) => t.id === depId)) return;
        const isRel =
          selectedTaskId && (task.id === selectedTaskId || depId === selectedTaskId);
        const isConflictEdge =
          conflicts.some(
            (c) =>
              c.affectedTaskIds.includes(task.id) &&
              c.affectedTaskIds.includes(depId)
          );
        rfEdges.push({
          id: `${depId}->${task.id}`,
          source: depId,
          target: task.id,
          animated: true,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isConflictEdge ? '#F59E0B' : isRel ? '#635BDB' : '#A78BFA',
          },
          style: {
            stroke: isConflictEdge ? '#F59E0B' : isRel ? '#635BDB' : '#94A3B8',
            strokeWidth: isRel || isConflictEdge ? 2.5 : 1.75,
            opacity: selectedTaskId && !isRel ? 0.2 : 1,
          },
        });
      });
    });

    return { nodes: rfNodes, edges: rfEdges };
  }, [plan, selectedTaskId, relatedIds, conflictTaskIds, conflicts]);

  const selectedTask = plan?.tasks.find((t) => t.id === selectedTaskId) ?? null;
  const selectedPrereqs = selectedTask
    ? plan!.tasks.filter((t) => selectedTask.dependencies.includes(t.id))
    : [];
  const selectedDependents = selectedTask
    ? plan!.tasks.filter((t) => t.dependencies.includes(selectedTask.id))
    : [];

  if (!plan) {
    return (
      <EmptyState
        icon={<GitBranch className="h-6 w-6" />}
        title="No plans available to map"
        description="Create a life-change plan first to visualise its task dependencies and conflicts."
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
        title="Change Impact Map"
        description="Explore prerequisite chains and dependent tasks interactively. Click any task node to highlight its direct connections."
        actions={
          <select
            value={plan.id}
            onChange={(e) => {
              setSelectedPlanId(e.target.value);
              setSelectedTaskId(null);
              setSearchParams({ plan: e.target.value });
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            aria-label="Select plan for Impact Map"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.status})
              </option>
            ))}
          </select>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900">
        <span className="font-semibold text-slate-600 dark:text-slate-300">Legend:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
          In Progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          Pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          Blocked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-slate-400" />
          Prerequisite → Dependent
        </span>
        <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" />
          Conflict Warning
        </span>
      </div>

      {/* Graph + Side Detail Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 h-[480px] sm:h-[560px] rounded-3xl glass-panel overflow-hidden shadow-card">
          <ReactFlow
            key={plan.id}
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            onNodeClick={(_, node) =>
              setSelectedTaskId((prev) => (prev === node.id ? null : node.id))
            }
            onPaneClick={() => setSelectedTaskId(null)}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.35}
            maxZoom={1.5}
          >
            <Background color={isDark ? '#2D3250' : '#CBD5E1'} gap={22} size={1.1} />
            <Controls showInteractive={false} />
            <MiniMap
              zoomable
              pannable
              className="hidden sm:block"
              maskColor={isDark ? 'rgba(13, 15, 26, 0.72)' : 'rgba(247, 247, 252, 0.72)'}
              nodeColor={(node) => {
                const status = (node.data as TaskNodeData | undefined)?.task?.status;
                if (status === 'completed') return isDark ? '#4ADE80' : '#16A34A';
                if (status === 'in_progress') return isDark ? '#9B8CFF' : '#635BDB';
                if (status === 'blocked') return isDark ? '#FB7185' : '#EF4444';
                if (status === 'skipped') return isDark ? '#FBBF24' : '#F59E0B';
                return isDark ? '#475569' : '#CBD5E1';
              }}
            />
          </ReactFlow>
        </div>

        <Card className="lg:col-span-4 flex flex-col justify-between">
          {selectedTask ? (
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-400">
                  Selected Node
                </p>
                <h2 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {selectedTask.title}
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  <TaskStatusBadge status={selectedTask.status} />
                  <PriorityBadge priority={selectedTask.priority} />
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedTask.description}
              </p>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Due {formatDate(selectedTask.dueDate)} · {selectedTask.estimatedMinutes} min
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Prerequisites ({selectedPrereqs.length})
                </p>
                {selectedPrereqs.length === 0 ? (
                  <p className="text-xs text-slate-400">Starting task — no prerequisites.</p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {selectedPrereqs.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{p.title}</span>
                        <TaskStatusBadge status={p.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Dependent Tasks ({selectedDependents.length})
                </p>
                {selectedDependents.length === 0 ? (
                  <p className="text-xs text-slate-400">Final step — no downstream tasks.</p>
                ) : (
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {selectedDependents.map((d) => (
                      <li key={d.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{d.title}</span>
                        <TaskStatusBadge status={d.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {selectedTask.status !== 'completed' && (
                  <Button
                    size="sm"
                    leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => updateTask(plan.id, selectedTask.id, { status: 'completed' })}
                  >
                    Mark Completed
                  </Button>
                )}
                <Link to={`/plans/${plan.id}`}>
                  <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Open Plan
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700 mb-3 dark:bg-primary-950/60 dark:text-primary-300">
                <Info className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Click any task node
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                Inspect its details, prerequisite tasks, downstream impacts, and quick status actions.
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Conflict Detection Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Conflict Detection
          </h2>
          <span className="text-xs text-slate-500">
            {conflicts.length} potential sequence issue{conflicts.length === 1 ? '' : 's'} detected
          </span>
        </div>

        {conflicts.length === 0 ? (
          <Card className="flex items-center gap-3 border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/30">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <p className="text-sm text-emerald-800 dark:text-emerald-200">
              No dependency sequence conflicts detected in this plan. All tasks are ordered consistently.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {conflicts.map((conflict) => (
              <div
                key={conflict.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-800 dark:bg-amber-950/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {conflict.title}
                  </h3>
                  <SeverityBadge severity={conflict.severity} />
                </div>
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {conflict.explanation}
                </p>
                <p className="mt-2 text-xs font-medium text-amber-900 dark:text-amber-200">
                  Recommended correction: {conflict.recommendation}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {conflict.affectedTaskIds.map((id, i) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedTaskId(id)}
                      className="rounded-md bg-white border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-primary-500 dark:bg-slate-900 dark:border-amber-800 dark:text-slate-200"
                    >
                      Focus: {conflict.affectedTaskTitles[i]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-slate-400">
          Disclaimer: Conflict detection provides general workflow guidance and is not guaranteed legal or financial advice.
        </p>
      </div>
    </div>
  );
};
