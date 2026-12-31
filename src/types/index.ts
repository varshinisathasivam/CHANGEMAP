export type LifeEventId =
  | 'mobile-number-change'
  | 'address-change'
  | 'marriage-name-change'
  | 'job-change'
  | 'moving-city'
  | 'starting-family'
  | 'new-phone-device'
  | 'new-bank-account';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'blocked' | 'skipped';
export type TaskPriority = 'high' | 'medium' | 'low';
export type PlanStatus = 'active' | 'completed' | 'archived';
export type ConflictSeverity = 'high' | 'medium' | 'low';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatarInitials: string;
  role: 'user';
  createdAt: string;
}

export interface UserPreferences {
  emailReminders: boolean;
  deadlineAlerts: boolean;
  blockedTaskAlerts: boolean;
  weeklySummary: boolean;
  theme: 'light' | 'dark' | 'system';
  compactDashboard: boolean;
  showCompletedOnDashboard: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
}

export interface LifeEventCategory {
  id: LifeEventId;
  title: string;
  shortTitle: string;
  description: string;
  longDescription: string;
  iconName: string;
  estimatedTasks: string;
  estimatedTime: string;
  accentColor: string;
  affectedAreas: string[];
}

export type QuestionType = 'radio' | 'checkbox' | 'select';

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
}

export interface QuestionCondition {
  questionId: string;
  equals?: string | string[];
  includes?: string;
}

export interface QuestionnaireQuestion {
  id: string;
  step: number;
  stepTitle: string;
  prompt: string;
  helperText?: string;
  type: QuestionType;
  required: boolean;
  options: QuestionOption[];
  condition?: QuestionCondition;
}

export type QuestionnaireAnswers = Record<string, string | string[]>;

export interface TaskNote {
  id: string;
  content: string;
  createdAt: string;
  author: string;
}

export interface TaskItem {
  id: string;
  planId: string;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // ISO date string YYYY-MM-DD
  dependencies: string[]; // IDs of prerequisite tasks
  reason: string;
  estimatedMinutes: number;
  notes: TaskNote[];
  completedAt?: string;
  updatedAt: string;
  templateKey?: string;
}

export interface ActionPlan {
  id: string;
  eventId: LifeEventId;
  title: string;
  summary: string;
  status: PlanStatus;
  targetDate: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  answers: QuestionnaireAnswers;
  tasks: TaskItem[];
}

export interface DependencyConflict {
  id: string;
  planId: string;
  title: string;
  affectedTaskIds: string[];
  affectedTaskTitles: string[];
  explanation: string;
  recommendation: string;
  severity: ConflictSeverity;
}

export interface SimulationDiff {
  addedTasks: TaskItem[];
  removedTasks: TaskItem[];
  changedDependencies: Array<{
    taskTitle: string;
    templateKey: string;
    addedDependencies: string[];
    removedDependencies: string[];
  }>;
  originalTasks: TaskItem[];
  simulatedTasks: TaskItem[];
  originalConflicts: DependencyConflict[];
  simulatedConflicts: DependencyConflict[];
  summary: string;
}

export interface ActivityLog {
  id: string;
  planId?: string;
  planTitle?: string;
  taskId?: string;
  taskTitle?: string;
  action: string;
  description: string;
  timestamp: string;
  type: 'plan_created' | 'task_completed' | 'task_updated' | 'task_blocked' | 'conflict_detected' | 'plan_archived' | 'simulation_run';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'overdue' | 'blocked' | 'plan_update';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
