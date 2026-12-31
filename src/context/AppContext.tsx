import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActionPlan,
  ActivityLog,
  AppNotification,
  LifeEventId,
  PlanStatus,
  QuestionnaireAnswers,
  TaskItem,
  TaskPriority,
  TaskStatus,
  ToastMessage,
  User,
  UserPreferences,
} from '@/types';
import {
  DEFAULT_PREFERENCES,
  DEMO_USER,
  INITIAL_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  createInitialMockPlans,
} from '@/services/mock/mockData';
import { createActionPlan } from '@/modules/action-plans/planGenerator';
import { generateId, getInitials } from '@/utils/cn';

const STORAGE_KEYS = {
  auth: 'changemap_demo_auth_v1',
  user: 'changemap_demo_user_v1',
  prefs: 'changemap_demo_prefs_v1',
  plans: 'changemap_demo_plans_v1',
  activities: 'changemap_demo_activities_v1',
  notifications: 'changemap_demo_notifications_v1',
  drafts: 'changemap_demo_drafts_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface QuestionnaireDraft {
  eventId: LifeEventId;
  answers: QuestionnaireAnswers;
  stepIndex: number;
  planTitle?: string;
  targetDate?: string;
  updatedAt: string;
}

interface AppContextValue {
  // Auth
  isAuthenticated: boolean;
  user: User;
  loginDemo: (email: string, rememberMe?: boolean) => void;
  registerDemo: (fullName: string, email: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'fullName' | 'email' | 'phone' | 'location' | 'bio'>>) => void;

  // Preferences
  preferences: UserPreferences;
  resolvedTheme: 'light' | 'dark';
  updatePreferences: (updates: Partial<UserPreferences>) => void;

  // Plans & Tasks
  plans: ActionPlan[];
  createPlan: (eventId: LifeEventId, answers: QuestionnaireAnswers, title?: string, targetDate?: string) => ActionPlan;
  updatePlanStatus: (planId: string, status: PlanStatus) => void;
  deletePlan: (planId: string) => void;
  updateTask: (
    planId: string,
    taskId: string,
    updates: Partial<Pick<TaskItem, 'status' | 'priority' | 'dueDate' | 'title' | 'description'>>
  ) => void;
  addTaskNote: (planId: string, taskId: string, content: string) => void;
  getAllTasks: () => Array<TaskItem & { planTitle: string; planStatus: PlanStatus }>;

  // Questionnaire Drafts
  drafts: Record<string, QuestionnaireDraft>;
  saveDraft: (draft: Omit<QuestionnaireDraft, 'updatedAt'>) => void;
  clearDraft: (eventId: LifeEventId) => void;

