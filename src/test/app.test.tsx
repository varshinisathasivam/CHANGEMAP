import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { CreatePlanPage } from '@/pages/plans/CreatePlanPage';
import { QuestionnairePage } from '@/pages/plans/QuestionnairePage';
import { ImpactMapPage } from '@/pages/impact-map/ImpactMapPage';
import { SimulatorPage } from '@/pages/simulator/SimulatorPage';
import { TasksPage } from '@/pages/tasks/TasksPage';
import { createActionPlan } from '@/modules/action-plans/planGenerator';
import { detectConflicts } from '@/modules/impact-analysis/conflictDetector';
import { runWhatIfSimulation } from '@/modules/simulation/simulatorEngine';
import { LIFE_EVENTS } from '@/modules/life-events/eventsData';
import { QUESTIONNAIRES, getQuestionnaireSteps } from '@/modules/life-events/questionnaires';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { HistoryPage } from '@/pages/history/HistoryPage';
import { NotificationsPage } from '@/pages/settings/NotificationsPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';

const renderWithProviders = (ui: React.ReactElement, initialEntries = ['/']) => {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </AppProvider>
  );
};

describe('ChangeMap Core Logic & UI Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates login form inputs and shows error messages', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard Loaded</div>} />
      </Routes>,
      ['/login']
    );

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument();
  });

  it('validates registration password mismatch and terms acceptance', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
      </Routes>,
      ['/register']
    );

    await user.type(screen.getByLabelText(/full name/i), 'Test User');
    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass1');
    await user.type(screen.getByLabelText(/^confirm password$/i), 'DifferentPass1');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(screen.getByText(/you must accept the terms/i)).toBeInTheDocument();
  });

  it('renders all eight life-event categories on Create New Plan', () => {
    renderWithProviders(<CreatePlanPage />);
    const expected = [
      'Mobile Number Change',
      'Address Change',
      'Marriage / Name Change',
      'Job Change',
      'Moving to Another City',
      'Starting a Family',
      'New Phone / Device',
      'New Bank Account',
    ];
    expected.forEach((title) => {
      expect(screen.getByText(title)).toBeInTheDocument();
    });
  });

  it('shows conditional questions dynamically in the Mobile Number Change questionnaire', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/plans/new/:eventId" element={<QuestionnairePage />} />
      </Routes>,
      ['/plans/new/mobile-number-change']
    );

    expect(screen.queryByText(/how many banks do you need to update/i)).not.toBeInTheDocument();
    await user.click(screen.getByText(/yes, one or more bank accounts/i));
    expect(await screen.findByText(/how many banks do you need to update/i)).toBeInTheDocument();
  });

  it('detects out-of-order task completion conflicts accurately', () => {
    const plan = createActionPlan('mobile-number-change', {
      has_banking: 'yes',
      has_upi: 'yes',
      has_govt_id: 'yes',
      has_email_social: ['email'],
      has_subscriptions: 'yes',
      keep_old_active: 'yes',
    });

    const bankTask = plan.tasks.find((t) => t.templateKey === 'update_banking')!;
    const upiTask = plan.tasks.find((t) => t.templateKey === 'update_upi')!;
    bankTask.status = 'pending';
    upiTask.status = 'completed';

    const conflicts = detectConflicts(plan.id, plan.tasks);
    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts.some((c) => c.title === 'Out-of-order task completion')).toBe(true);
  });

  it('keeps What-if Simulation completely isolated from original plan state', () => {
    const originalPlan = createActionPlan('mobile-number-change', {
      has_banking: 'yes',
      has_upi: 'yes',
      has_govt_id: 'yes',
      has_email_social: ['email'],
      has_subscriptions: 'yes',
      keep_old_active: 'yes',
    });
    const originalCount = originalPlan.tasks.length;
    const originalAnswersSnapshot = JSON.stringify(originalPlan.answers);

    const diff = runWhatIfSimulation(originalPlan, {
      ...originalPlan.answers,
      has_banking: 'no',
      has_upi: 'no',
    });

    expect(diff.removedTasks.length).toBeGreaterThan(0);
    expect(originalPlan.tasks.length).toBe(originalCount);
    expect(JSON.stringify(originalPlan.answers)).toBe(originalAnswersSnapshot);
  });

  it('filters and updates tasks on the Tasks page', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TasksPage />);

    const searchInput = screen.getByPlaceholderText(/search tasks/i);
    await user.type(searchInput, 'Re-link UPI');
    await waitFor(() => {
      expect(screen.getByText(/re-link upi/i)).toBeInTheDocument();
    });
  });

  it('renders the Change Impact Map and Simulator pages without crashing', () => {
    const { unmount } = renderWithProviders(<ImpactMapPage />);
    expect(screen.getByText(/change impact map/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /conflict detection/i })).toBeInTheDocument();
    unmount();

    renderWithProviders(<SimulatorPage />);
    expect(screen.getByText(/what-if simulator/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /run simulation/i })).toBeInTheDocument();
  });

  it('validates all eight life-event questionnaires and generated dependency graphs', () => {
    expect(LIFE_EVENTS).toHaveLength(8);

    LIFE_EVENTS.forEach((event) => {
      const questions = QUESTIONNAIRES[event.id];
      expect(questions.length).toBeGreaterThan(0);

      const questionIds = new Set(questions.map((q) => q.id));
      questions.forEach((q) => {
        expect(q.options.length).toBeGreaterThan(0);
        if (q.condition) {
          expect(questionIds.has(q.condition.questionId)).toBe(true);
        }
      });

      // Build comprehensive "yes" / selected answers for every question
      const fullAnswers: Record<string, string | string[]> = {};
      questions.forEach((q) => {
        fullAnswers[q.id] = q.type === 'checkbox' ? q.options.map((o) => o.value) : q.options[0].value;
      });

      const steps = getQuestionnaireSteps(event.id, fullAnswers);
      expect(steps.length).toBeGreaterThan(0);

      const plan = createActionPlan(event.id, fullAnswers);
      expect(plan.tasks.length).toBeGreaterThan(0);

      const taskIds = new Set(plan.tasks.map((t) => t.id));
      plan.tasks.forEach((t) => {
        t.dependencies.forEach((depId) => {
          expect(taskIds.has(depId)).toBe(true);
          expect(depId).not.toBe(t.id);
        });
      });
    });
  });

  it('renders Dashboard, History, Notifications, and Settings pages cleanly', () => {
    const r1 = renderWithProviders(<DashboardPage />);
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
    expect(screen.getByText(/^active plans$/i)).toBeInTheDocument();
    r1.unmount();

    const r2 = renderWithProviders(<HistoryPage />);
    expect(screen.getByRole('heading', { name: /^history$/i })).toBeInTheDocument();
    r2.unmount();

    const r3 = renderWithProviders(<NotificationsPage />);
    expect(screen.getByRole('heading', { name: /^notifications$/i })).toBeInTheDocument();
    r3.unmount();

    renderWithProviders(<SettingsPage />);
    expect(screen.getByRole('heading', { name: /settings & profile/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save profile/i })).toBeInTheDocument();
  });
});
