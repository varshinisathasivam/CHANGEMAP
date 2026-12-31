import { LifeEventCategory, LifeEventId } from '@/types';

export const LIFE_EVENTS: LifeEventCategory[] = [
  {
    id: 'mobile-number-change',
    title: 'Mobile Number Change',
    shortTitle: 'Mobile Number',
    description: 'Update banking alerts, UPI links, identity records, and recovery contacts safely.',
    longDescription:
      'Switching your primary mobile number affects two-factor authentication, financial notifications, government services, and everyday subscriptions. Keep both numbers active until every dependency is verified.',
    iconName: 'Smartphone',
    estimatedTasks: '6–11 tasks',
    estimatedTime: '2–3 weeks',
    accentColor: 'text-indigo-700 bg-indigo-50 border-indigo-100',
    affectedAreas: ['Banking', 'UPI & Payments', 'Identity & Govt', 'Account Recovery', 'Subscriptions'],
  },
  {
    id: 'address-change',
    title: 'Address Change',
    shortTitle: 'Address Change',
    description: 'Coordinate updates across banks, ID proofs, utilities, insurance, and deliveries.',
    longDescription:
      'A residential address update requires sequencing your proof-of-address documents before updating banks, insurance providers, and recurring delivery accounts.',
    iconName: 'Home',
    estimatedTasks: '6–10 tasks',
    estimatedTime: '2–4 weeks',
    accentColor: 'text-violet-700 bg-violet-50 border-violet-100',
    affectedAreas: ['Housing', 'Government IDs', 'Banking', 'Utilities', 'Insurance'],
  },
  {
    id: 'marriage-name-change',
    title: 'Marriage / Name Change',
    shortTitle: 'Marriage / Name',
    description: 'Plan legal name changes across identity records, banks, workplace, and policies.',
    longDescription:
      'Changing your legal name involves a strict sequence: official certificate first, primary government IDs next, then banking, employment records, and insurance policies.',
    iconName: 'HeartHandshake',
    estimatedTasks: '6–12 tasks',
    estimatedTime: '4–8 weeks',
    accentColor: 'text-rose-700 bg-rose-50 border-rose-100',
    affectedAreas: ['Legal Records', 'Identity IDs', 'Banking', 'Employment', 'Insurance'],
  },
  {
    id: 'job-change',
    title: 'Job Change',
    shortTitle: 'Job Change',
    description: 'Handle offboarding, onboarding, benefits, retirement accounts, and records.',
    longDescription:
      'Transitioning between employers involves reviewing notice-period obligations, transferring retirement savings, comparing health benefits, and updating professional profiles.',
    iconName: 'Briefcase',
    estimatedTasks: '6–11 tasks',
    estimatedTime: '3–6 weeks',
    accentColor: 'text-sky-700 bg-sky-50 border-sky-100',
    affectedAreas: ['Offboarding', 'Onboarding', 'Benefits', 'Retirement', 'Professional Records'],
  },
  {
    id: 'moving-city',
    title: 'Moving to Another City',
    shortTitle: 'City Move',
    description: 'Manage housing leases, utility transfers, work transitions, and local registrations.',
    longDescription:
      'Relocating to a new city combines housing logistics, utility closures and setups, employer or school notifications, and address updates across essential records.',
    iconName: 'MapPin',
    estimatedTasks: '7–12 tasks',
    estimatedTime: '4–8 weeks',
    accentColor: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    affectedAreas: ['Housing', 'Utilities', 'Logistics', 'Work / Study', 'Local Services'],
  },
  {
    id: 'starting-family',
    title: 'Starting a Family',
    shortTitle: 'Starting a Family',
    description: 'Prepare household records, insurance coverage, nominees, and key registrations.',
    longDescription:
      'Welcoming a new family member introduces important administrative, healthcare, insurance, and financial nominee updates that are much easier to plan in advance.',
    iconName: 'Users',
    estimatedTasks: '5–10 tasks',
    estimatedTime: '4–12 weeks',
    accentColor: 'text-amber-700 bg-amber-50 border-amber-100',
    affectedAreas: ['Insurance', 'Documentation', 'Healthcare', 'Household', 'Nominees'],
  },
  {
    id: 'new-phone-device',
    title: 'New Phone / Device',
    shortTitle: 'New Device',
    description: 'Transfer authenticators, banking apps, backups, and recovery codes securely.',
    longDescription:
      'Replacing your primary phone without migrating authenticator apps and recovery options first can lock you out of important accounts. Follow a safe step-by-step migration order.',
    iconName: 'TabletSmartphone',
    estimatedTasks: '5–9 tasks',
    estimatedTime: '1–3 days',
    accentColor: 'text-cyan-700 bg-cyan-50 border-cyan-100',
    affectedAreas: ['Backups', 'Authentication', 'Banking Apps', 'Recovery', 'Old Device Wipe'],
  },
  {
    id: 'new-bank-account',
    title: 'New Bank Account',
    shortTitle: 'New Bank Account',
    description: 'Switch salary credits, recurring payments, UPI links, and savings transfers.',
    longDescription:
      'When opening a new primary bank account, transition incoming deposits and automated bill payments before closing or downgrading an older account to avoid missed payments.',
    iconName: 'Landmark',
    estimatedTasks: '5–10 tasks',
    estimatedTime: '2–4 weeks',
    accentColor: 'text-teal-700 bg-teal-50 border-teal-100',
    affectedAreas: ['Account Setup', 'Income', 'Recurring Bills', 'UPI Links', 'Account Links'],
  },
];

export function getLifeEventById(id: LifeEventId): LifeEventCategory | undefined {
  return LIFE_EVENTS.find((event) => event.id === id);
}