  // Activity & Notifications
  activities: ActivityLog[];
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Data Management
  exportUserData: () => void;
  resetDemoData: () => void;
  deleteAccountDemo: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (title: string, variant?: ToastMessage['variant'], description?: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.auth, false)
  );
  const [user, setUser] = useState<User>(() => readStorage<User>(STORAGE_KEYS.user, DEMO_USER));
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(STORAGE_KEYS.prefs, DEFAULT_PREFERENCES)
  );
  const [plans, setPlans] = useState<ActionPlan[]>(() =>
    readStorage<ActionPlan[]>(STORAGE_KEYS.plans, createInitialMockPlans())
  );
  const [activities, setActivities] = useState<ActivityLog[]>(() =>
    readStorage<ActivityLog[]>(STORAGE_KEYS.activities, INITIAL_ACTIVITIES)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    readStorage<AppNotification[]>(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [drafts, setDrafts] = useState<Record<string, QuestionnaireDraft>>(() =>
    readStorage<Record<string, QuestionnaireDraft>>(STORAGE_KEYS.drafts, {})
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist non-sensitive demo state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(isAuthenticated));
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
      localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
      localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [isAuthenticated, user, preferences, plans, activities, notifications, drafts]);

  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() => {
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return preferences.theme === 'dark' || (preferences.theme === 'system' && prefersDark)
      ? 'dark'
      : 'light';
  });

  // Sync theme class with document root and react to OS changes when using 'system'
  useEffect(() => {
    const root = document.documentElement;
    const mql =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const applyTheme = () => {
      const prefersDark = mql ? mql.matches : false;
      const shouldDark =
        preferences.theme === 'dark' || (preferences.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
      setResolvedTheme(shouldDark ? 'dark' : 'light');
    };

    applyTheme();

    if (preferences.theme === 'system' && mql && mql.addEventListener) {
      mql.addEventListener('change', applyTheme);
      return () => mql.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [preferences.theme]);

  const pushToast = useCallback(
    (title: string, variant: ToastMessage['variant'] = 'success', description?: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, title, variant, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addActivity = useCallback((entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    setActivities((prev) => [
      { ...entry, id: generateId('act'), timestamp: new Date().toISOString() },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const loginDemo = useCallback(
    (email: string) => {
      setIsAuthenticated(true);
      setUser((prev) => ({
        ...prev,
        email: email.trim(),
        fullName:
          email.trim().toLowerCase() === DEMO_USER.email
            ? DEMO_USER.fullName
            : prev.fullName || email.split('@')[0],
      }));
      pushToast('Signed in successfully', 'success', 'Running in local demo mode.');
    },
    [pushToast]
  );

  const registerDemo = useCallback(
    (fullName: string, email: string) => {
      const newUser: User = {
        ...DEMO_USER,
        id: generateId('user'),
        fullName: fullName.trim(),
        email: email.trim(),
        avatarInitials: getInitials(fullName),
        createdAt: new Date().toISOString(),
      };
      setUser(newUser);
      setIsAuthenticated(true);
      pushToast('Account created', 'success', `Welcome to ChangeMap, ${newUser.fullName}!`);
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    pushToast('Signed out', 'info');
  }, [pushToast]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'fullName' | 'email' | 'phone' | 'location' | 'bio'>>) => {
      setUser((prev) => {
        const nextName = updates.fullName ?? prev.fullName;
        return {
          ...prev,
          ...updates,
          avatarInitials: getInitials(nextName),
        };
      });
      pushToast('Profile updated', 'success');
    },
    [pushToast]
  );

  const updatePreferences = useCallback(
    (updates: Partial<UserPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...updates }));
      pushToast('Preferences saved', 'success');
    },
    [pushToast]
  );

  const createPlan = useCallback(
    (eventId: LifeEventId, answers: QuestionnaireAnswers, title?: string, targetDate?: string) => {
      const newPlan = createActionPlan(eventId, answers, title, targetDate);
      setPlans((prev) => [newPlan, ...prev]);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });
      addActivity({
        planId: newPlan.id,
        planTitle: newPlan.title,
        action: 'Plan created',
        description: `Generated "${newPlan.title}" with ${newPlan.tasks.length} personalised tasks.`,
        type: 'plan_created',
      });
      setNotifications((prev) => [
        {
          id: generateId('notif'),
          title: 'New action plan ready',
          message: `"${newPlan.title}" was generated with ${newPlan.tasks.length} tasks and dependency mapping.`,
          type: 'plan_update',
          read: false,
          createdAt: new Date().toISOString(),
          actionUrl: `/plans/${newPlan.id}`,
        },
        ...prev,
      ]);
      pushToast('Action plan generated', 'success', `${newPlan.tasks.length} personalised tasks created.`);
      return newPlan;
    },
    [addActivity, pushToast]
  );

  const updatePlanStatus = useCallback(
    (planId: string, status: PlanStatus) => {
      setPlans((prev) =>
        prev.map((p) => {
          if (p.id !== planId) return p;
          return {
            ...p,
            status,
            updatedAt: new Date().toISOString(),
            completedAt: status === 'completed' || status === 'archived' ? new Date().toISOString() : p.completedAt,
          };
        })
      );
      const target = plans.find((p) => p.id === planId);
      addActivity({
        planId,
        planTitle: target?.title,
        action: `Plan marked ${status}`,
        description: `Updated plan status to ${status}.`,
        type: 'plan_archived',
      });
      pushToast(`Plan marked as ${status}`, 'success');
    },
    [addActivity, plans, pushToast]
  );

  const deletePlan = useCallback(
    (planId: string) => {
      setPlans((prev) => prev.filter((p) => p.id !== planId));
      pushToast('Plan deleted', 'info');
    },
    [pushToast]
  );

  const updateTask = useCallback(
    (
      planId: string,
      taskId: string,
      updates: Partial<Pick<TaskItem, 'status' | 'priority' | 'dueDate' | 'title' | 'description'>>
    ) => {
      const now = new Date().toISOString();
      let updatedTaskTitle = '';
      let updatedPlanTitle = '';

      setPlans((prev) =>
        prev.map((plan) => {
          if (plan.id !== planId) return plan;
          updatedPlanTitle = plan.title;
          const nextTasks = plan.tasks.map((task) => {
            if (task.id !== taskId) return task;
            updatedTaskTitle = task.title;
            const nextStatus: TaskStatus = updates.status ?? task.status;
            const nextPriority: TaskPriority = updates.priority ?? task.priority;
            return {
              ...task,
              ...updates,
              status: nextStatus,
              priority: nextPriority,
              updatedAt: now,
              completedAt:
                nextStatus === 'completed'
                  ? now
                  : nextStatus !== task.status
                    ? undefined
                    : task.completedAt,
            };
          });
          return { ...plan, tasks: nextTasks, updatedAt: now };
        })
      );

      if (updatedTaskTitle) {
        const statusChanged = updates.status !== undefined;
        addActivity({
          planId,
          planTitle: updatedPlanTitle,
          taskId,
          taskTitle: updatedTaskTitle,
          action: statusChanged
            ? updates.status === 'completed'
              ? 'Task completed'
              : updates.status === 'blocked'
                ? 'Task blocked'
                : 'Task status updated'
            : 'Task updated',
          description: statusChanged
            ? `Updated "${updatedTaskTitle}" to ${updates.status?.replace('_', ' ')}.`
            : `Updated details for "${updatedTaskTitle}".`,
          type:
            updates.status === 'completed'
              ? 'task_completed'
              : updates.status === 'blocked'
                ? 'task_blocked'
                : 'task_updated',
        });
      }
      pushToast('Task updated', 'success');
    },
    [addActivity, pushToast]
  );

  const addTaskNote = useCallback(
    (planId: string, taskId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const now = new Date().toISOString();
      setPlans((prev) =>
        prev.map((plan) => {
          if (plan.id !== planId) return plan;
          return {
            ...plan,
            updatedAt: now,
            tasks: plan.tasks.map((task) => {
              if (task.id !== taskId) return task;
              return {
                ...task,
                updatedAt: now,
                notes: [
                  { id: generateId('note'), content: trimmed, createdAt: now, author: user.fullName },
                  ...task.notes,
                ],
              };
            }),
          };
        })
      );
      pushToast('Note added', 'success');
    },
    [pushToast, user.fullName]
  );

  const getAllTasks = useCallback(() => {
    return plans.flatMap((plan) =>
      plan.tasks.map((task) => ({
        ...task,
        planTitle: plan.title,
        planStatus: plan.status,
      }))
    );
  }, [plans]);

  const saveDraft = useCallback(
    (draft: Omit<QuestionnaireDraft, 'updatedAt'>) => {
      setDrafts((prev) => ({
        ...prev,
        [draft.eventId]: { ...draft, updatedAt: new Date().toISOString() },
      }));
      pushToast('Progress saved', 'info', 'You can resume this questionnaire anytime.');
    },
    [pushToast]
  );

  const clearDraft = useCallback((eventId: LifeEventId) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast('All notifications marked as read', 'info');
  }, [pushToast]);

  const exportUserData = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: {
        fullName: user.fullName,
        email: user.email,
        location: user.location,
      },
      preferences,
      plans,
      activities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `changemap-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Data exported', 'success', 'Downloaded JSON backup of your plans and activity.');
  }, [activities, plans, preferences, pushToast, user.email, user.fullName, user.location]);

  const resetDemoData = useCallback(() => {
    setPlans(createInitialMockPlans());
    setActivities(INITIAL_ACTIVITIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setDrafts({});
    setPreferences(DEFAULT_PREFERENCES);
    pushToast('Demo data restored', 'info');
  }, [pushToast]);

  const deleteAccountDemo = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    setIsAuthenticated(false);
    setUser(DEMO_USER);
    setPlans(createInitialMockPlans());
    setActivities(INITIAL_ACTIVITIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setDrafts({});
    setPreferences(DEFAULT_PREFERENCES);
    pushToast('Demo account cleared', 'info', 'All local demo data was removed.');
  }, [pushToast]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      user,
      loginDemo,
      registerDemo,
      logout,
      updateProfile,
      preferences,
      resolvedTheme,
      updatePreferences,
      plans,
      createPlan,
      updatePlanStatus,
      deletePlan,
      updateTask,
      addTaskNote,
      getAllTasks,
      drafts,
      saveDraft,
      clearDraft,
      activities,
      notifications,
      unreadNotificationsCount,
      markNotificationRead,
      markAllNotificationsRead,
      exportUserData,
      resetDemoData,
      deleteAccountDemo,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      isAuthenticated,
      user,
      loginDemo,
      registerDemo,
      logout,
      updateProfile,
      preferences,
      resolvedTheme,
      updatePreferences,
      plans,
      createPlan,
      updatePlanStatus,
      deletePlan,
      updateTask,
      addTaskNote,
      getAllTasks,
      drafts,
      saveDraft,
      clearDraft,
      activities,
      notifications,
      unreadNotificationsCount,
      markNotificationRead,
      markAllNotificationsRead,
      exportUserData,
      resetDemoData,
      deleteAccountDemo,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
