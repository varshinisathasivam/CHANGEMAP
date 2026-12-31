import { apiClient, USE_MOCK_API } from './client';
import {
  ActionPlan,
  AppNotification,
  LifeEventCategory,
  LifeEventId,
  QuestionnaireAnswers,
  QuestionnaireQuestion,
  SimulationDiff,
  TaskItem,
  User,
} from '@/types';
import { LIFE_EVENTS } from '@/modules/life-events/eventsData';
import { QUESTIONNAIRES } from '@/modules/life-events/questionnaires';
import { DEMO_USER, INITIAL_NOTIFICATIONS } from '@/services/mock/mockData';
import { runWhatIfSimulation } from '@/modules/simulation/simulatorEngine';
import { detectConflicts } from '@/modules/impact-analysis/conflictDetector';

// Modular backend-ready API contracts.
// When VITE_USE_MOCK_API=false, every service sends REST requests to Spring Boot 3.x endpoints.

export const authService = {
  async login(payload: { email: string; password: string }) {
    if (USE_MOCK_API) {
      return {
        user: { ...DEMO_USER, email: payload.email },
        accessToken: 'demo-local-token',
      };
    }
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },
  async register(payload: { fullName: string; email: string; password: string }) {
    if (USE_MOCK_API) {
      return {
        user: { ...DEMO_USER, fullName: payload.fullName, email: payload.email },
        accessToken: 'demo-local-token',
      };
    }
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },
  async logout() {
    if (USE_MOCK_API) return;
    await apiClient.post('/auth/logout');
  },
};

export const userService = {
  async getProfile(): Promise<User> {
    if (USE_MOCK_API) return DEMO_USER;
    const { data } = await apiClient.get<User>('/users/me');
    return data;
  },
  async updateProfile(payload: Partial<User>): Promise<User> {
    if (USE_MOCK_API) return { ...DEMO_USER, ...payload };
    const { data } = await apiClient.put<User>('/users/me', payload);
    return data;
  },
};

export const lifeEventService = {
  async list(): Promise<LifeEventCategory[]> {
    if (USE_MOCK_API) return LIFE_EVENTS;
    const { data } = await apiClient.get<LifeEventCategory[]>('/life-events');
    return data;
  },
};

export const questionService = {
  async getByEvent(eventId: LifeEventId): Promise<QuestionnaireQuestion[]> {
    if (USE_MOCK_API) return QUESTIONNAIRES[eventId] ?? [];
    const { data } = await apiClient.get<QuestionnaireQuestion[]>(`/life-events/${eventId}/questions`);
    return data;
  },
};

export const planService = {
  async list(): Promise<ActionPlan[]> {
    if (USE_MOCK_API) return [];
    const { data } = await apiClient.get<ActionPlan[]>('/plans');
    return data;
  },
  async getById(planId: string): Promise<ActionPlan> {
    const { data } = await apiClient.get<ActionPlan>(`/plans/${planId}`);
    return data;
  },
  async create(payload: { eventId: LifeEventId; title: string; targetDate: string; answers: QuestionnaireAnswers }): Promise<ActionPlan> {
    const { data } = await apiClient.post<ActionPlan>('/plans', payload);
    return data;
  },
  async archive(planId: string): Promise<void> {
    if (USE_MOCK_API) return;
    await apiClient.post(`/plans/${planId}/archive`);
  },
};

export const taskService = {
  async update(planId: string, taskId: string, updates: Partial<TaskItem>): Promise<TaskItem> {
    if (USE_MOCK_API) {
      return updates as TaskItem;
    }
    const { data } = await apiClient.patch<TaskItem>(`/plans/${planId}/tasks/${taskId}`, updates);
    return data;
  },
};

export const impactMapService = {
  async getConflicts(plan: ActionPlan) {
    if (USE_MOCK_API) return detectConflicts(plan.id, plan.tasks);
    const { data } = await apiClient.get(`/plans/${plan.id}/conflicts`);
    return data;
  },
};

export const simulationService = {
  async run(plan: ActionPlan, hypotheticalAnswers: QuestionnaireAnswers): Promise<SimulationDiff> {
    if (USE_MOCK_API) return runWhatIfSimulation(plan, hypotheticalAnswers);
    const { data } = await apiClient.post<SimulationDiff>(`/plans/${plan.id}/simulate`, {
      answers: hypotheticalAnswers,
    });
    return data;
  },
};

export const dashboardService = {
  async getSummary() {
    const { data } = await apiClient.get('/dashboard/summary');
    return data;
  },
};

export const historyService = {
  async list() {
    const { data } = await apiClient.get('/history');
    return data;
  },
};

export const notificationService = {
  async list(): Promise<AppNotification[]> {
    if (USE_MOCK_API) return INITIAL_NOTIFICATIONS;
    const { data } = await apiClient.get<AppNotification[]>('/notifications');
    return data;
  },
  async markRead(notificationId: string): Promise<void> {
    if (USE_MOCK_API) return;
    await apiClient.patch(`/notifications/${notificationId}/read`);
  },
  async markAllRead(): Promise<void> {
    if (USE_MOCK_API) return;
    await apiClient.post('/notifications/read-all');
  },
};
