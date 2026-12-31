import {
  ActionPlan,
  ActivityLog,
  AppNotification,
  User,
  UserPreferences,
} from '@/types';
import { createActionPlan } from '@/modules/action-plans/planGenerator';
import { addDaysISO } from '@/utils/cn';

export const DEMO_USER: User = {
  id: 'user-demo-01',
  fullName: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  phone: '+91 98XXX XXXXX (masked demo)',
  location: 'Bengaluru, India',
  bio: 'Product designer organising personal life transitions cleanly with ChangeMap.',
  avatarInitials: 'AS',
  role: 'user',
  createdAt: '2026-01-12T09:00:00.000Z',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  emailReminders: true,
  deadlineAlerts: true,
  blockedTaskAlerts: true,
  weeklySummary: false,
  theme: 'light',
  compactDashboard: false,
  showCompletedOnDashboard: true,
};

export function createInitialMockPlans(): ActionPlan[] {
  // 1. Active Plan: Mobile Number Change (with realistic statuses + 1 intentional conflict to showcase Conflict Detection)
  const mobilePlan = createActionPlan(
    'mobile-number-change',
    {
      has_banking: 'yes',
      banking_count: '2-3',
      has_upi: 'yes',
      has_govt_id: 'yes',
      has_email_social: ['email', 'cloud', 'social'],
      has_subscriptions: 'yes',
      keep_old_active: 'yes',
    },
    'Primary Mobile Number Switch',
    addDaysISO(16)
  );
  mobilePlan.id = 'plan-mobile-01';
  mobilePlan.tasks = mobilePlan.tasks.map((t) => {
    const base = { ...t, planId: mobilePlan.id };
    switch (t.templateKey) {
      case 'prepare_transition':
        return {
          ...base,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
          dueDate: addDaysISO(-4),
          notes: [
            {
              id: 'note-1',
              content: 'Kept old SIM on secondary slot with minimum prepaid validity for 60 days.',
              createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
              author: 'Ananya Sharma',
            },
          ],
        };
      case 'inventory_services':
        return {
          ...base,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
          dueDate: addDaysISO(-2),
        };
      case 'update_govt_id':
        return {
          ...base,
          status: 'in_progress' as const,
          dueDate: addDaysISO(2),
          notes: [
            {
              id: 'note-2',
              content: 'Appointment booked at local service centre for this Friday.',
              createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
              author: 'Ananya Sharma',
            },
          ],
        };
      case 'review_banking':
        return {
          ...base,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
          dueDate: addDaysISO(-1),
        };
      case 'update_banking':
        return {
          ...base,
          status: 'blocked' as const,
          dueDate: addDaysISO(4),
          notes: [
            {
              id: 'note-3',
              content: 'Waiting for identity portal mobile update acknowledgement before visiting branch.',
              createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
              author: 'Ananya Sharma',
            },
          ],
        };
      case 'update_upi':
        return {
          ...base,
          status: 'pending' as const,
          dueDate: addDaysISO(6),
        };
      case 'update_email_recovery':
        return {
          ...base,
          status: 'completed' as const,
          completedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
          dueDate: addDaysISO(0),
        };
      case 'update_subscriptions':
        return {
          ...base,
          status: 'pending' as const,
          dueDate: addDaysISO(-1), // slightly overdue to demonstrate overdue reminder
        };
      default:
        return base;
    }
  });

  // 2. Active Plan: Job Change
  const jobPlan = createActionPlan(
    'job-change',
    {
      leaving_current: 'yes',
      joining_new: 'yes',
      has_benefits: 'yes',
      has_retirement: 'yes',
      update_records: ['resume_linkedin', 'salary_bank', 'personal_accounts'],
    },
    'Senior Product Designer Transition',
    addDaysISO(28)
  );
  jobPlan.id = 'plan-job-02';
  jobPlan.tasks = jobPlan.tasks.map((t) => {
    const base = { ...t, planId: jobPlan.id };
    if (t.templateKey === 'review_exit_terms') {
      return {
        ...base,
        status: 'completed' as const,
        completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        dueDate: addDaysISO(-1),
      };
    }
    if (t.templateKey === 'migrate_work_email') {
      return { ...base, status: 'in_progress' as const, dueDate: addDaysISO(3) };
    }
    if (t.templateKey === 'collect_exit_docs') {
      return { ...base, status: 'pending' as const, dueDate: addDaysISO(5) };
    }
    // Intentional minor schedule mismatch demo so Conflict Detection showcases both order and schedule
    if (t.templateKey === 'update_salary_bank') {
      return { ...base, status: 'pending' as const, dueDate: addDaysISO(4) };
    }
    return base;
  });

  // 3. Completed Historical Plan: New Phone / Device
  const phonePlan = createActionPlan(
    'new-phone-device',
    {
      replacing_primary: 'yes',
      has_banking_apps: 'yes',
      has_auth_apps: 'yes',
      review_recovery: 'yes',
      transfer_data: ['photos_files', 'contacts_chats', 'passkeys'],
    },
    'Work & Personal Phone Upgrade',
    addDaysISO(-14)
  );
  phonePlan.id = 'plan-device-03';
  phonePlan.status = 'completed';
  phonePlan.createdAt = new Date(Date.now() - 86400000 * 30).toISOString();
  phonePlan.updatedAt = new Date(Date.now() - 86400000 * 14).toISOString();
  phonePlan.completedAt = new Date(Date.now() - 86400000 * 14).toISOString();
  phonePlan.tasks = phonePlan.tasks.map((t) => ({
    ...t,
    planId: phonePlan.id,
    status: 'completed' as const,
    completedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    dueDate: addDaysISO(-15),
  }));

  // 4. Archived Historical Plan: Address Change
  const addressPlan = createActionPlan(
    'address-change',
    {
      moving_residential: 'yes',
      housing_type: 'rented',
      has_govt_docs: 'yes',
      has_banks: 'yes',
      has_utilities: 'yes',
      has_insurance_subs: ['health_insurance', 'deliveries'],
    },
    'Indiranagar Apartment Move',
    addDaysISO(-48)
  );
  addressPlan.id = 'plan-address-04';
  addressPlan.status = 'archived';
  addressPlan.createdAt = new Date(Date.now() - 86400000 * 80).toISOString();
  addressPlan.updatedAt = new Date(Date.now() - 86400000 * 48).toISOString();
  addressPlan.completedAt = new Date(Date.now() - 86400000 * 48).toISOString();
  addressPlan.tasks = addressPlan.tasks.map((t) => ({
    ...t,
    planId: addressPlan.id,
    status: t.templateKey === 'update_deliveries' ? ('skipped' as const) : ('completed' as const),
    completedAt: t.templateKey === 'update_deliveries' ? undefined : new Date(Date.now() - 86400000 * 49).toISOString(),
    dueDate: addDaysISO(-50),
  }));

  return [mobilePlan, jobPlan, phonePlan, addressPlan];
}

export const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    planId: 'plan-mobile-01',
    planTitle: 'Primary Mobile Number Switch',
    action: 'Task blocked',
    description: 'Marked "Update registered number with banks" as Blocked pending identity update.',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    type: 'task_blocked',
  },
  {
    id: 'act-2',
    planId: 'plan-mobile-01',
    planTitle: 'Primary Mobile Number Switch',
    action: 'Task completed',
    description: 'Completed "Update email & cloud recovery phone".',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
    type: 'task_completed',
  },
  {
    id: 'act-3',
    planId: 'plan-job-02',
    planTitle: 'Senior Product Designer Transition',
    action: 'Task completed',
    description: 'Completed "Review notice period & handover checklist".',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    type: 'task_completed',
  },
  {
    id: 'act-4',
    planId: 'plan-job-02',
    planTitle: 'Senior Product Designer Transition',
    action: 'Plan created',
    description: 'Generated personalised action plan with 8 tasks and dependency checks.',
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
    type: 'plan_created',
  },
  {
    id: 'act-5',
    planId: 'plan-device-03',
    planTitle: 'Work & Personal Phone Upgrade',
    action: 'Plan completed',
    description: 'All 6 device migration tasks completed cleanly.',
    timestamp: new Date(Date.now() - 86400000 * 14).toISOString(),
    type: 'plan_archived',
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Blocked task needs attention',
    message: '"Update registered number with banks" is waiting on your identity portal update.',
    type: 'blocked',
    read: false,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    actionUrl: '/plans/plan-mobile-01',
  },
  {
    id: 'notif-2',
    title: 'Overdue task reminder',
    message: '"Update subscription & delivery alerts" in Primary Mobile Number Switch is past due.',
    type: 'overdue',
    read: false,
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    actionUrl: '/tasks',
  },
  {
    id: 'notif-3',
    title: 'Upcoming deadline in 2 days',
    message: '"Update government & identity contact number" is scheduled soon.',
    type: 'reminder',
    read: false,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    actionUrl: '/plans/plan-mobile-01',
  },
  {
    id: 'notif-4',
    title: 'Dependency sequence warning',
    message: 'Schedule conflict detected in "Senior Product Designer Transition". Review the Impact Map.',
    type: 'plan_update',
    read: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    actionUrl: '/impact-map?plan=plan-job-02',
  },
];
